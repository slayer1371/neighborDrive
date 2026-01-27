'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

interface BookingFormProps {
  carId: string;
  pricePerDay: number;
  onSuccess?: (rentalId: string, totalPrice: number) => void;
}

export function BookingForm({
  carId,
  pricePerDay,
  onSuccess,
}: BookingFormProps) {
  const { status } = useSession();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availability, setAvailability] = useState<{
    isAvailable: boolean;
    days: number;
    totalPrice: number;
  } | null>(null);

  // Auto-check availability when dates change
  useEffect(() => {
    const checkAvailability = async () => {
      if (!startDate || !endDate) {
        setAvailability(null);
        return;
      }

      try {
        setError(null);
        const response = await fetch('/api/rentals/check-avail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            carId,
            startDate: new Date(startDate).toISOString(),
            endDate: new Date(endDate).toISOString(),
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          setError(data.error);
          setAvailability(null);
          return;
        }

        const data = await response.json();
        setAvailability(data);
      } catch (err) {
        setError('Failed to check availability');
        setAvailability(null);
      }
    };

    checkAvailability();
  }, [startDate, endDate, carId]);

  const handleBook = async () => {
    if (!availability?.isAvailable) {
      setError('Car is not available for selected dates');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/rentals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          carId,
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
          totalPrice: availability.totalPrice,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error);
      }

      const rental = await response.json();
      onSuccess?.(rental.id, rental.totalPrice);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-4 space-y-3">
      <h3 className="text-lg font-bold">Select Dates</h3>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Date
          </label>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            min={startDate || new Date().toISOString().split('T')[0]}
          />
        </div>

        {error && (
          <div className="flex gap-2 p-3 bg-red-50 rounded-lg text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {status === 'unauthenticated' && (
          <div className="flex gap-2 p-3 bg-amber-50 rounded-lg text-amber-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>You must be logged in to make a booking</span>
          </div>
        )}

        {availability && (
          <div className="space-y-2 p-3 bg-blue-50 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">{availability.days} days</span>
              <span className="font-semibold text-gray-900">
                ${availability.totalPrice.toFixed(2)}
              </span>
            </div>
            <div className="text-xs text-gray-500">
              ${pricePerDay}/day × {availability.days} days
            </div>
          </div>
        )}

        <Button
          onClick={handleBook}
          disabled={!availability?.isAvailable || loading || status === 'unauthenticated'}
          className="w-full bg-linear-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
        >
          {status === 'unauthenticated' ? 'Login to Book' : loading ? 'Confirming...' : 'Confirm Booking'}
        </Button>
      </div>
    </Card>
  );
}