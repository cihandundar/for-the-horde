'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { useDispatch } from 'react-redux';
import Notice from '@/components/layout/Notice';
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
      <Notice
        icon={<FiAlertCircle />}
        title="Ödemeniz doğrulanamadı"
        text="Ödemeyi tamamladıysanız birazdan sayfayı yenileyin. Siparişlerinizi kontrol etmeden tekrar ödeme yapmayın."
      >
        <Link href="/profile" className="btn btn-brand">Siparişlerimi kontrol et</Link>
      </Notice>
    );
  }

  if (status === 'loading') {
    return <Notice icon={<span className="loader" />} title="Ödeme doğrulanıyor" text="Birkaç saniye sürer. Lütfen sayfayı kapatmayın." />;
  }

  return (
    <Notice
      icon={<FiCheckCircle className="text-green-700" />}
      title="Siparişiniz için teşekkürler"
      text={<>Ödemeniz tamamlandı. Sipariş no: <b className="text-ink">{sessionId?.slice(-8).toUpperCase()}</b></>}
    >
      <Link href="/profile" className="btn btn-brand">Siparişlerimi gör</Link>
      <Link href="/products" className="btn btn-outline">Alışverişe devam et</Link>
    </Notice>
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
