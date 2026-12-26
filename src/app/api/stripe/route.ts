import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import type Stripe from 'stripe';
import { authOptions } from '@/lib/auth';
import { serverError } from '@/lib/api';
import { getProduct } from '@/lib/products';
import { getSettings } from '@/lib/settings';
import type { Product } from '@/types/product';
import { getStripe } from '@/lib/stripe-server';
import { calculateTotals, discountedUnitCents, findCoupon } from '@/lib/pricing';

type Country = Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry;
const SHIPPING_COUNTRIES: Country[] = ['TR', 'US', 'CA', 'GB', 'DE', 'FR', 'NL', 'IT', 'ES'];

const MAX_LINES = 50;
const MAX_QUANTITY = 99;

interface CheckoutLine {
  id: string;
  quantity: number;
}

const isCheckoutLine = (value: unknown): value is CheckoutLine => {
  const line = value as CheckoutLine | null;
  return (
    typeof line?.id === 'string' &&
    Number.isInteger(line.quantity) &&
    line.quantity > 0 &&
    line.quantity <= MAX_QUANTITY
  );
};

// Stripe downloads the image itself, so it needs a public https address.
const stripeImages = (image: string | undefined, origin: string) => {
  const url = image && new URL(image, origin).href;
  return url?.startsWith('https://') ? [url] : undefined;
};

const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });

// The client only says what it wants to buy. Prices, discount, tax and shipping are decided here.
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email) {
      return NextResponse.json({ error: 'Ödeme için lütfen giriş yapın' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const items: unknown = body?.items;
    if (!Array.isArray(items) || items.length === 0 || items.length > MAX_LINES || !items.every(isCheckoutLine)) {
      return badRequest('Geçersiz sepet');
    }

    if (new Set(items.map((item) => item.id)).size !== items.length) {
      return badRequest('Geçersiz sepet');
    }

    const settings = await getSettings();
    const shipping = settings.shippingOptions.find((option) => option.id === body.shippingId);
    if (!shipping) return badRequest('Lütfen bir kargo yöntemi seçin');

    const coupon = findCoupon(settings.coupons, body.couponCode);
    if (body.couponCode && !coupon) return badRequest('Geçersiz kupon kodu');
    const discount = coupon?.percent ?? 0;

    const stripe = getStripe();
    if (!stripe) {
      console.error('STRIPE_SECRET_KEY is not configured');
      return NextResponse.json({ error: 'Ödeme servisi ayarlanmamış' }, { status: 503 });
    }

    const products = await Promise.all(items.map((item) => getProduct(item.id)));
    const lines: { product: Product; quantity: number }[] = [];
    for (const [index, product] of products.entries()) {
      if (!product) return badRequest('Sepetinizdeki bir ürün artık satışta değil');
      const { quantity } = items[index];
      if (product.stock < quantity) return badRequest(`${product.name} için yeterli stok yok`);
      lines.push({ product, quantity });
    }

    const totals = calculateTotals(
      lines.map(({ product, quantity }) => ({ price: product.price, quantity })),
      discount,
      shipping.price,
      settings.taxPercent
    );

    const origin = process.env.NEXTAUTH_URL ? new URL(process.env.NEXTAUTH_URL).origin : request.nextUrl.origin;
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = lines.map(({ product, quantity }) => ({
      quantity,
      price_data: {
        currency: 'usd',
        unit_amount: discountedUnitCents(product.price, discount),
        product_data: {
          name: product.name,
          images: stripeImages(product.images[0], origin),
          metadata: { kind: 'product', productId: product.id },
        },
      },
    }));
    if (totals.taxCents > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: totals.taxCents,
          product_data: { name: 'Vergi', metadata: { kind: 'tax' } },
        },
      });
    }

    const checkout = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      locale: 'tr',
      shipping_address_collection: { allowed_countries: SHIPPING_COUNTRIES },
      phone_number_collection: { enabled: true },
      customer_email: email,
      metadata: { email },
      line_items: lineItems,
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            display_name: shipping.name,
            fixed_amount: { amount: totals.shippingCents, currency: 'usd' },
          },
        },
      ],
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
    });

    return NextResponse.json({ url: checkout.url });
  } catch (error) {
    return serverError('Stripe checkout error', error);
  }
}
