'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, DollarSign, Clock, MapPin, AlertCircle } from 'lucide-react';
import Image from 'next/image';

export default function MyRentalsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [rentals, setRentals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Check auth status first - redirect if unauthenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Only fetch rentals when authenticated
  useEffect(() => {
    if (status !== 'authenticated') return;

    const fetchRentals = async () => {
      try {
        const response = await fetch('/api/rentals');
        if (response.ok) {
          const data = await response.json();
          setRentals(data);
        }
      } catch (err) {
        console.error('Error fetching rentals:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRentals();
  }, [status]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'ACTIVE':
        return 'bg-blue-100 text-blue-800';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handlePayment = (rentalId: string) => {
    router.push(`/payments/${rentalId}`);
  }

  const handleCancel = async (rentalId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    try {
      const response = await fetch(`/api/rentals/${rentalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CANCELLED' }),
      });

      if (response.ok) {
        setRentals(rentals.map(r => 
          r.id === rentalId ? { ...r, status: 'CANCELLED' } : r
        ));
      }
    } catch (err) {
      console.error('Error cancelling rental:', err);
    }
  };

  // Wait for auth to be checked
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  // User will be redirected if unauthenticated, but show spinner while redirecting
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

  if (rentals.length === 0) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">My Rentals</h1>
          <Card className="p-8 text-center">
            <p className="text-gray-600 mb-4">No rentals yet</p>
            <Button 
              onClick={() => router.push('/cars')}
              className="bg-linear-to-r from-orange-500 to-rose-500"
            >
              Browse Cars
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Rentals</h1>

        <div className="space-y-4">
          {rentals.map((rental) => (
            <Card key={rental.id} className="overflow-hidden">
              <div className="flex gap-4 p-6">
                {rental.carListing.images[0] && (
                  <div className="relative w-32 h-32 shrink-0 rounded-lg overflow-hidden">
                    <Image
                      src={rental.carListing.images[0].imageUrl}
                      alt={`${rental.carListing.year} ${rental.carListing.make}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="flex-1 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {rental.carListing.year} {rental.carListing.make} {rental.carListing.model}
                      </h3>
                      <p className="text-sm text-gray-600">ID: {rental.id}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(rental.status)}`}>
                      {rental.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Check-in</p>
                      <p className="font-semibold text-gray-900">
                        {new Date(rental.startDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Check-out</p>
                      <p className="font-semibold text-gray-900">
                        {new Date(rental.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Total Price</p>
                      <p className="font-semibold text-gray-900">
                        ${rental.totalPrice.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Payment</p>
                      <p className={`font-semibold ${rental.payment?.status === 'COMPLETED' ? 'text-green-600' : 'text-yellow-600'}`}>
                        {rental.payment?.status || 'PENDING'}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    {rental.status === 'PENDING' && (
                      <>
                        <Button 
                          size="sm"
                          onClick={() => handlePayment(rental.id)}
                          className="bg-linear-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 cursor-pointer"
                        >
                          Complete Payment
                        </Button>
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => handleCancel(rental.id)}
                          className='cursor-pointer'
                        >
                          Cancel
                        </Button>
                      </>
                    )}
                    {rental.status === 'ACTIVE' && (
                      <Button 
                      size="sm" 
                      variant="outline" 
                      className='cursor-pointer'
                      onClick={() => router.push(`/my-rentals/${rental.id}`)} >
                        View Details
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}