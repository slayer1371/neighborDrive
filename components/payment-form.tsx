'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertCircle, Loader } from 'lucide-react';

interface PaymentFormProps {
  rentalId: string;
  amount: number;
  carName: string;
  onSuccess?: () => void;
}

export function PaymentForm({
  rentalId,
  amount,
  carName,
  onSuccess,
}: PaymentFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheckout = async () => {
    setLoading(true);
    setError(null);

    try {
    // Get checkout session
    const response = await fetch('/api/payments/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rentalId }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error);
    }

    const { sessionId, url } = await response.json();

    // Use the URL returned by Stripe API (most reliable)
    if (url) {
      window.location.href = url;
    } else {
      // Fallback to constructing URL from sessionId
      window.location.href = `https://checkout.stripe.com/pay/${sessionId}`;
    }
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Payment failed');
    setLoading(false);
  }
};

  return (
    <Card className="p-6 space-y-4">
      <div className="border-b pb-4">
        <p className="text-sm text-gray-600">Car</p>
        <p className="font-semibold text-gray-900">{carName}</p>
      </div>

      <div className="flex justify-between items-center">
        <p className="text-gray-600">Amount due</p>
        <p className="text-3xl font-bold text-gray-900">
          ${amount.toFixed(2)}
        </p>
      </div>

      {error && (
        <div className="flex gap-2 p-3 bg-red-50 rounded-lg text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <Button
        onClick={handleCheckout}
        disabled={loading}
        className="w-full bg-linear-to-r from-orange-500 to-rose-500 h-12 text-base"
      >
        {loading ? (
          <>
            <Loader className="w-4 h-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          'Pay Now'
        )}
      </Button>

      <p className="text-xs text-gray-500 text-center">
        Secure payment powered by Stripe
      </p>
    </Card>
  );
}