"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {PhotoUploader} from "@/components/photo-uploader";

export default function AddCarPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

    const handlePhotosSelected = (files: File[]) => {
        setSelectedFiles(files);
    }
    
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // Validate at least one image is selected
            if (selectedFiles.length === 0) {
                setError("Please select at least one car image");
                setLoading(false);
                return;
            }

            // Parse features and imageUrls as arrays
            const featuresArray = formData.features
                .split(",")
                .map(f => f.trim())
                .filter(f => f.length > 0);
            
            // const imageUrlsArray = formData.imageUrls
            //     .split(",")
            //     .map(url => url.trim())
            //     .filter(url => url.length > 0);

            const uploadedUrls : string[] = [];

            for(const file of selectedFiles) {
                const formdata = new FormData();
                formdata.append("file", file);
                formdata.append("folder", "car-listings");

                const uploadres = await fetch("/api/upload", {
                    method: "POST",
                    body: formdata
                });

                if(!uploadres.ok) {
                    throw new Error("Failed to upload image");
                }

                const data = await uploadres.json();
                uploadedUrls.push(data.url);
            }

            const response = await fetch("/api/add-car", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...formData,
                    fuelType: formData.fuelType,
                    pricePerDay: formData.pricePerDay,
                    features: featuresArray,
                    imageUrls: uploadedUrls.length > 0 ? uploadedUrls : [], 
                })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Failed to add car listing");
            }

            router.push("/my-cars");
            router.refresh();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    }

    if (status === "loading") {
        return (
            <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        );    }

    if (status === "unauthenticated") {
        router.push("/login");
        return null;
    }

    return (
        <div className="max-w-2xl mx-auto mt-10 px-4">
            <Card className="p-6">
                <h1 className="text-3xl font-bold mb-6">Add Car Listing</h1>
                
                {error && <p className="text-red-500 mb-4 bg-red-50 p-3 rounded">{error}</p>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <Input 
                            name="make" 
                            placeholder="Make" 
                            value={formData.make} 
                            onChange={handleChange}
                            disabled={loading}
                            required 
                        />
                        <Input 
                            name="model" 
                            placeholder="Model" 
                            value={formData.model} 
                            onChange={handleChange}
                            disabled={loading}
                            required 
                        />
                        <Input 
                            name="year" 
                            placeholder="Year" 
                            type="number"
                            value={formData.year} 
                            onChange={handleChange}
                            disabled={loading}
                            required 
                        />
                        <Input 
                            name="licensePlate" 
                            placeholder="License Plate" 
                            value={formData.licensePlate} 
                            onChange={handleChange}
                            disabled={loading}
                            required 
                        />
                        <Input 
                            name="vin" 
                            placeholder="VIN" 
                            value={formData.vin} 
                            onChange={handleChange}
                            disabled={loading}
                            required 
                        />
                        <Input 
                            name="color" 
                            placeholder="Color" 
                            value={formData.color} 
                            onChange={handleChange}
                            disabled={loading}
                            required 
                        />
                        <Input 
                            name="fuelType" 
                            placeholder="Fuel Type (Gas, Electric, Hybrid)" 
                            value={formData.fuelType} 
                            onChange={handleChange}
                            disabled={loading}
                            required 
                        />
                        <Input 
                            name="transmission" 
                            placeholder="Transmission (Manual, Automatic)" 
                            value={formData.transmission} 
                            onChange={handleChange}
                            disabled={loading}
                            required 
                        />
                        <Input 
                            name="mileage" 
                            placeholder="Mileage" 
                            type="number"
                            value={formData.mileage} 
                            onChange={handleChange}
                            disabled={loading}
                            required 
                        />
                        <Input 
                            name="pricePerDay" 
                            placeholder="Price Per Day ($)" 
                            type="number"
                            step="0.01"
                            value={formData.pricePerDay} 
                            onChange={handleChange}
                            disabled={loading}
                            required 
                        />
                        <Input 
                            name="capacity" 
                            placeholder="Capacity (seats)" 
                            type="number"
                            value={formData.capacity} 
                            onChange={handleChange}
                            disabled={loading}
                            required 
                        />
                        <Input 
                            name="features" 
                            placeholder="Features (comma-separated: GPS, Sunroof, AUX)" 
                            value={formData.features} 
                            onChange={handleChange}
                            disabled={loading}
                        />
                    </div>

                    <textarea 
                        name="description" 
                        placeholder="Description" 
                        value={formData.description} 
                        onChange={handleChange}
                        disabled={loading}
                        className="w-full border rounded px-3 py-2"
                        rows={4}
                    />

                    {/* <Input 
                        name="imageUrls" 
                        placeholder="Image URLs (comma-separated)" 
                        value={formData.imageUrls} 
                        onChange={handleChange}
                        disabled={loading}
                    /> */}
                    <PhotoUploader 
                        onPhotosSelected={(files: File[]) => handlePhotosSelected(files)}
                        s3Folder="car-listings"
                        maxFiles={5}
                    />

                    <Button type="submit" disabled={loading} className="w-full cursor-pointer">
                        {loading ? "Adding..." : "Add Car Listing"}
                    </Button>
                </form>
            </Card>
        </div>
    )
}