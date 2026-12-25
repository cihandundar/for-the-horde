import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import Stripe from 'stripe';
import { authOptions } from '@/lib/auth';
import { serverError } from '@/lib/api';
import { recordPaidOrder } from '@/lib/orders';
import prismadb from '@/lib/prismadb';
import { getStripe } from '@/lib/stripe-server';

async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  return email ? prismadb.user.findUnique({ where: { email }, select: { id: true, email: true } }) : null;
}

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const orders = await prismadb.order.findMany({
      where: { userId: user.id },
      orderBy: { date: 'desc' },
      select: { id: true, date: true, total: true, status: true, items: true },
    });
    return NextResponse.json({ orders });
  } catch (error) {
    return serverError('Order list error', error);
  }
}

// Records the order for a paid Checkout session. Safe to call repeatedly: the session id is the order id.
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const body = await request.json().catch(() => null);
    const sessionId: unknown = body?.sessionId;
    if (typeof sessionId !== 'string' || !/^cs_\w+$/.test(sessionId)) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 400 });
    }

    const stripe = getStripe();
    if (!stripe) {
      return NextResponse.json({ error: 'Payment service not configured' }, { status: 503 });
    }

    const checkout = await stripe.checkout.sessions.retrieve(sessionId);
    if (checkout.metadata?.email !== user.email) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    if (checkout.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Payment has not been completed' }, { status: 402 });
    }

    const created = await recordPaidOrder(stripe, checkout);
    return NextResponse.json({ orderId: sessionId, created }, { status: created ? 201 : 200 });
  } catch (error) {
    if (error instanceof Stripe.errors.StripeInvalidRequestError) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    return serverError('Order create error', error);
  }
}
