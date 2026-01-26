"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DamageReportForm } from "@/components/damage-report-form";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";

interface Rental {
  id: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: string;
  carListing: {
    id: string;
    year: number;
    make: string;
    model: string;
    images: Array<{ imageUrl: string }>;
  };
}

export default function DamageReportPage() {
  const params = useParams();
  const router = useRouter();
  const { status: sessionStatus } = useSession();
  const rentalId = params.id as string;

  const [rental, setRental] = useState<Rental | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [damageStatus, setDamageStatus] = useState<"pending" | "exists" | "none">("pending");
  const [damageReportId, setDamageReportId] = useState<string | null>(null);

  // Check auth status first - redirect if unauthenticated
  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.push("/login");
    }
  }, [sessionStatus, router]);

  // Fetch rental details
  useEffect(() => {
    if (!rentalId || sessionStatus !== "authenticated") return;

    const fetchRental = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/rentals/${rentalId}`);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("Rental not found");
          }
          throw new Error("Failed to fetch rental details");
        }

        const data = await response.json();
        setRental(data);

        // Check if damage report already exists for this rental
        const damageResponse = await fetch(`/api/damage-reports?rentalId=${rentalId}`);
        if (damageResponse.ok) {
          const damageData = await damageResponse.json();
          setDamageReportId(damageData.id);
          setDamageStatus("exists");
        } else {
          setDamageStatus("none");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error("Error fetching rental:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRental();
  }, [rentalId]);



  // Loading state
  if (sessionStatus === "loading" || loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  // Return null while redirecting
  if (sessionStatus === "unauthenticated") {
    return null;
  }

  // Error state
  if (error || !rental) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={() => router.back()}
            className="mb-6 text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2 cursor-pointer"
          >
            ← Back
          </button>

          <Card className="p-8 bg-red-50 border-red-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-red-900 font-semibold">Error</p>
                <p className="text-red-700 text-sm mt-1">{error || "Rental not found"}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Already has damage report
  if (damageStatus === "exists") {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={() => router.back()}
            className="mb-6 text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2 cursor-pointer"
          >
            ← Back
          </button>

          <Card className="p-8 bg-blue-50 border-blue-200">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-blue-900 font-semibold">Damage Report Already Submitted</p>
                <p className="text-blue-700 text-sm mt-1">
                  A damage report for this rental has already been submitted. The car owner will
                  review it shortly.
                </p>
                <Button
                  onClick={() => router.push(`/renter/damage-reports`)}
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                >
                  View Damage Report Details
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Rental not in correct status
  if (rental.status !== "ACTIVE" && rental.status !== "COMPLETED") {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={() => router.back()}
            className="mb-6 text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" /> Back
          </button>

          <Card className="p-8 bg-amber-50 border-amber-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-amber-900 font-semibold">Cannot Report Damage</p>
                <p className="text-amber-700 text-sm mt-1">
                  You can only report damage for active or completed rentals. Current status:{" "}
                  <strong>{rental.status}</strong>
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Prepare rental info for form
  const rentalInfo = {
    id: rental.id,
    carName: `${rental.carListing.year} ${rental.carListing.make} ${rental.carListing.model}`,
    carImage: rental.carListing.images[0]?.imageUrl,
    startDate: rental.startDate,
    endDate: rental.endDate,
    totalPrice: rental.totalPrice,
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <button
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Rental
          </button>

          <div>
            <h1 className="text-4xl font-bold text-gray-900">Report Damage</h1>
            <p className="text-gray-600 mt-2">
              Help us assess any damage to the car by uploading photos from before and after your
              rental
            </p>
          </div>
        </div>

        {/* Info Alert */}
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="flex gap-3">
            <div className="text-sm text-blue-800">
              <p className="font-semibold text-blue-900 mb-1">Important</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Upload clear, well-lit photos of the car</li>
                <li>Include photos from different angles</li>
                <li>Our AI will compare before and after photos to detect new damage</li>
                <li>The car owner will review and verify the damage assessment</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Form */}
        <DamageReportForm
          rentalId={rentalId}
          rentalInfo={rentalInfo}
        />

        {/* Status Info */}
        {rental.status === "COMPLETED" && (
          <Card className="p-4 bg-green-50 border-green-200">
            <div className="flex gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <div className="text-sm text-green-800">
                <p className="font-semibold text-green-900">Rental Completed</p>
                <p className="mt-1">
                  This rental has been completed. You can still report any damage that was
                  discovered after returning the car.
                </p>
              </div>
            </div>
          </Card>
        )}

        {rental.status === "ACTIVE" && (
          <Card className="p-4 bg-amber-50 border-amber-200">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <p className="font-semibold text-amber-900">Rental Still Active</p>
                <p className="mt-1">
                  This rental is still active. You can report damage now, but it&apos;s recommended to
                  wait until after you return the car.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}