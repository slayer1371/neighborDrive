"use client";

import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, DollarSign, MapPin, User, Car, Clock, AlertCircle, CheckCircle2, FileText } from "lucide-react";

export default function ViewRentalDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const rentalId = params.id as string;

    const {status} = useSession();
    const [loading, setLoading] = useState(true);
    const [rental, setRental] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchRentalDetail = async () => {
            try {
                setLoading(true);
                const response = await fetch(`/api/rentals/${rentalId}`);
                
                if (!response.ok) {
                    throw new Error('Failed to fetch rental details');
                }
                
                const data = await response.json();
                setRental(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
                console.error('Error fetching rental:', err);
            } finally {
                setLoading(false);
            }
        };

        if (rentalId) {
            fetchRentalDetail();
        }
    }, [rentalId]);

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        );
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING':
                return { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock };
            case 'ACTIVE':
                return { bg: 'bg-blue-100', text: 'text-blue-800', icon: CheckCircle2 };
            case 'COMPLETED':
                return { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle2 };
            case 'CANCELLED':
                return { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle };
            default:
                return { bg: 'bg-gray-100', text: 'text-gray-800', icon: FileText };
        }
    };

    const statusInfo = getStatusColor(rental?.status);
    const StatusIcon = statusInfo.icon;
    const rentalStartDate = rental ? new Date(rental.startDate) : null;
    const rentalEndDate = rental ? new Date(rental.endDate) : null;
    const daysRented = rentalStartDate && rentalEndDate 
        ? Math.ceil((rentalEndDate.getTime() - rentalStartDate.getTime()) / (1000 * 60 * 60 * 24))
        : 0;

    return (
        <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
            <div className="max-w-5xl mx-auto">
                {/* Back Button */}
                <button
                    onClick={() => router.back()}
                    className="mb-6 text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2 cursor-pointer"
                >
                    ← Back to Rentals
                </button>

                {error ? (
                    <Card className="p-8 bg-red-50 border-red-200">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                            <div>
                                <p className="text-red-900 font-semibold">Error</p>
                                <p className="text-red-700 text-sm mt-1">{error}</p>
                            </div>
                        </div>
                    </Card>
                ) : rental ? (
                    <div className="space-y-6">
                        {/* Status Header */}
                        <div className="flex items-center justify-between">
                            <h1 className="text-4xl font-bold text-gray-900">Rental Details</h1>
                            <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${statusInfo.bg}`}>
                                <StatusIcon className={`w-5 h-5 ${statusInfo.text}`} />
                                <span className={`font-semibold ${statusInfo.text}`}>{rental.status}</span>
                            </div>
                        </div>

                        {/* Car Information Card */}
                        <Card className="overflow-hidden">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
                                {/* Car Image */}
                                {rental.carListing.images[0] && (
                                    <div className="md:col-span-1">
                                        <div className="relative w-full h-64 rounded-lg overflow-hidden">
                                            <Image
                                                src={rental.carListing.images[0].imageUrl}
                                                alt={`${rental.carListing.year} ${rental.carListing.make}`}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Car Details */}
                                <div className={rental.carListing.images[0] ? "md:col-span-2" : "md:col-span-3"}>
                                    <div className="space-y-4">
                                        <div>
                                            <h2 className="text-3xl font-bold text-gray-900">
                                                {rental.carListing.year} {rental.carListing.make} {rental.carListing.model}
                                            </h2>
                                            <p className="text-gray-600 mt-1">License Plate: {rental.carListing.licensePlate}</p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 pt-2">
                                            <div className="flex items-start gap-3">
                                                <Car className="w-5 h-5 text-orange-500 shrink-0 mt-1" />
                                                <div>
                                                    <p className="text-sm text-gray-600">VIN</p>
                                                    <p className="font-semibold text-gray-900">{rental.carListing.vin}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <MapPin className="w-5 h-5 text-orange-500 shrink-0 mt-1" />
                                                <div>
                                                    <p className="text-sm text-gray-600">Capacity</p>
                                                    <p className="font-semibold text-gray-900">{rental.carListing.capacity} seats</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Rental Period & Pricing */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card className="p-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-orange-500" />
                                    Rental Period
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Check-in Date</p>
                                        <p className="text-xl font-semibold text-gray-900">
                                            {rentalStartDate?.toLocaleDateString('en-US', { 
                                                weekday: 'short', 
                                                year: 'numeric', 
                                                month: 'short', 
                                                day: 'numeric' 
                                            })}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Check-out Date</p>
                                        <p className="text-xl font-semibold text-gray-900">
                                            {rentalEndDate?.toLocaleDateString('en-US', { 
                                                weekday: 'short', 
                                                year: 'numeric', 
                                                month: 'short', 
                                                day: 'numeric' 
                                            })}
                                        </p>
                                    </div>
                                    <div className="pt-2 border-t">
                                        <p className="text-sm text-gray-600">Duration</p>
                                        <p className="text-lg font-semibold text-orange-600">{daysRented} days</p>
                                    </div>
                                </div>
                            </Card>

                            <Card className="p-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <DollarSign className="w-5 h-5 text-green-500" />
                                    Pricing Details
                                </h3>
                                <div className="space-y-4">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Daily Rate</span>
                                        <span className="font-semibold text-gray-900">${rental.carListing.pricePerDay}/day</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Days × Rate</span>
                                        <span className="font-semibold text-gray-900">{daysRented} × ${rental.carListing.pricePerDay}</span>
                                    </div>
                                    <div className="pt-2 border-t flex justify-between items-center">
                                        <span className="font-bold text-gray-900">Total Amount</span>
                                        <span className="text-2xl font-bold text-green-600">${rental.totalPrice.toFixed(2)}</span>
                                    </div>
                                    <div className="pt-2">
                                        <p className="text-sm text-gray-600">Payment Status</p>
                                        <p className={`font-semibold ${rental.payment?.status === 'COMPLETED' ? 'text-green-600' : 'text-yellow-600'}`}>
                                            {rental.payment?.status || 'PENDING'}
                                        </p>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* Renter Information */}
                        <Card className="p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <User className="w-5 h-5 text-orange-500" />
                                Renter Information
                            </h3>
                            <div className="flex items-center gap-4">
                                {rental.renter.image && (
                                    <div className="relative w-16 h-16 rounded-full overflow-hidden">
                                        <Image
                                            src={rental.renter.image}
                                            alt={rental.renter.name || "Renter"}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                )}
                                <div>
                                    <p className="text-lg font-semibold text-gray-900">{rental.renter.name}</p>
                                    <p className="text-sm text-gray-600">{rental.renter.email}</p>
                                </div>
                            </div>
                        </Card>

                        {/* Actions */}
                        <div className="flex flex-col gap-4">
                            <div className="flex gap-4">
                                {rental.status === 'PENDING' && (
                                    <Button 
                                        onClick={() => router.push(`/payments/${rental.id}`)}
                                        className="bg-linear-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 cursor-pointer"
                                    >
                                        Complete Payment
                                    </Button>
                                )}
                                {rental.status === 'COMPLETED' && (
                                    <Button 
                                        onClick={() => router.push(`/rentals/${rental.id}/review`)}
                                        variant="outline"
                                        className="cursor-pointer"
                                    >
                                        Leave a Review
                                    </Button>
                                )}
                                {rental.status === 'ACTIVE' && (
                                    <Button 
                                        onClick={() => router.push(`/rentals/${rental.id}/damage-report`)}
                                        variant="outline"
                                        className="cursor-pointer"
                                    >
                                        Report Damage
                                    </Button>
                                )}
                            </div>
                            
                            {/* View Damage Reports Button */}
                            <Button 
                                onClick={() => router.push(`/renter/damage-reports`)}
                                className="bg-blue-500 hover:bg-blue-600 text-white cursor-pointer"
                            >
                                View My Damage Reports
                            </Button>
                        </div>
                    </div>
                ) : (
                    <Card className="p-8 text-center">
                        <p className="text-gray-600">No rental details available.</p>
                    </Card>
                )}
            </div>
        </div>
    );
}