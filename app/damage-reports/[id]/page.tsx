"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft, CheckCircle2, Clock } from "lucide-react";

interface DamageImage {
  id: string;
  imageUrl: string;
  altText: string;
  aiLabels: string[];
}

interface DamageReport {
  id: string;
  rentalId: string;
  description: string;
  severity: string;
  location: string;
  aiDetected: boolean;
  aiConfidence: number;
  aiResult: string;
  status: "REPORTED" | "APPROVED" | "REJECTED";
  estimatedCost: number;
  images: DamageImage[];
  createdAt: string;
  reportedByUser?: {
    id: string;
    name: string;
    email: string;
    image: string;
  };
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

export default function DamageReportViewPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const reportId = params.id as string;

  const [report, setReport] = useState<DamageReport | null>(null);
  const [analysis, setAnalysis] = useState<DamageAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reportId) return;

    const fetchReport = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/damage-reports/${reportId}`);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("Damage report not found");
          }
          if (response.status === 403) {
            throw new Error("You don't have access to this damage report");
          }
          throw new Error("Failed to fetch damage report");
        }

        const data = await response.json();
        setReport(data);

        // Parse AI analysis results
        if (data.aiResult) {
          try {
            const parsedAnalysis = JSON.parse(data.aiResult);
            setAnalysis(parsedAnalysis);
          } catch (e) {
            console.error("Failed to parse AI analysis:", e);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error("Error fetching damage report:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [reportId]);

  // Loading state
  if (sessionStatus === "loading" || loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  // Error state
  if (error || !report) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => router.back()}
            className="mb-6 text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" /> Back
          </button>

          <Card className="p-8 bg-red-50 border-red-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-red-900 font-semibold">Error</p>
                <p className="text-red-700 text-sm mt-1">{error || "Report not found"}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const statusColors = {
    REPORTED: "bg-amber-50 border-amber-200 text-amber-900",
    APPROVED: "bg-red-50 border-red-200 text-red-900",
    REJECTED: "bg-green-50 border-green-200 text-green-900",
  };

  const statusIcons = {
    REPORTED: <Clock className="w-6 h-6 text-amber-600" />,
    APPROVED: <AlertCircle className="w-6 h-6 text-red-600" />,
    REJECTED: <CheckCircle2 className="w-6 h-6 text-green-600" />,
  };

  const beforePhotos = report.images.filter((img) =>
    img.aiLabels.includes("before")
  );
  const afterPhotos = report.images.filter((img) =>
    img.aiLabels.includes("after")
  );

  return (
    <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <button
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" /> Back
          </button>

          <div>
            <h1 className="text-4xl font-bold text-gray-900">Damage Report</h1>
            <p className="text-gray-600 mt-2">
              Report ID: <code className="bg-gray-200 px-2 py-1 rounded text-sm">{reportId}</code>
            </p>
          </div>
        </div>

        {/* Status Card */}
        <Card className={`p-6 border-2 ${statusColors[report.status]}`}>
          <div className="flex items-start gap-3">
            {statusIcons[report.status]}
            <div>
              <p className="font-semibold mb-2">
                Status:{" "}
                <span className="font-bold">
                  {report.status === "REPORTED"
                    ? "Pending Review"
                    : report.status === "APPROVED"
                    ? "Approved - Damage Confirmed"
                    : "Rejected - No Damage"}
                </span>
              </p>
              <p className="text-sm">
                Submitted on {new Date(report.createdAt).toLocaleDateString()} at{" "}
                {new Date(report.createdAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </Card>

        {/* AI Analysis Results */}
        {analysis && (
          <Card className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">AI Analysis Results</h2>

            {/* Summary */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-gray-900">{analysis.summary}</p>
            </div>

            {/* Damage List */}
            {analysis.hasDamage && analysis.damages.length > 0 ? (
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900">Detected Damage:</h3>
                {analysis.damages.map((damage) => (
                  <div
                    key={damage.id}
                    className="border-l-4 border-orange-500 p-4 bg-gray-50 rounded"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-gray-900">{damage.location}</p>
                        <p className="text-gray-600 text-sm">{damage.description}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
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
                    <div className="flex gap-4 text-xs text-gray-600 mt-2">
                      <span>Confidence: {damage.confidence}%</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-green-900 font-medium">No damage detected</p>
                <p className="text-green-700 text-sm mt-1">
                  The car appears to be in good condition based on the submitted photos.
                </p>
              </div>
            )}
          </Card>
        )}

        {/* Cost Information */}
        {report.estimatedCost > 0 && (
          <Card className="p-6 bg-red-50 border-red-200">
            <div>
              <p className="text-red-900 font-semibold">Estimated Repair Cost</p>
              <p className="text-3xl font-bold text-red-700 mt-2">
                ${report.estimatedCost.toFixed(2)}
              </p>
              <p className="text-sm text-red-700 mt-2">
                {report.status === "REPORTED"
                  ? "This cost is pending the car owner's review and approval."
                  : report.status === "APPROVED"
                  ? "This cost has been approved by the car owner."
                  : "This claim was rejected by the car owner."}
              </p>
            </div>
          </Card>
        )}

        {/* Photos Section */}
        <div className="space-y-6">
          {/* Before Photos */}
          {beforePhotos.length > 0 && (
            <Card className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Before Photos</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {beforePhotos.map((image) => (
                  <div key={image.id} className="relative w-full aspect-square rounded-lg overflow-hidden bg-gray-200">
                    <Image
                      src={image.imageUrl}
                      alt={image.altText}
                      fill
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* After Photos */}
          {afterPhotos.length > 0 && (
            <Card className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">After Photos</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {afterPhotos.map((image) => (
                  <div key={image.id} className="relative w-full aspect-square rounded-lg overflow-hidden bg-gray-200">
                    <Image
                      src={image.imageUrl}
                      alt={image.altText}
                      fill
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <Button
            onClick={() => router.push(`/my-rentals/${report.rentalId}`)}
            className="bg-orange-500 hover:bg-orange-600 text-white cursor-pointer"
          >
            View Rental Details
          </Button>
          <Button
            onClick={() => router.back()}
            variant="outline"
            className="cursor-pointer"
          >
            Back
          </Button>
        </div>
      </div>
    </div>
  );
}
