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
    const status = searchParams.get("status"); // REPORTED, APPROVED, REJECTED

    // Get all rentals for this user
    const rentals = await prisma.rental.findMany({
      where: { renterId: session.user.id },
      select: { id: true },
    });

    const rentalIds = rentals.map((rental) => rental.id);

    if (rentalIds.length === 0) {
      return NextResponse.json(
        { error: "You haven't rented any cars yet" },
        { status: 400 }
      );
    }

    // Build where clause
    const whereClause: any = {
      rentalId: { in: rentalIds },
    };

    if (status && ["REPORTED", "APPROVED", "REJECTED"].includes(status)) {
      whereClause.status = status;
    }

    // Fetch damage reports for renter's rentals
    const damageReports = await prisma.damageReport.findMany({
      where: whereClause,
      include: {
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
    console.error("Error fetching renter damage reports:", error);
    return NextResponse.json(
      { error: "Failed to fetch damage reports" },
      { status: 500 }
    );
  }
}
