import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id: reportId } = await params;

    if (!reportId) {
      console.error("Missing reportId in params");
      return NextResponse.json({ error: "Report ID required" }, { status: 400 });
    }

    console.log("Fetching damage report with ID:", reportId);

    // Fetch damage report
    const damageReport = await prisma.damageReport.findUnique({
      where: { id: reportId },
      include: {
        rental: {
          include: {
            renter: {
              select: { id: true, name: true, email: true, image: true },
            },
            carListing: {
              select: { id: true, ownerId: true },
            },
          },
        },
        reportedByUser: {
          select: { id: true, name: true, email: true, image: true },
        },
        car: {
          select: { id: true, make: true, model: true, year: true },
        },
        images: true,
      },
    });

    if (!damageReport) {
      console.error("Damage report not found for ID:", reportId);
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    // Verify access (renter or owner)
    const isRenter = damageReport.rental.renterId === session.user.id;
    const isOwner = damageReport.rental.carListing.ownerId === session.user.id;

    if (!isRenter && !isOwner) {
      return NextResponse.json(
        { error: "You don't have access to this report" },
        { status: 403 }
      );
    }

    return NextResponse.json(damageReport);
  } catch (error) {
    console.error("Error fetching damage report:", error);
    return NextResponse.json(
      { error: "Failed to fetch damage report" },
      { status: 500 }
    );
  }
}