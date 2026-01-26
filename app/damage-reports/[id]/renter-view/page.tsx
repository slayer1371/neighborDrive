"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  XCircle,
  DollarSign,
} from "lucide-react";

interface DamageReport {
  id: string;
  rentalId: string;
  status: "REPORTED" | "APPROVED" | "REJECTED";
  severity: string;
  location: string;
  description: string;
  estimatedCost: number;
  approvedAmount?: number;
  rejectionReason?: string;
  ownerNotes?: string;
  aiConfidence: number;
  aiResult: string;
  images: Array<{ id: string; imageUrl: string; altText: string; aiLabels: string[] }>;
  car: { id: string; make: string; model: string; year: number };
  reportedByUser: { id: string; name: string; email: string };
  createdAt: string;
}

interface DamageAnalysis {
  hasDamage: boolean;
  summary: string;
  damages: Array<{
    id: string;
    severity: string;
    location: string;
    description: string;
    confidence: number;
  }>;
}

export default function RenterViewPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const reportId = params.id as string;

  const [report, setReport] = useState<DamageReport | null>(null);
  const [analysis, setAnalysis] = useState<DamageAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check auth status first - redirect if unauthenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (!reportId || status !== "authenticated") return;

    const fetchReport = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/damage-reports/${reportId}`);

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("Damage report not found");
          }
          if (response.status === 403) {
            throw new Error("You don't have access to this report");
          }
          throw new Error("Failed to fetch damage report");
        }

        const data = await response.json();
        setReport(data);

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
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [reportId]);

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null; // Will redirect via useEffect
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => router.back()}
            className="mb-6 text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2"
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

  const beforePhotos = report.images.filter((img) => img.aiLabels.includes("before"));
  const afterPhotos = report.images.filter((img) => img.aiLabels.includes("after"));

  const statusConfig = {
    REPORTED: {
      icon: Clock,
      bgColor: "bg-amber-50",
      borderColor: "border-amber-200",
      textColor: "text-amber-900",
      title: "Pending Review",
      description: "The car owner is reviewing this damage report",
    },
    APPROVED: {
      icon: XCircle,
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      textColor: "text-red-900",
      title: "Damage Confirmed",
      description: "The car owner has approved this claim",
    },
    REJECTED: {
      icon: CheckCircle2,
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      textColor: "text-green-900",
      title: "Claim Rejected",
      description: "The car owner has rejected this claim",
    },
  };

  const statusInfo = statusConfig[report.status];
  const StatusIcon = statusInfo.icon;

  return (
    <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <button
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Reports
          </button>

          <div>
            <h1 className="text-4xl font-bold text-gray-900">Damage Report Details</h1>
            <p className="text-gray-600 mt-2">
              {report.car.year} {report.car.make} {report.car.model}
            </p>
          </div>
        </div>

        {/* Status Card */}
        <Card className={`p-6 border-2 ${statusInfo.bgColor} ${statusInfo.borderColor}`}>
          <div className="flex items-start gap-3">
            <StatusIcon className={`w-6 h-6 ${statusInfo.textColor} shrink-0 mt-0.5`} />
            <div>
              <p className={`font-semibold mb-2 ${statusInfo.textColor}`}>
                Status: <span className="font-bold">{statusInfo.title}</span>
              </p>
              <p className={`text-sm ${statusInfo.textColor}`}>{statusInfo.description}</p>
              <p className="text-sm text-gray-600 mt-2">
                Submitted on {new Date(report.createdAt).toLocaleDateString()} at{" "}
                {new Date(report.createdAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </Card>

        {/* Report Details */}
        <Card className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Report Information</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">Location of Damage</p>
              <p className="font-semibold text-gray-900">{report.location}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Description</p>
              <p className="font-semibold text-gray-900">{report.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Severity</p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mt-1 ${
                    report.severity === "SEVERE"
                      ? "bg-red-100 text-red-800"
                      : report.severity === "MODERATE"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-green-100 text-green-800"
                  }`}
                >
                  {report.severity}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Reported By</p>
                <p className="font-semibold text-gray-900">{report.reportedByUser.name}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* AI Analysis */}
        {analysis && (
          <Card className="p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">AI Analysis</h3>

            <div className="p-4 bg-gray-50 rounded-lg mb-6">
              <p className="text-gray-900">{analysis.summary}</p>
            </div>

            {analysis.hasDamage && analysis.damages.length > 0 ? (
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">Detected Damage:</h4>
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
                    <p className="text-xs text-gray-600">Confidence: {damage.confidence}%</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-green-900 font-medium">No damage detected</p>
              </div>
            )}
          </Card>
        )}

        {/* Cost Information */}
        {report.status === "REPORTED" && (
          <Card className="p-6 bg-amber-50 border-amber-200">
            <div className="flex items-start gap-3">
              <DollarSign className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-900">Estimated Repair Cost</p>
                <p className="text-2xl font-bold text-amber-700 mt-2">
                  ${report.estimatedCost.toFixed(2)}
                </p>
                <p className="text-sm text-amber-700 mt-2">
                  The car owner is reviewing this cost. You will be notified of their decision.
                </p>
              </div>
            </div>
          </Card>
        )}

        {report.status === "APPROVED" && (
          <Card className="p-6 bg-red-50 border-red-200">
            <div className="flex items-start gap-3">
              <DollarSign className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-900">Approved Charge Amount</p>
                <p className="text-2xl font-bold text-red-700 mt-2">
                  ${report.approvedAmount?.toFixed(2) || report.estimatedCost.toFixed(2)}
                </p>
                <p className="text-sm text-red-700 mt-2">
                  This amount will be charged to your payment method
                </p>
              </div>
            </div>
          </Card>
        )}

        {report.status === "REJECTED" && (
          <Card className="p-6 bg-green-50 border-green-200">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-green-900">Claim Rejected</p>
                <p className="text-sm text-green-700 mt-2">
                  The car owner has rejected this damage claim. No charge will be applied.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Owner Notes */}
        {report.ownerNotes && (
          <Card className="p-6 bg-blue-50 border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">Owner's Notes</h3>
            <p className="text-blue-800">{report.ownerNotes}</p>
          </Card>
        )}

        {/* Rejection Reason */}
        {report.status === "REJECTED" && report.rejectionReason && (
          <Card className="p-6 bg-blue-50 border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">Rejection Reason</h3>
            <p className="text-blue-800">{report.rejectionReason}</p>
          </Card>
        )}

        {/* Photos */}
        <div className="space-y-6">
          {beforePhotos.length > 0 && (
            <Card className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Before Photos</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {beforePhotos.map((image) => (
                  <div
                    key={image.id}
                    className="relative w-full aspect-square rounded-lg overflow-hidden bg-gray-200"
                  >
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

          {afterPhotos.length > 0 && (
            <Card className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">After Photos</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {afterPhotos.map((image) => (
                  <div
                    key={image.id}
                    className="relative w-full aspect-square rounded-lg overflow-hidden bg-gray-200"
                  >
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
