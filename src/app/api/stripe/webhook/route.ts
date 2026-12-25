import { NextRequest, NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { serverError } from '@/lib/api';
import { recordPaidOrder } from '@/lib/orders';
import { getStripe } from '@/lib/stripe-server';

// Stripe calls this after a payment, so the order is saved even if the customer never returns to the site.
export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    console.error('STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET is not configured');
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 503 });
  }

  let event: Stripe.Event;
  try {
    // The signature covers the raw body, so it must not be parsed first.
    event = stripe.webhooks.constructEvent(
      await request.text(),
      request.headers.get('stripe-signature') ?? '',
      secret
    );
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    if (
      (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') &&
      event.data.object.payment_status === 'paid'
    ) {
      await recordPaidOrder(stripe, event.data.object);
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    // A 500 makes Stripe retry the event later.
    return serverError('Stripe webhook error', error);
  }
}
