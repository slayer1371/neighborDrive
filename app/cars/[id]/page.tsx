'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    MapPin,
    Users,
    Zap,
    DollarSign,
    Star,
    Heart,
    Share2,
    Calendar,
    Shield,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Check,
} from 'lucide-react';
import { BookingForm } from '@/components/booking-form';
import { PaymentForm } from '@/components/payment-form';
import { CarDetail } from '@/types';

// interface CarDetail {
//     id: string;
//     make: string;
//     model: string;
//     year: number;
//     licensePlate: string;
//     vin: string;
//     color: string;
//     fuelType: string;
//     transmission: string;
//     mileage: number;
//     pricePerDay: number;
//     capacity: number;
//     features: string[];
//     description?: string;
//     images: { id: string; imageUrl: string }[];
//     owner: {
//         id: string;
//         name: string | null;
//         image: string | null;
//         bio?: string;
//     };
//     reviews: Array<{
//         id: string;
//         rating: number;
//         title?: string;
//         comment?: string;
//         author: { name: string | null };
//         createdAt: string;
//     }>;
//     isAvailable: boolean;
//     createdAt: string;
//     updatedAt: string;
// }

export default function CarDetailPage() {
    const params = useParams();
    const carId = params.id as string;
    const router = useRouter();

    const [car, setCar] = useState<CarDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isFavorited, setIsFavorited] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [showBookingForm, setShowBookingForm] = useState(false);
    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [bookedRentalId, setBookedRentalId] = useState<string | null>(null);
    const [bookingTotal, setBookingTotal] = useState(0);

    useEffect(() => {
        const fetchCarDetail = async () => {
            try {
                setLoading(true);
                const response = await fetch(`/api/cars/${carId}`);
                
                if (!response.ok) {
                    throw new Error('Failed to fetch car details');
                }
                
                const data = await response.json();
                setCar(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
                console.error('Error fetching car:', err);
            } finally {
                setLoading(false);
            }
        };

        if (carId) {
            fetchCarDetail();
        }
    }, [carId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        );
    }

    if (error || !car) {
        return (
            <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4">
                <div className="max-w-4xl mx-auto">
                    <Card className="p-8 bg-red-50 border-red-200">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                            <div>
                                <p className="text-red-900 font-semibold">Error</p>
                                <p className="text-red-700 text-sm mt-1">{error || 'Car not found'}</p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        );
    }

    const avgRating = car.reviews.length > 0
        ? (car.reviews.reduce((sum, r) => sum + r.rating, 0) / car.reviews.length).toFixed(1)
        : null;

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % car.images.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) =>
            prev === 0 ? car.images.length - 1 : prev - 1
        );
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
            <div className="max-w-6xl mx-auto">
                {/* Header with back button */}
                <div className="mb-6">
                    <Button
                        variant="outline"
                        onClick={() => window.history.back()}
                        className="gap-2 cursor-pointer"
                    >
                        <ChevronLeft className="w-4 h-4" />
                        Back
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Image Gallery */}
                        <Card className="overflow-hidden">
                            <div className="relative bg-gray-900 aspect-video">
                                {car.images.length > 0 && (
                                    <>
                                        <Image
                                            src={car.images[currentImageIndex].imageUrl}
                                            alt={`${car.year} ${car.make} ${car.model}`}
                                            fill
                                            className="object-cover"
                                        />
                                        
                                        {/* Navigation Buttons */}
                                        {car.images.length > 1 && (
                                            <>
                                                <button
                                                    onClick={prevImage}
                                                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors z-10 cursor-pointer"
                                                >
                                                    <ChevronLeft className="w-6 h-6" />
                                                </button>
                                                <button
                                                    onClick={nextImage}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors z-10 cursor-pointer"
                                                >
                                                    <ChevronRight className="w-6 h-6" />
                                                </button>
                                            </>
                                        )}

                                        {/* Image Counter */}
                                        <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                                            {currentImageIndex + 1} / {car.images.length}
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Image Thumbnails */}
                            {car.images.length > 1 && (
                                <div className="p-4 bg-white flex gap-2 overflow-x-auto">
                                    {car.images.map((img, idx) => (
                                        <button
                                            key={img.id}
                                            onClick={() => setCurrentImageIndex(idx)}
                                            className={`relative w-16 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-colors cursor-pointer ${
                                                idx === currentImageIndex
                                                    ? 'border-orange-500'
                                                    : 'border-gray-200 hover:border-orange-300'
                                            }`}
                                        >
                                            <Image
                                                src={img.imageUrl}
                                                alt={`Thumbnail ${idx + 1}`}
                                                fill
                                                className="object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </Card>

                        {/* Car Info */}
                        <Card className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h1 className="text-4xl font-bold text-gray-900">
                                        {car.year} {car.make} {car.model}
                                    </h1>
                                    <p className="text-gray-600 mt-2">{car.color} • {car.mileage.toLocaleString()} miles</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setIsFavorited(!isFavorited)}
                                        className='cursor-pointer'
                                    >
                                        <Heart
                                            className={`w-4 h-4 ${
                                                isFavorited ? 'fill-red-500 text-red-500' : ''
                                            }`}
                                        />
                                    </Button>
                                    <Button variant="outline" size="sm" className='cursor-pointer'>
                                        <Share2 className="w-4 h-4 cursor-pointer" />
                                    </Button>
                                </div>
                            </div>

                            {/* Specs Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-gray-200">
                                <div>
                                    <p className="text-sm text-gray-500">Fuel Type</p>
                                    <p className="font-semibold text-gray-900">{car.fuelType}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Transmission</p>
                                    <p className="font-semibold text-gray-900">{car.transmission}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Capacity</p>
                                    <p className="font-semibold text-gray-900">{car.capacity} seats</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">License Plate</p>
                                    <p className="font-semibold text-gray-900">{car.licensePlate}</p>
                                </div>
                            </div>
                        </Card>

                        {/* Description */}
                        {car.description && (
                            <Card className="p-6">
                                <h2 className="text-xl font-bold text-gray-900 mb-3">About this car</h2>
                                <p className="text-gray-700 leading-relaxed">{car.description}</p>
                            </Card>
                        )}

                        {/* Features */}
                        {car.features.length > 0 && (
                            <Card className="p-6">
                                <h2 className="text-xl font-bold text-gray-900 mb-4">Features</h2>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {car.features.map((feature) => (
                                        <div
                                            key={feature}
                                            className="flex items-center gap-2 p-3 bg-green-50 rounded-lg"
                                        >
                                            <Check className="w-5 h-5 text-green-600 shrink-0" />
                                            <span className="text-gray-700 font-medium">{feature}</span>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}

                        {/* Owner Info */}
                        <Card className="p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">Car Owner</h2>
                            <div className="flex items-center gap-4">
                                {car.owner.image ? (
                                    <Image
                                        src={car.owner.image}
                                        alt={car.owner.name || 'Owner'}
                                        width={64}
                                        height={64}
                                        className="w-16 h-16 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="w-16 h-16 rounded-full bg-orange-300 flex items-center justify-center text-white text-2xl font-bold">
                                        {car.owner.name?.[0]?.toUpperCase() || 'U'}
                                    </div>
                                )}
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        {car.owner.name || 'Anonymous Owner'}
                                    </h3>
                                    {car.owner.bio && (
                                        <p className="text-gray-600 text-sm mt-1">{car.owner.bio}</p>
                                    )}
                                    <p className="text-green-600 text-sm font-medium mt-2">✓ Verified Owner</p>
                                </div>
                                <Button className="bg-linear-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 cursor-pointer">
                                    Contact
                                </Button>
                            </div>
                        </Card>

                        {/* Reviews */}
                        {car.reviews.length > 0 && (
                            <Card className="p-6">
                                <h2 className="text-xl font-bold text-gray-900 mb-4">
                                    Reviews ({car.reviews.length})
                                </h2>
                                <div className="space-y-4">
                                    {car.reviews.slice(0, 3).map((review) => (
                                        <div
                                            key={review.id}
                                            className="p-4 bg-gray-50 rounded-lg"
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <p className="font-semibold text-gray-900">
                                                    {review.author.name || 'Anonymous'}
                                                </p>
                                                <div className="flex gap-0.5">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`w-4 h-4 ${
                                                                i < review.rating
                                                                    ? 'fill-yellow-400 text-yellow-400'
                                                                    : 'text-gray-300'
                                                            }`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                            {review.title && (
                                                <p className="font-medium text-gray-900 text-sm mb-1">
                                                    {review.title}
                                                </p>
                                            )}
                                            {review.comment && (
                                                <p className="text-gray-600 text-sm">{review.comment}</p>
                                            )}
                                            <p className="text-gray-500 text-xs mt-2">
                                                {new Date(review.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                                {car.reviews.length > 3 && (
                                    <Button
                                        variant="outline"
                                        className="w-full mt-4 cursor-pointer"
                                    >
                                        View all reviews
                                    </Button>
                                )}
                            </Card>
                        )}
                    </div>

                    {/* Sidebar - Booking Card */}
                    <div className="lg:col-span-1">
                        <Card className="p-6 sticky top-8 space-y-4">
                            {/* Price */}
                            <div>
                                <p className="text-gray-600 text-sm">Price per day</p>
                                <p className="text-3xl font-bold text-gray-900">
                                    ${car.pricePerDay.toFixed(0)}
                                    <span className="text-sm font-normal text-gray-600"> /day</span>
                                </p>
                            </div>

                            {/* Rating */}
                            {avgRating && (
                                <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg">
                                    <div className="flex gap-0.5">
                                        {[...Array(5)].map((_, i) => (
                                            <Star
                                                key={i}
                                                className={`w-4 h-4 ${
                                                    i < Math.round(parseFloat(avgRating))
                                                        ? 'fill-yellow-400 text-yellow-400'
                                                        : 'text-gray-300'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                    <span className="text-sm font-semibold">
                                        {avgRating} ({car.reviews.length})
                                    </span>
                                </div>
                            )}

                            {/* Availability Badge */}
                            <div className={`p-3 rounded-lg text-center ${
                                car.isAvailable
                                    ? 'bg-green-50 text-green-800'
                                    : 'bg-red-50 text-red-800'
                            }`}>
                                <p className="font-semibold text-sm">
                                    {car.isAvailable ? '✓ Available for rental' : '✗ Not available'}
                                </p>
                            </div>

                            {/* Booking Button */}
                            {car.isAvailable ? (
                                showBookingForm ? (
                                    <>
                                    <BookingForm
                                        carId={car.id}
                                        pricePerDay={car.pricePerDay}
                                        onSuccess={(rentalId, totalPrice) => {
                                            setShowBookingForm(false);
                                            setShowPaymentForm(true);
                                            setBookedRentalId(rentalId);
                                            setBookingTotal(totalPrice);
                                        }} 
                                    /> 
                                    </>
                                    ) : showPaymentForm ? (
                                        <PaymentForm
                                            rentalId={bookedRentalId!}
                                            amount={bookingTotal}
                                            carName={`${car.year} ${car.make} ${car.model}`}
                                            onSuccess={() => {
                                            router.push(`/booking/${bookedRentalId}`);
                                            }}
                                        />
                                    ) : (
                                        <Button
                                            onClick={() => setShowBookingForm(true)}
                                            className="w-full bg-linear-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white h-12 text-base cursor-pointer"
                                        >
                                    <Calendar className="w-4 h-4 mr-2" />
                                    Book Now
                                </Button>
                                    )
                            ) : (
                                <Button
                                    disabled
                                    className="w-full cursor-pointer"
                                >
                                    Not Available
                                </Button>                                
                            )}

                            {/* Info Cards */}
                            <div className="space-y-2 pt-4 border-t border-gray-200">
                                <div className="flex items-start gap-2 text-sm">
                                    <Shield className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                                    <span className="text-gray-700">Damage protection included</span>
                                </div>
                                <div className="flex items-start gap-2 text-sm">
                                    <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                                    <span className="text-gray-700">Location-based pickup</span>
                                </div>
                                <div className="flex items-start gap-2 text-sm">
                                    <Users className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                                    <span className="text-gray-700">Fits {car.capacity} passengers</span>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
