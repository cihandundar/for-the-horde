import type Stripe from "stripe";
import { isObjectId, isUniqueViolation, isWriteConflict } from "@/lib/api";
import prismadb from "@/lib/prismadb";

const MAX_ATTEMPTS = 5;

/**
 * Stores the order of a paid Checkout session and reduces stock, in one transaction.
 * The webhook and the success page both call this, possibly at the same time. The session id is
 * the order id, so only one call creates the order. Returns false if it was already stored.
 */
export async function recordPaidOrder(stripe: Stripe, checkout: Stripe.Checkout.Session): Promise<boolean> {
    if (checkout.payment_status !== "paid") throw new Error(`Checkout session ${checkout.id} is not paid`);

    const existing = await prismadb.order.findUnique({ where: { id: checkout.id }, select: { id: true } });
    if (existing) return false;

    const email = checkout.metadata?.email;
    const user = email ? await prismadb.user.findUnique({ where: { email }, select: { id: true } }) : null;
    if (!user) throw new Error(`No user found for paid checkout session ${checkout.id}`);

    const lineItems = await stripe.checkout.sessions.listLineItems(checkout.id, {
        limit: 100,
        expand: ["data.price.product"],
    });
    const lines = lineItems.data
        .map((line) => ({ line, product: line.price?.product as Stripe.Product | undefined }))
        .filter(({ product }) => product?.metadata?.kind !== "tax");

    const items = lines.map(({ line, product }) => ({
        name: line.description ?? product?.name ?? "Product",
        image: product?.images?.[0] ?? null,
        quantity: line.quantity ?? 1,
        amount: line.amount_total / 100,
    }));
    const stockChanges = lines.flatMap(({ line, product }) => {
        const id = product?.metadata?.productId;
        return isObjectId(id) ? [{ id, quantity: line.quantity ?? 1 }] : [];
    });

    const shipping = checkout.collected_information?.shipping_details;
    const address = shipping?.address;
    const shippingAddress = shipping && address
        ? [
              shipping.name,
              address.line1,
              address.line2,
              [address.postal_code, address.city, address.state].filter(Boolean).join(" "),
              address.country,
              checkout.customer_details?.phone,
          ].filter(Boolean).join("\n")
        : null;

    for (let attempt = 1; ; attempt++) {
        try {
            await prismadb.$transaction(async (tx) => {
                await tx.order.create({
                    data: {
                        id: checkout.id,
                        date: new Date(checkout.created * 1000),
                        total: (checkout.amount_total ?? 0) / 100,
                        status: "processing",
                        items,
                        shippingAddress,
                        userId: user.id,
                    },
                });

                for (const { id, quantity } of stockChanges) {
                    const { count } = await tx.products.updateMany({
                        where: { id, stock: { gte: quantity } },
                        data: { stock: { decrement: quantity } },
                    });
                    if (count === 0) {
                        // Sold out between checkout and payment. The customer has paid, so keep the order.
                        console.error(`Oversold product ${id} in order ${checkout.id}`);
                        await tx.products.updateMany({ where: { id }, data: { stock: 0 } });
                    }
                }
            });
            return true;
        } catch (error) {
            if (isUniqueViolation(error)) return false;
            if (!isWriteConflict(error) || attempt >= MAX_ATTEMPTS) throw error;
            await new Promise((resolve) => setTimeout(resolve, attempt * 50));
        }
    }
}
