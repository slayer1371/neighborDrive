"use client"

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface UserProfile {
    id: string;
    name: string;
    email: string; 
    phone?: string;
    bio?: string;
    licenseNumber?: string;
    licenseExpiry?: string;
    image?: string;
    createdAt: string;
    updatedAt: string;
}

export default function ViewProfile() {
    const {data: session, status} = useSession();
    const router = useRouter();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if(status === "unauthenticated") {
            router.push("/login");
            return;
        }

        if(status !== "authenticated") return;

        const fetchProfile = async () => {
            try {
                const res = await fetch("/api/viewprofile");
                if(!res.ok) {
                    throw new Error("Failed to fetch profile");
                }

                const data: UserProfile = await res.json();
                setProfile(data);
            }catch(err) {
                setError((err as Error).message);
            }finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [status, router]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
        );
    }
    
    if(error) {
        return <div className="flex items-center justify-center h-screen text-red-500">{error}</div>;
    }

    if(!profile) {
        return <div className="flex items-center justify-center h-screen">No profile found</div>;
    }

    return (
            <div className = "max-w-2xl mx-auto mt-10 p-4">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold">Profile</h1>
                    <Button onClick={() => router.push("/profile/complete-profile")}>Update Profile</Button>
                </div>


                <Card className="p-6 space-y-4">
                    {profile.image && (
                        <div className="flex justify-center">
                            <Image 
                            src={profile.image} 
                            alt="Profile Image" 
                            className="w-32 h-32 rounded-full object-cover"
                            />
                        </div>
                    )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <p className="text-sm text-gray-500">Full Name</p>
                    <p className="text-lg font-medium">{profile.name || "Not set"}</p>
                </div>

                <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-lg font-medium">{profile.email || "Not set"}</p>
                </div>

                <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="text-lg font-medium">{profile.phone || "Not set"}</p>
                </div>

                <div>
                    <p className="text-sm text-gray-500">License Number</p>
                    <p className="text-lg font-medium">{profile.licenseNumber || "Not set"}</p>
                </div>

                <div>
                        <p className="text-sm text-gray-500">License Expiry</p>
                        <p className="text-lg font-medium">
                            {profile.licenseExpiry
                                ? new Date(profile.licenseExpiry).toLocaleDateString()
                                : "Not set"}
                        </p>
                </div>

                <div>
                        <p className="text-sm text-gray-500">Member Since</p>
                        <p className="text-lg font-medium">
                            {new Date(profile.createdAt).toLocaleDateString()}
                        </p>
                </div>

            </div>
            <div className="mt-6 pt-6 border-t">
                    <p className="text-sm text-gray-500 mb-2">Bio</p>
                    <p className="text-base">{profile.bio || "No bio added"}</p>
            </div>
            </Card>

            </div>
    )
}