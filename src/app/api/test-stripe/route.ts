import { NextResponse } from 'next/server';

// Development-only check. Never expose any part of the key itself.
export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY) });
}
