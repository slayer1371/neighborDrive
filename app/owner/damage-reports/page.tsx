"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft, Clock, CheckCircle2, XCircle } from "lucide-react";

interface DamageReport {
  id: string;
  rentalId: string;
  status: "REPORTED" | "APPROVED" | "REJECTED";
  estimatedCost: number;
  description: string;
  severity: string;
  createdAt: string;
  rental: {
    renter: {
      id: string;
      name: string;
      email: string;
      image: string;
    };
    startDate: string;
    endDate: string;
  };
  car: {
    id: string;
    make: string;
    model: string;
    year: number;
  };
  reportedByUser: {
    id: string;
    name: string;
    email: string;
  };
}

export default function OwnerDamageReportsPage() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();

  const [reports, setReports] = useState<DamageReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "REPORTED" | "APPROVED" | "REJECTED">("REPORTED");

  useEffect(() => {
    if (sessionStatus !== "authenticated") return;

    const fetchReports = async () => {
      try {
        setLoading(true);
        const url = filter === "all" 
          ? "/api/damage-reports/owner"
          : `/api/damage-reports/owner?status=${filter}`;

        const response = await fetch(url);

        if (!response.ok) {
          if (response.status === 400) {
            throw new Error("You don't own any cars");
          }
          throw new Error("Failed to fetch damage reports");
        }

        const data = await response.json();
        setReports(data.reports || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error("Error fetching reports:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [sessionStatus, filter]);

  if (sessionStatus === "loading" || loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (sessionStatus !== "authenticated") {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center">
        <Card className="p-8 bg-red-50 border-red-200">
          <p className="text-red-900 font-semibold">Please sign in to view damage reports</p>
          <Button
            onClick={() => router.push("/login")}
            className="mt-4 bg-red-600 hover:bg-red-700"
          >
            Sign In
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-8 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <button
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" /> Back
          </button>

          <div>
            <h1 className="text-4xl font-bold text-gray-900">Damage Reports</h1>
            <p className="text-gray-600 mt-2">
              Review and manage damage reports for your rental cars
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 border-b border-gray-200">
          {["REPORTED", "APPROVED", "REJECTED", "all"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab as any)}
              className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                filter === tab
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab === "all" ? "All Reports" : tab}
              {tab !== "all" && reports.filter((r) => r.status === tab).length > 0 && (
                <span className="ml-2 px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">
                  {reports.filter((r) => r.status === tab).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Error State */}
        {error && (
          <Card className="p-6 bg-red-50 border-red-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-red-900 font-semibold">Error</p>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          </Card>
        )}

        {/* Empty State */}
        {reports.length === 0 && !error && (
          <Card className="p-12 text-center bg-blue-50 border-blue-200">
            <CheckCircle2 className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <p className="text-blue-900 font-semibold text-lg">No damage reports</p>
            <p className="text-blue-700 text-sm mt-2">
              {filter === "REPORTED"
                ? "All your cars are damage-free!"
                : `No ${filter.toLowerCase()} reports yet`}
            </p>
          </Card>
        )}

        {/* Reports List */}
        <div className="space-y-4">
          {reports.map((report) => (
            <Card
              key={report.id}
              className="p-6 hover:shadow-lg transition-shadow cursor-pointer border-l-4"
              onClick={() => router.push(`/damage-reports/${report.id}/owner-review`)}
              style={{
                borderLeftColor:
                  report.status === "REPORTED"
                    ? "#f59e0b"
                    : report.status === "APPROVED"
                    ? "#ef4444"
                    : "#10b981",
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Side - Report Info */}
                <div>
                  <div className="flex items-start gap-3 mb-4">
                    {report.status === "REPORTED" && (
                      <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    {report.status === "APPROVED" && (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                    {report.status === "REJECTED" && (
                      <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-semibold text-gray-900">
                        {report.car.year} {report.car.make} {report.car.model}
                      </p>
                      <p className="text-sm text-gray-600">
                        Reported by: {report.reportedByUser.name}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">Renter:</span> {report.rental.renter.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">Rental Period:</span>{" "}
                      {new Date(report.rental.startDate).toLocaleDateString()} -{" "}
                      {new Date(report.rental.endDate).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">Submitted:</span>{" "}
                      {new Date(report.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Right Side - Status & Cost */}
                <div className="flex flex-col justify-between">
                  <div>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                        report.status === "REPORTED"
                          ? "bg-amber-100 text-amber-800"
                          : report.status === "APPROVED"
                          ? "bg-red-100 text-red-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {report.status === "REPORTED"
                        ? "Pending Review"
                        : report.status === "APPROVED"
                        ? "Approved"
                        : "Rejected"}
                    </span>

                    <div className="mt-4">
                      <p className="text-sm text-gray-600">Severity</p>
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-semibold mt-1 ${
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
                  </div>

                  <div>
                    <p className="text-sm text-gray-600">Estimated Cost</p>
                    <p className="text-2xl font-bold text-orange-600">
                      ${report.estimatedCost.toFixed(2)}
                    </p>
                    {report.status === "REPORTED" && (
                      <Button
                        className="mt-4 w-full bg-orange-500 hover:bg-orange-600 text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/damage-reports/${report.id}/owner-review`);
                        }}
                      >
                        Review Now
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}