'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { clearCart } from '@/redux/features/cardSlice';

type Status = 'loading' | 'success' | 'error';

function PaymentResult() {
  const sessionId = useSearchParams().get('session_id');
  const [status, setStatus] = useState<Status>(sessionId ? 'loading' : 'error');
  const dispatch = useDispatch();

  useEffect(() => {
    if (!sessionId) return;

    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Status ${response.status}`);
        return response.json();
      })
      .then(() => {
        // Clear once per order, so reopening this page later keeps a newer cart.
        if (localStorage.getItem('lastClearedOrder') !== sessionId) {
          localStorage.setItem('lastClearedOrder', sessionId);
          dispatch(clearCart());
        }
        setStatus('success');
      })
      .catch((error) => {
        console.error('Payment verification error:', error);
        setStatus('error');
      });
  }, [sessionId, dispatch]);

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-md mx-auto bg-white shadow-lg rounded-lg p-6 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">We could not verify your payment</h2>
          <p className="text-gray-600 mb-6">
            If you completed the payment, refresh this page in a moment. Please do not pay again before checking your orders.
          </p>
          <Link href="/profile" className="block w-full bg-gray-200 text-gray-800 py-3 px-4 rounded-md hover:bg-gray-300">
            Go to Profile
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verifying payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white shadow-lg rounded-lg p-6 text-center">
          <div className="mb-6">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
              <svg
                className="h-6 w-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Payment Successful!
          </h2>

          <p className="text-gray-600 mb-6">
            Your payment has been completed successfully. Thank you!
          </p>

          {sessionId && (
            <p className="text-sm text-gray-500 mb-6">
              Order ID: {sessionId.slice(-8).toUpperCase()}
            </p>
          )}

          <div className="space-y-3">
            <Link
              href="/"
              className="block w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Back to Home
            </Link>

            <Link
              href="/profile"
              className="block w-full bg-gray-200 text-gray-800 py-3 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Go to Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
} 
// useSearchParams needs a Suspense boundary for static rendering.
export default function SuccessPage() {
  return (
    <Suspense fallback={null}>
      <PaymentResult />
    </Suspense>
  );
}
