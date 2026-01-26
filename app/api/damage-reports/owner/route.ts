import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status"); // REPORTED, APPROVED, REJECTED, all

    // Get all cars owned by this user
    const ownedCars = await prisma.carListing.findMany({
      where: { ownerId: session.user.id },
      select: { id: true },
    });

    const carIds = ownedCars.map((car) => car.id);

    if (carIds.length === 0) {
      return NextResponse.json(
        { error: "You don't own any cars" },
        { status: 400 }
      );
    }

    // Build where clause
    const whereClause: any = {
      carListingId: { in: carIds },
    };

    if (status && ["REPORTED", "APPROVED", "REJECTED"].includes(status)) {
      whereClause.status = status;
    }

    // Fetch damage reports for owner's cars
    const damageReports = await prisma.damageReport.findMany({
      where: whereClause,
      include: {
        rental: {
          include: {
            renter: {
              select: { id: true, name: true, email: true, image: true },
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
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      total: damageReports.length,
      reports: damageReports,
    });
  } catch (error) {
    console.error("Error fetching owner damage reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch damage reports" },
      { status: 500 }
    );
  }
}