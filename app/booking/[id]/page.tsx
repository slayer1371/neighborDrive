'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Calendar } from 'lucide-react';

export default function BookingConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const rentalId = params.id as string;
  const [rental, setRental] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRental = async () => {
      try {
        const response = await fetch(`/api/rentals/${rentalId}`);
        if (response.ok) {
          const data = await response.json();
          setRental(data);
        }
      } catch (err) {
        console.error('Error fetching rental:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRental();
  }, [rentalId]);

  if (loading) {
    return <div className = "min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500" >
        </div>
      </div>
  }

  if (!rental) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-gray-600">Booking not found</p>
        </Card>
      </div>
    );
  }

  const startDate = new Date(rental.startDate);
  const endDate = new Date(rental.endDate);
  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <Card className="p-8 text-center space-y-6">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
          
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h1>
            <p className="text-gray-600">Your rental reservation has been created</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 space-y-4 text-left">
            <div className="border-b pb-4">
              <h3 className="font-bold text-gray-900 mb-2">
                {rental.carListing.year} {rental.carListing.make} {rental.carListing.model}
              </h3>
              <p className="text-sm text-gray-600">Booking ID: {rental.id}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Check-in</p>
                <p className="font-semibold text-gray-900">
                  <Calendar className="inline-block w-4 h-4 mr-1" />
                  {startDate.toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Check-out</p>
                <p className="font-semibold text-gray-900">
                  <Calendar className="inline-block w-4 h-4 mr-1" />
                  {endDate.toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{days} days rental</span>
                <span className="text-2xl font-bold text-gray-900">
                  ${rental.totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                <strong>Next Step:</strong> Payment will be processed before your rental begins.
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => router.push('/my-rentals')}
              className="flex-1 cursor-pointer"
            >
              View My Rentals
            </Button>
            <Button
              onClick={() => router.push('/cars')}
              className="flex-1 bg-linear-to-r from-orange-500 to-rose-500 cursor-pointer"
            >
              Browse More Cars
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}