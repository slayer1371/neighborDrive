import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id: reportId } = await params;
    const body = await req.json();
    const { action, approvedAmount, reason, ownerNotes } = body;

    // Validate action
    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "action must be 'approve' or 'reject'" },
        { status: 400 }
      );
    }

    // Fetch damage report
    const damageReport = await prisma.damageReport.findUnique({
      where: { id: reportId },
      include: { rental: { include: { carListing: true } } },
    });

    if (!damageReport) {
      return NextResponse.json(
        { error: "Damage report not found" },
        { status: 404 }
      );
    }

    // Verify user is car owner
    if (damageReport.rental.carListing.ownerId !== session.user.id) {
      return NextResponse.json(
        { error: "Only the car owner can review damage reports" },
        { status: 403 }
      );
    }

    // Verify report is in REPORTED status
    if (damageReport.status !== "REPORTED") {
      return NextResponse.json(
        { error: `Cannot review report with status: ${damageReport.status}` },
        { status: 400 }
      );
    }

    let updatedReport;

    if (action === "approve") {
      if (typeof approvedAmount !== "number" || approvedAmount < 0) {
        return NextResponse.json(
          { error: "approvedAmount must be a non-negative number" },
          { status: 400 }
        );
      }

      updatedReport = await prisma.damageReport.update({
        where: { id: reportId },
        data: {
          status: "APPROVED",
          estimatedCost: approvedAmount,
          notes: ownerNotes || null,
        },
        include: {
          rental: true,
          reportedByUser: {
            select: { id: true, name: true, email: true },
          },
        },
      });

      // Update rental damage status
      await prisma.rental.update({
        where: { id: damageReport.rentalId },
        data: { damageStatus: "RESOLVED" },
      });
    } else {
      // reject
      if (!reason || typeof reason !== "string") {
        return NextResponse.json(
          { error: "reason is required for rejection" },
          { status: 400 }
        );
      }

      updatedReport = await prisma.damageReport.update({
        where: { id: reportId },
        data: {
          status: "REJECTED",
          estimatedCost: 0,
          notes: `Rejected: ${reason}. ${ownerNotes || ""}`.trim(),
        },
        include: {
          rental: true,
          reportedByUser: {
            select: { id: true, name: true, email: true },
          },
        },
      });

      // Update rental damage status
      await prisma.rental.update({
        where: { id: damageReport.rentalId },
        data: { damageStatus: "RESOLVED" },
      });
    }

    return NextResponse.json({
      message: `Damage report ${action}ed successfully`,
      report: updatedReport,
    });
  } catch (error) {
    console.error("Error reviewing damage report:", error);
    return NextResponse.json(
      { error: "Failed to review damage report" },
      { status: 500 }
    );
  }
}