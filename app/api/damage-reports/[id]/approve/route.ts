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
    const { approvedAmount, notes } = body;

    if (typeof approvedAmount !== "number" || approvedAmount < 0) {
      return NextResponse.json(
        { error: "approvedAmount must be a positive number" },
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
        { error: "Only the car owner can approve damage reports" },
        { status: 403 }
      );
    }

    // Verify report status
    if (damageReport.status !== "REPORTED") {
      return NextResponse.json(
        { error: "Can only approve damage reports with REPORTED status" },
        { status: 400 }
      );
    }

    // Update damage report
    const updatedReport = await prisma.damageReport.update({
      where: { id: reportId },
      data: {
        status: "APPROVED",
        estimatedCost: approvedAmount,
        notes: notes || damageReport.notes,
      },
    });

    // Update rental damage status
    await prisma.rental.update({
      where: { id: damageReport.rentalId },
      data: { damageStatus: "RESOLVED" },
    });

    return NextResponse.json({
      id: updatedReport.id,
      status: updatedReport.status,
      estimatedCost: updatedReport.estimatedCost,
      notes: updatedReport.notes,
      updatedAt: updatedReport.updatedAt,
    });
  } catch (error) {
    console.error("Error approving damage report:", error);
    return NextResponse.json(
      { error: "Failed to approve damage report" },
      { status: 500 }
    );
  }
}

