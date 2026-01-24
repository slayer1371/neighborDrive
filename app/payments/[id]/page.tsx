'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { PaymentForm } from '@/components/payment-form';
import Image from 'next/image';

export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();
  const { status } = useSession();
  const rentalId = params.id as string;

  const [rental, setRental] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check auth
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Fetch rental when authenticated
  useEffect(() => {
    if (status !== 'authenticated') return;

    const fetchRental = async () => {
      try {
        const response = await fetch(`/api/rentals/${rentalId}`);
        if (!response.ok) throw new Error('Rental not found');
        const data = await response.json();
        setRental(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load rental');
      } finally {
        setLoading(false);
      }
    };

    if (rentalId) fetchRental();
  }, [rentalId, status]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error || !rental) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <Card className="p-8 bg-red-50 border-red-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-900 font-semibold">Error</p>
                <p className="text-red-700 text-sm mt-1">{error || 'Rental not found'}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="gap-2 mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Rental Summary */}
          <div className="md:col-span-2 space-y-4">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Complete Payment</h1>

            <Card className="p-6 space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Rental Details</h2>

              {rental.carListing.images[0] && (
                <div className="relative w-full h-48 rounded-lg overflow-hidden">
                  <Image
                    src={rental.carListing.images[0].imageUrl}
                    alt={`${rental.carListing.year} ${rental.carListing.make}`}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              <div className="border-t pt-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {rental.carListing.year} {rental.carListing.make} {rental.carListing.model}
                </h3>
                <p className="text-sm text-gray-600">ID: {rental.id}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                <div>
                  <p className="text-sm text-gray-600">Check-in</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(rental.startDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Check-out</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(rental.endDate).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <p className="text-gray-600 font-medium">Total Amount</p>
                  <p className="text-3xl font-bold text-gray-900">
                    ${rental.totalPrice.toFixed(2)}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Payment Form Sidebar */}
          <div>
            <PaymentForm
              rentalId={rental.id}
              amount={rental.totalPrice}
              carName={`${rental.carListing.year} ${rental.carListing.make} ${rental.carListing.model}`}
              onSuccess={() => {
                router.push(`/booking/${rental.id}?payment=success`);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}