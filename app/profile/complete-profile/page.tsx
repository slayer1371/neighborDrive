"use client"

import { Button } from "@/components/ui/button"; 
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";

export default function CompleteProfilePage() {
    const router = useRouter();
    const { status } = useSession();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    const [formData, setFormData] = useState({
        name : "",
        phone : "",
        bio : "",
        licenseNumber : "",
        licenseExpiry : "",
        image : ""
    })

    const handleChange = (e : React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const {name, value} = e.target;
        setFormData(prev => ({
            ...prev,
            [name] : value
        }))
    }

    const handleSubmit = async (e : React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/profile", {
                method : "PUT",
                headers : {
                    "Content-Type" : "application/json"
                },
                body : JSON.stringify(formData)
            })

            if(!response.ok) {
                throw new Error("Failed to update profile");
            }

            router.push("/");
        }catch(err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }

    }

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        );
    }

    if (status === 'unauthenticated') {
        return null;
    }

    return (
        <div className = "max-w-md mx-auto mt-10 p-6 border border-gray-300 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold mb-6">Complete Your Profile</h1>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <Label>Full Name</Label>
                <Input name = "name" 
                placeholder="John Doe" 
                value= {formData.name} 
                onChange={handleChange} 
                required
                />
            </div>
            <div>
                <Label>Phone Number</Label>
                <Input
                name = "phone"
                placeholder = "1234567890"
                value = {formData.phone}
                onChange = {handleChange}
                required
                />
            </div>
            <div>
                <Label>Bio</Label>
                <Input
                name = "bio"
                placeholder = "Tell us about yourself"
                value = {formData.bio}
                onChange = {handleChange}
                required
                />
            </div>
            <div>
                <Label>Driver&apos;s License Number</Label>
                <Input
                name = "licenseNumber"
                placeholder = "1234567890"
                value = {formData.licenseNumber}
                onChange = {handleChange}
                required
                />
            </div>
            <div>
                <Label>License Expiry Date</Label>
                <Input
                name = "licenseExpiry"
                placeholder = "YYYY-MM-DD"
                value = {formData.licenseExpiry}
                onChange = {handleChange}
                required
                />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Updating..." : "Update Profile"}
            </Button>
        </form>
        </div>
    )

}