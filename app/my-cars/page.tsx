"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CarListing } from "@/types";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function MyCarsPage() {
    const router = useRouter();
    const { status } = useSession();
    const [cars, setCars] = useState<CarListing[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Check auth first
    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    // Fetch cars when authenticated
    useEffect(() => {
        if (status !== "authenticated") return;

        const fetchCars = async () => {
            try {
                const res = await fetch("/api/user-cars");
                if(!res.ok) {
                    throw new Error("Failed to fetch cars");
                }
                const data: CarListing[] = await res.json();
                setCars(data);
            } catch(err) {
                setError((err as Error).message);
            } finally {
                setLoading(false);
            }
        }
        fetchCars();
    }, [status])

    const handleDelete = async (carId: string) => {
        if (!confirm("Are you sure you want to delete this car listing?")) return;

        try {
            const res = await fetch(`/api/user-cars/${carId}`, {
                method: "DELETE"
            });
            if (!res.ok) throw new Error("Failed to delete car");
            setCars(cars.filter(car => car.id !== carId));
        } catch (err) {
            alert((err as Error).message);
        }
    }

    // Wait for auth check
    if (status === "loading") {
        return (
            <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        );
    }

    // Redirect in progress
    if (status === "unauthenticated") {
        return null;
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">

        <div className="max-w-6xl mx-auto mt-10 px-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">My Cars</h1>
                <Button onClick={() => router.push("/user-add-car-listing")} className="cursor-pointer">
                    Add New Car
                </Button>
            </div>
            {error && <p className="text-red-500 mb-4">{error}</p>}

            {cars.length === 0 ? (
                <Card className="p-8 text-center">
                    <p className="text-gray-500 mb-4">No cars listed yet</p>
                    <Button onClick={() => router.push("/user-add-car-listing")} className="cursor-pointer">
                        Add Your First Car
                    </Button>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {cars.map(car => (
                        <Card key={car.id} className="overflow-hidden">
                            {car.images.length > 0 && (
                                <Image src={car.images[0].imageUrl} 
                                    alt={`${car.make} ${car.model}`} 
                                    className="w-auto object-cover"
                                    width={400}
                                    height={192}
                                />
                            )}

                            <div className="p-4">
                                <h2 className="text-xl font-bold mb-2">
                                    {car.year} {car.make} {car.model}
                            </h2>

                            <div className="space-y-2 text-sm text-gray-600 mb-4">
                                    <p><span className="font-semibold">License Plate:</span> {car.licensePlate}</p>
                                    <p><span className="font-semibold">Color:</span> {car.color}</p>
                                    <p><span className="font-semibold">Fuel Type:</span> {car.fuelType}</p>
                                    <p><span className="font-semibold">Transmission:</span> {car.transmission}</p>
                                    <p><span className="font-semibold">Mileage:</span> {car.mileage} mile/gallon</p>
                                    <p><span className="font-semibold">Capacity:</span> {car.capacity} seats</p>
                                    <p className="text-lg font-bold text-green-600 mt-2">
                                        ${car.pricePerDay}/day
                                    </p>
                            </div>

                            {car.features.length > 0 && (
                                <div className="mb-4">
                                    <p className="font-semibold text-sm mb-2">Features:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {car.features.map(feature => (
                                            <span
                                                key={feature}
                                                className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
                                            >
                                                {feature}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {car.description && (
                                <p className="text-sm text-gray-700 mb-4 line-clamp-2">
                                    {car.description}
                                </p>
                            )}

                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-1 cursor-pointer"
                                    onClick={() => router.push(`/my-cars/${car.id}`)}
                                >
                                    Edit
                                </Button>
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    className="flex-1 cursor-pointer"
                                    onClick={() => handleDelete(car.id)}
                                >
                                    Delete
                                </Button>
                            </div>

                            </div>
                        </Card>
                    ))}
                </div>
            )
            }

        </div>
        </div>
    )
}