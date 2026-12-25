import { redirect } from 'next/navigation';

// Checkout starts from the cart, where the order contents and total are known.
export default function Checkout() {
  redirect('/cart');
}
