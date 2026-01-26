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
  XCircle,
  Loader2,
} from "lucide-react";

interface DamageReport {
  id: string;
  rentalId: string;
  status: "REPORTED" | "APPROVED" | "REJECTED";
  severity: string;
  location: string;
  description: string;
  estimatedCost: number;
  aiConfidence: number;
  aiResult: string;
  images: Array<{ id: string; imageUrl: string; altText: string; aiLabels: string[] }>;
  rental: {
    renter: { id: string; name: string; email: string };
    startDate: string;
    endDate: string;
  };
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

export default function OwnerReviewPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const reportId = params.id as string;

  const [report, setReport] = useState<DamageReport | null>(null);
  const [analysis, setAnalysis] = useState<DamageAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [approvedAmount, setApprovedAmount] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [ownerNotes, setOwnerNotes] = useState("");
  const [reviewAction, setReviewAction] = useState<"approve" | "reject" | null>(null);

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

        // Pre-fill approved amount with estimated cost
        setApprovedAmount(data.estimatedCost.toString());
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [reportId]);

  const handleReview = async (action: "approve" | "reject") => {
    try {
      setSubmitting(true);
      setError(null);

      if (action === "approve" && !approvedAmount) {
        setError("Please enter an approved amount");
        return;
      }

      if (action === "reject" && !rejectionReason) {
        setError("Please provide a rejection reason");
        return;
      }

      const response = await fetch(`/api/damage-reports/${reportId}/review`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...(action === "approve" && { approvedAmount: parseFloat(approvedAmount) }),
          ...(action === "reject" && { reason: rejectionReason }),
          ownerNotes,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to review damage report");
      }

      router.push("/owner/damage-reports?status=REPORTED");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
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

  if (report.status !== "REPORTED") {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => router.back()}
            className="mb-6 text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" /> Back
          </button>

          <Card className="p-8 bg-blue-50 border-blue-200">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-blue-900 font-semibold">Already Reviewed</p>
                <p className="text-blue-700 text-sm mt-1">
                  This report has already been {report.status.toLowerCase()}.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const beforePhotos = report.images.filter((img) => img.aiLabels.includes("before"));
  const afterPhotos = report.images.filter((img) => img.aiLabels.includes("after"));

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
            <h1 className="text-4xl font-bold text-gray-900">Review Damage Report</h1>
            <p className="text-gray-600 mt-2">
              {report.car.year} {report.car.make} {report.car.model}
            </p>
          </div>
        </div>

        {/* Renter Info */}
        <Card className="p-6 bg-blue-50 border-blue-200">
          <h3 className="font-semibold text-gray-900 mb-4">Rental Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600">Renter</p>
              <p className="font-semibold text-gray-900">{report.rental.renter.name}</p>
              <p className="text-xs text-gray-600">{report.rental.renter.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Rental Period</p>
              <p className="font-semibold text-gray-900">
                {new Date(report.rental.startDate).toLocaleDateString()} -{" "}
                {new Date(report.rental.endDate).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Reported By</p>
              <p className="font-semibold text-gray-900">{report.reportedByUser.name}</p>
              <p className="text-xs text-gray-600">
                {new Date(report.createdAt).toLocaleDateString()}
              </p>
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

        {/* Review Form */}
        <Card className="p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Your Decision</h3>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-6">
            {/* Notes */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Additional Notes (Optional)
              </label>
              <textarea
                value={ownerNotes}
                onChange={(e) => setOwnerNotes(e.target.value)}
                placeholder="Add any comments about this damage report..."
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                rows={3}
                disabled={submitting}
              />
            </div>

            {/* Approve Option */}
            {!reviewAction || reviewAction === "approve" ? (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start gap-3 mb-4">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-green-900">Approve Claim</h4>
                    <p className="text-sm text-green-700 mt-1">
                      Approve this damage claim and set the amount to charge the renter
                    </p>
                  </div>
                </div>

                {reviewAction === "approve" && (
                  <div className="space-y-4 mt-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Approved Amount ($)
                      </label>
                      <input
                        type="number"
                        value={approvedAmount}
                        onChange={(e) => setApprovedAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        min="0"
                        step="0.01"
                        disabled={submitting}
                      />
                    </div>

                    <div className="flex gap-3">
                      <Button
                        onClick={() => handleReview("approve")}
                        disabled={submitting || !approvedAmount}
                        className="bg-green-600 hover:bg-green-700 text-white flex-1"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Approving...
                          </>
                        ) : (
                          "Confirm Approval"
                        )}
                      </Button>
                      <Button
                        onClick={() => setReviewAction(null)}
                        variant="outline"
                        disabled={submitting}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {reviewAction !== "approve" && (
                  <Button
                    onClick={() => setReviewAction("approve")}
                    disabled={submitting}
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                  >
                    Approve This Claim
                  </Button>
                )}
              </div>
            ) : null}

            {/* Reject Option */}
            {!reviewAction || reviewAction === "reject" ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start gap-3 mb-4">
                  <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-900">Reject Claim</h4>
                    <p className="text-sm text-red-700 mt-1">
                      Reject this damage claim and explain why
                    </p>
                  </div>
                </div>

                {reviewAction === "reject" && (
                  <div className="space-y-4 mt-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Rejection Reason *
                      </label>
                      <textarea
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Explain why you're rejecting this damage claim..."
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                        rows={3}
                        disabled={submitting}
                      />
                    </div>

                    <div className="flex gap-3">
                      <Button
                        onClick={() => handleReview("reject")}
                        disabled={submitting || !rejectionReason}
                        className="bg-red-600 hover:bg-red-700 text-white flex-1"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Rejecting...
                          </>
                        ) : (
                          "Confirm Rejection"
                        )}
                      </Button>
                      <Button
                        onClick={() => setReviewAction(null)}
                        variant="outline"
                        disabled={submitting}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {reviewAction !== "reject" && (
                  <Button
                    onClick={() => setReviewAction("reject")}
                    disabled={submitting}
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                  >
                    Reject This Claim
                  </Button>
                )}
              </div>
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
}