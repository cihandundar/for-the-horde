// Shared by the cart UI and the Stripe route so the displayed total is the charged total.
export interface Coupon {
    code: string;
    percent: number;
}

export interface ShippingOption {
    id: string;
    name: string;
    price: number;
}

export interface StoreSettings {
    taxPercent: number;
    shippingOptions: ShippingOption[];
    coupons: Coupon[];
}

/** Used until settings are saved for the first time in the admin panel. */
export const DEFAULT_SETTINGS: StoreSettings = {
    taxPercent: 18,
    shippingOptions: [
        { id: "fast", name: "Fast Shipping", price: 15 },
        { id: "standard", name: "Standard Shipping", price: 7 },
        { id: "free", name: "Free Shipping", price: 0 },
    ],
    coupons: [5, 10, 15, 20, 25, 30].map((percent) => ({ code: `SPIN${percent}`, percent })),
};

export const findCoupon = (coupons: Coupon[], code: unknown): Coupon | undefined =>
    typeof code === "string" ? coupons.find((coupon) => coupon.code === code.toUpperCase()) : undefined;

const toCents = (amount: number) => Math.round((Number(amount) || 0) * 100);

/** Unit price in cents after the discount; this is what Stripe is asked to charge per unit. */
export const discountedUnitCents = (price: number, discountPercent: number) =>
    Math.round((toCents(price) * (100 - discountPercent)) / 100);

export function calculateTotals(
    items: { price: number; quantity: number }[],
    discountPercent: number,
    shippingPrice: number,
    taxPercent: number
) {
    let subtotal = 0;
    let discounted = 0;
    for (const { price, quantity } of items) {
        subtotal += toCents(price) * quantity;
        discounted += discountedUnitCents(price, discountPercent) * quantity;
    }
    const tax = Math.round((discounted * taxPercent) / 100);
    const shipping = toCents(shippingPrice);

    return {
        subtotalCents: subtotal,
        discountCents: subtotal - discounted,
        taxCents: tax,
        shippingCents: shipping,
        totalCents: discounted + tax + shipping,
    };
}
