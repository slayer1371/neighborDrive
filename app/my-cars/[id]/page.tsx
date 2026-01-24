"use client"

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface CarListing {
    id: string;
    make: string;
    model: string;
    year: number;
    licensePlate: string;
    vin: string;
    color: string;
    fuelType: string;
    transmission: string;
    mileage: number;
    pricePerDay: number;
    capacity: number;
    features: string[];
    description?: string;
    ownerId: string;
    createdAt: string;
    updatedAt: string;
    images: { id: string; imageUrl: string; altText?: string }[];
}

export default function CarDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [carId, setCarId] = useState<string>("");
    const [car, setCar] = useState<CarListing | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        make: "",
        model: "",
        year: "",
        licensePlate: "",
        vin: "",
        color: "",
        fuelType: "",
        transmission: "",
        mileage: "",
        pricePerDay: "",
        capacity: "",
        features: "",
        description: "",
        imageUrls: ""
    });

    // Unwrap params
    useEffect(() => {
        params.then(p => setCarId(p.id));
    }, [params]);

    // Fetch car details
    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
            return;
        }

        if (status !== "authenticated" || !carId) return;

        const fetchCar = async () => {
            try {
                const res = await fetch(`/api/user-cars/${carId}`);
                if (!res.ok) throw new Error("Failed to fetch car");
                const data: CarListing = await res.json();
                setCar(data);
                setFormData({
                    make: data.make,
                    model: data.model,
                    year: data.year.toString(),
                    licensePlate: data.licensePlate,
                    vin: data.vin,
                    color: data.color,
                    fuelType: data.fuelType,
                    transmission: data.transmission,
                    mileage: data.mileage.toString(),
                    pricePerDay: data.pricePerDay.toString(),
                    capacity: data.capacity.toString(),
                    features: data.features.join(", "),
                    description: data.description || "",
                    imageUrls: data.images.map(img => img.imageUrl).join(", ")
                });
            } catch (err) {
                setError((err as Error).message);
            } finally {
                setLoading(false);
            }
        };

        fetchCar();
    }, [status, router, carId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        setError(null);

        try {
            const res = await fetch(`/api/user-cars/${carId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    year: parseInt(formData.year),
                    mileage: parseInt(formData.mileage),
                    pricePerDay: parseFloat(formData.pricePerDay),
                    capacity: parseInt(formData.capacity),
                    features: formData.features.split(",").map(f => f.trim()),
                    imageUrls: formData.imageUrls.split(",").map(url => url.trim()).filter(url => url)
                })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to update car");
            }

            const updatedCar: CarListing = await res.json();
            setCar(updatedCar);
            setIsEditing(false);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this car?")) return;

        try {
            const res = await fetch(`/api/user-cars/${carId}`, {
                method: "DELETE"
            });

            if (!res.ok) throw new Error("Failed to delete car");

            router.push("/my-cars");
            router.refresh();
        } catch (err) {
            setError((err as Error).message);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        );
    }

    if (!car) {
        return <div className="flex items-center justify-center h-screen text-red-500">Car not found</div>;
    }

    return (
        <div className="max-w-4xl mx-auto mt-10 px-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">
                    {car.year} {car.make} {car.model}
                </h1>
                <div className="flex gap-2">
                    {!isEditing && (
                        <>
                            <Button className="cursor-pointer" onClick={() => setIsEditing(true)}>Edit</Button>
                            <Button variant="destructive" className="cursor-pointer" onClick={handleDelete}>Delete</Button>
                        </>
                    )}
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-500 p-4 rounded mb-6 border border-red-200">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Images */}
                <div className="lg:col-span-2">
                    {car.images.length > 0 && (
                        <Card className="p-4 mb-6">
                            <div className="grid grid-cols-2 gap-4">
                                {car.images.map(img => (
                                    <Image
                                        key={img.id}
                                        src={img.imageUrl}
                                        alt={img.altText || "Car"}
                                        className="w-auto h-48 object-cover rounded"
                                        width={400}
                                        height={192}
                                    />
                                ))}
                            </div>
                        </Card>
                    )}
                </div>

                {/* Details Summary */}
                <Card className="p-6 h-fit">
                    <p className="text-3xl font-bold text-green-600 mb-4">${car.pricePerDay}/day</p>
                    <div className="space-y-2 text-sm">
                        <p><span className="font-semibold">License:</span> {car.licensePlate}</p>
                        <p><span className="font-semibold">VIN:</span> {car.vin}</p>
                        <p><span className="font-semibold">Mileage:</span> {car.mileage} km</p>
                        <p><span className="font-semibold">Capacity:</span> {car.capacity} seats</p>
                    </div>
                </Card>
            </div>

            {/* Edit Form */}
            {isEditing ? (
                <Card className="p-6 mt-6">
                    <h2 className="text-2xl font-bold mb-6">Edit Car Details</h2>
                    <form className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <Input 
                                name="make" 
                                placeholder="Make" 
                                value={formData.make} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                            <Input 
                                name="model" 
                                placeholder="Model" 
                                value={formData.model} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                            <Input 
                                name="year" 
                                placeholder="Year" 
                                type="number"
                                value={formData.year} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                            <Input 
                                name="licensePlate" 
                                placeholder="License Plate" 
                                value={formData.licensePlate} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                            <Input 
                                name="vin" 
                                placeholder="VIN" 
                                value={formData.vin} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                            <Input 
                                name="color" 
                                placeholder="Color" 
                                value={formData.color} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                            <Input 
                                name="fuelType" 
                                placeholder="Fuel Type" 
                                value={formData.fuelType} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                            <Input 
                                name="transmission" 
                                placeholder="Transmission" 
                                value={formData.transmission} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                            <Input 
                                name="mileage" 
                                placeholder="Mileage" 
                                type="number"
                                value={formData.mileage} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                            <Input 
                                name="pricePerDay" 
                                placeholder="Price Per Day" 
                                type="number"
                                step="0.01"
                                value={formData.pricePerDay} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                            <Input 
                                name="capacity" 
                                placeholder="Capacity" 
                                type="number"
                                value={formData.capacity} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                            <Input 
                                name="features" 
                                placeholder="Features (comma-separated)" 
                                value={formData.features} 
                                onChange={handleChange}
                                disabled={isSaving}
                            />
                        </div>

                        <textarea 
                            name="description" 
                            placeholder="Description" 
                            value={formData.description} 
                            onChange={handleChange}
                            disabled={isSaving}
                            className="w-full border rounded px-3 py-2"
                            rows={4}
                        />

                        <Input 
                            name="imageUrls" 
                            placeholder="Image URLs (comma-separated)" 
                            value={formData.imageUrls} 
                            onChange={handleChange}
                            disabled={isSaving}
                        />

                        <div className="flex gap-2">
                            <Button 
                                onClick={handleSave} 
                                disabled={isSaving}
                                className="flex-1 cursor-pointer"
                            >
                                {isSaving ? "Saving..." : "Save Changes"}
                            </Button>
                            <Button 
                                variant="outline" 
                                onClick={() => setIsEditing(false)}
                                disabled={isSaving}
                                className="flex-1 cursor-pointer"
                            >
                                Cancel
                            </Button>
                        </div>
                    </form>
                </Card>
            ) : (
                /* View Mode */
                <Card className="p-6 mt-6">
                    <h2 className="text-2xl font-bold mb-6">Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm text-gray-500">Make</p>
                            <p className="text-lg font-medium">{car.make}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Model</p>
                            <p className="text-lg font-medium">{car.model}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Year</p>
                            <p className="text-lg font-medium">{car.year}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Color</p>
                            <p className="text-lg font-medium">{car.color}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Fuel Type</p>
                            <p className="text-lg font-medium">{car.fuelType}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Transmission</p>
                            <p className="text-lg font-medium">{car.transmission}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Mileage</p>
                            <p className="text-lg font-medium">{car.mileage} km</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Capacity</p>
                            <p className="text-lg font-medium">{car.capacity} seats</p>
                        </div>
                    </div>

                    {car.features.length > 0 && (
                        <div className="mt-6">
                            <p className="font-semibold mb-2">Features</p>
                            <div className="flex flex-wrap gap-2">
                                {car.features.map(feature => (
                                    <span key={feature} className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded">
                                        {feature}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {car.description && (
                        <div className="mt-6">
                            <p className="font-semibold mb-2">Description</p>
                            <p className="text-gray-700">{car.description}</p>
                        </div>
                    )}
                </Card>
            )}
        </div>
    );
}