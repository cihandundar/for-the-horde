export interface CheckoutRequest {
  items: { id: string; quantity: number }[];
  couponCode: string | null;
  shippingId: string;
}

/** Creates a Stripe Checkout session and sends the browser to it. */
export async function startCheckout(order: CheckoutRequest): Promise<void> {
  const response = await fetch('/api/stripe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.url) {
    throw new Error(data?.error || 'Failed to create payment session');
  }

  window.location.assign(data.url);
}
