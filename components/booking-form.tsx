'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { AlertCircle, Calendar, DollarSign } from 'lucide-react';

interface BookingFormProps {
  carId: string;
  pricePerDay: number;
  onSuccess?: (rentalId: string) => void;
}

export function BookingForm({ carId, pricePerDay, onSuccess }: BookingFormProps) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availability, setAvailability] = useState<{
    isAvailable: boolean;
    days: number;
    totalPrice: number;
  } | null>(null);

  // Check availability when dates change
  const checkAvailability = async () => {
    if (!startDate || !endDate) return;

    try {
      setError(null);
      const response = await fetch('/api/rentals/check-avail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          carId,
          startDate,
          endDate,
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
    }
  };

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
          startDate,
          endDate,
          totalPrice: availability.totalPrice,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error);
      }

      const rental = await response.json();
      onSuccess?.(rental.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 space-y-4">
      <h3 className="text-lg font-bold">Reserve This Car</h3>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            onBlur={checkAvailability}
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
            onBlur={checkAvailability}
          />
        </div>

        {error && (
          <div className="flex gap-2 p-3 bg-red-50 rounded-lg text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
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
            {!availability.isAvailable && (
              <p className="text-sm text-red-600 font-medium">Not available for these dates</p>
            )}
          </div>
        )}

        <Button
          onClick={handleBook}
          disabled={!availability?.isAvailable || loading}
          className="w-full bg-linear-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 cursor-pointer"
        >
          {loading ? 'Booking...' : 'Confirm Booking'}
        </Button>
      </div>
    </Card>
  );
}