import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { CheckoutHeader } from '@/components/checkout/CheckoutHeader';

export const metadata: Metadata = {
  title: 'Checkout — Cash on Delivery · Boardstory',
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="ck-page">
      <CheckoutHeader back />
      <CheckoutForm />
    </div>
  );
}
