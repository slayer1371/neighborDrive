'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, MapPin, Users, Zap, DollarSign, Star } from 'lucide-react';

interface CarCardProps {
    id: string;
    make: string;
    model: string;
    year: number;
    color: string;
    fuelType: string;
    transmission: string;
    mileage: number;
    pricePerDay: number;
    capacity: number;
    features: string[];
    description?: string;
    images: { id: string; imageUrl: string }[];
    owner: {
        id: string;
        name: string | null;
        image: string | null;
    };
    reviews: Array<{ rating: number }>;
}

export function CarCard({
    id,
    make,
    model,
    year,
    color,
    fuelType,
    transmission,
    mileage,
    capacity,
    pricePerDay,
    features,
    images,
    owner,
    reviews,
}: CarCardProps) {
    const router = useRouter();
    const [isFavorited, setIsFavorited] = useState(false);
    const [imageError, setImageError] = useState(false);

    const mainImage = images[0]?.imageUrl;
    
    // Calculate average rating
    const avgRating = reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : null;

    const handleCardClick = () => {
        router.push(`/cars/${id}`);
    };

    return (
        <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer h-full flex flex-col">
            {/* Image Container */}
            <div className="relative w-full h-48 bg-gray-200 overflow-hidden group">
                {mainImage && !imageError ? (
                    <Image
                        src={mainImage}
                        alt={`${year} ${make} ${model}`}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-300">
                        <Zap className="w-8 h-8 text-gray-400" />
                    </div>
                )}
                
                {/* Favorite Button */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsFavorited(!isFavorited);
                    }}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white shadow-md transition-colors cursor-pointer"
                >
                    <Heart
                        className={`w-5 h-5 ${
                            isFavorited
                                ? 'fill-red-500 text-red-500'
                                : 'text-gray-600'
                        }`}
                    />
                </button>

                {/* Price Badge */}
                <div className="absolute bottom-3 left-3 bg-orange-500 text-white px-3 py-1 rounded-lg font-semibold">
                    ${pricePerDay.toFixed(0)}/day
                </div>
            </div>

            {/* Content Container */}
            <div className="p-4 flex-1 flex flex-col gap-3">
                {/* Car Info */}
                <div>
                    <h3 className="text-lg font-bold text-gray-900">
                        {year} {make} {model} {transmission}
                    </h3>
                    <p className="text-sm text-gray-600">{color} • {mileage.toLocaleString()} miles</p>
                </div>

                {/* Rating & Reviews */}
                {avgRating && (
                    <div className="flex items-center gap-1">
                        <div className="flex items-center gap-0.5">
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
                        <span className="text-sm font-semibold text-gray-700">
                            {avgRating} ({reviews.length})
                        </span>
                    </div>
                )}

                {/* Features */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-1 text-gray-600">
                        <Users className="w-4 h-4" />
                        <span>{capacity} seats</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-600">
                        <Zap className="w-4 h-4" />
                        <span>{fuelType}</span>
                    </div>
                </div>

                {/* Features Tags */}
                {features.length > 0 && (
                    <div className="flex gap-1 flex-wrap">
                        {features.slice(0, 2).map((feature) => (
                            <span
                                key={feature}
                                className="px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded-full"
                            >
                                {feature}
                            </span>
                        ))}
                        {features.length > 2 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                                +{features.length - 2}
                            </span>
                        )}
                    </div>
                )}

                {/* Owner Info */}
                <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                    {owner.image ? (
                        <Image
                            src={owner.image}
                            alt={owner.name || 'Owner'}
                            width={32}
                            height={32}
                            className="w-8 h-8 rounded-full object-cover"
                        />
                    ) : (
                        <div className="w-8 h-8 rounded-full bg-orange-300 flex items-center justify-center text-white text-xs font-bold">
                            {owner.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                    )}
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                            {owner.name || 'Anonymous'}
                        </p>
                        <p className="text-xs text-gray-500">Car owner</p>
                    </div>
                </div>

                {/* Book Button */}
                <Button
                    onClick={handleCardClick}
                    className="w-full bg-linear-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white mt-2 cursor-pointer"
                >
                    View & Book
                </Button>
            </div>
        </Card>
    );
}
