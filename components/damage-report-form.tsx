"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PhotoUploader } from "@/components/photo-uploader";
import { AlertCircle, CheckCircle2, Loader2, Camera } from "lucide-react";

interface DamageReportFormProps {
  rentalId: string;
  rentalInfo: {
    id: string;
    carName: string;
    carImage?: string;
    startDate: string;
    endDate: string;
    totalPrice: number;
  };
  onSuccess?: () => void;
}

interface DamageAnalysis {
  hasDamage: boolean;
  summary: string;
  damages: Array<{
    id: string;
    severity: "Low" | "Medium" | "High";
    location: string;
    description: string;
    confidence: number;
  }>;
}

export function DamageReportForm({
  rentalId,
  rentalInfo,
  onSuccess,
}: DamageReportFormProps) {
  const router = useRouter();
  const [beforePhotos, setBeforePhotos] = useState<File[]>([]);
  const [afterPhotos, setAfterPhotos] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<DamageAnalysis | null>(null);

  // Convert File to base64 URL for upload
  const fileToBase64Url = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Validation
    if (beforePhotos.length === 0) {
      setError("Please upload at least one 'Before' photo");
      return;
    }

    if (afterPhotos.length === 0) {
      setError("Please upload at least one 'After' photo");
      return;
    }

    try {
      setSubmitting(true);

      // Convert files to base64 data URLs
      const beforePhotoUrls = await Promise.all(
        beforePhotos.map((file) => fileToBase64Url(file))
      );
      const afterPhotoUrls = await Promise.all(
        afterPhotos.map((file) => fileToBase64Url(file))
      );

      // Call damage report API
      const response = await fetch("/api/damage-reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rentalId,
          beforePhotoUrls,
          afterPhotoUrls,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to submit damage report");
      }

      const data = await response.json();
      setAnalysisResult(data.aiAnalysis);
      setSuccess(true);

      // Show success message for 3 seconds then redirect to view the report
      setTimeout(() => {
        if (onSuccess) {
          onSuccess();
        } else {
          router.push(`/damage-reports/${data.reportId}`);
        }
      }, 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      console.error("Error submitting damage report:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (success && analysisResult) {
    return (
      <Card className="p-8 bg-green-50 border-green-200">
        <div className="text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
          <div>
            <h3 className="text-xl font-bold text-green-900 mb-2">Damage Report Submitted</h3>
            <p className="text-green-800 mb-4">{analysisResult.summary}</p>
          </div>

          {analysisResult.hasDamage && analysisResult.damages.length > 0 && (
            <div className="bg-white rounded-lg p-4 mb-4 text-left">
              <h4 className="font-semibold text-gray-900 mb-3">AI Analysis Results:</h4>
              <div className="space-y-3">
                {analysisResult.damages.map((damage) => (
                  <div key={damage.id} className="border-l-4 border-orange-500 pl-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{damage.location}</p>
                        <p className="text-sm text-gray-600">{damage.description}</p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          damage.severity === "High"
                            ? "bg-red-100 text-red-800"
                            : damage.severity === "Medium"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {damage.severity}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Confidence: {damage.confidence}%
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!analysisResult.hasDamage && (
            <div className="bg-white rounded-lg p-4 mb-4 text-center">
              <p className="text-gray-900 font-medium">No damage detected</p>
              <p className="text-sm text-gray-600">The car appears to be in good condition.</p>
            </div>
          )}

          <p className="text-sm text-green-700">
            The car owner will review the report. Redirecting...
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Rental Info Card */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {rentalInfo.carImage && (
            <div className="md:col-span-1">
              <div className="relative w-full h-48 rounded-lg overflow-hidden">
                <Image
                  src={rentalInfo.carImage}
                  alt={rentalInfo.carName}
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          )}

          <div className={rentalInfo.carImage ? "md:col-span-2" : "md:col-span-3"}>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">{rentalInfo.carName}</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Rental Period</p>
                <p className="font-semibold text-gray-900">
                  {new Date(rentalInfo.startDate).toLocaleDateString()} -{" "}
                  {new Date(rentalInfo.endDate).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Price</p>
                <p className="font-semibold text-gray-900">${rentalInfo.totalPrice.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Instructions */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <h4 className="font-semibold text-blue-900 mb-2">How to report damage:</h4>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Upload photos taken BEFORE the rental started</li>
          <li>Upload photos taken AFTER the rental ended</li>
          <li>Our AI will compare and detect any new damage</li>
          <li>The car owner will review and approve the report</li>
        </ol>
      </Card>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Error Alert */}
        {error && (
          <Card className="p-4 bg-red-50 border-red-200">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-900">Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </Card>
        )}

        {/* Before Photos Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-orange-500" />
            <h3 className="text-lg font-bold text-gray-900">BEFORE Photos</h3>
          </div>
          <p className="text-sm text-gray-600">
            Upload photos taken BEFORE you picked up the car
          </p>
          <PhotoUploader
            onPhotosSelected={setBeforePhotos}
            maxFiles={5}
            label="Upload Before Photos"
            description="Photos of the car before rental started"
            disabled={submitting}
          />
          {beforePhotos.length > 0 && (
            <p className="text-xs text-green-600 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              {beforePhotos.length} photo(s) selected
            </p>
          )}
        </div>

        {/* After Photos Section */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-rose-500" />
            <h3 className="text-lg font-bold text-gray-900">AFTER Photos</h3>
          </div>
          <p className="text-sm text-gray-600">
            Upload photos taken AFTER you returned the car
          </p>
          <PhotoUploader
            onPhotosSelected={setAfterPhotos}
            maxFiles={5}
            label="Upload After Photos"
            description="Photos of the car after rental ended"
            disabled={submitting}
          />
          {afterPhotos.length > 0 && (
            <p className="text-xs text-green-600 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              {afterPhotos.length} photo(s) selected
            </p>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={submitting || beforePhotos.length === 0 || afterPhotos.length === 0}
            className="bg-linear-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing Photos...
              </>
            ) : (
              "Submit Damage Report"
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={() => router.back()}
          >
            Cancel
          </Button>
        </div>

        {/* Info */}
        <Card className="p-4 bg-amber-50 border-amber-200">
          <p className="text-xs text-amber-800">
            <strong>Note:</strong> Our AI system will analyze your photos to detect any new damage
            on the car. The analysis may take a few moments. The car owner will review and approve
            the report.
          </p>
        </Card>
      </form>
    </div>
  );
}