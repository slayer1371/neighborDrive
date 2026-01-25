import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { analyzeDamagePhotos } from "@/lib/gemini-damage-analyzer";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const rentalId = searchParams.get("rentalId");

    if (!rentalId) {
      return NextResponse.json(
        { error: "rentalId query parameter required" },
        { status: 400 }
      );
    }

    // Fetch rental to verify access
    const rental = await prisma.rental.findUnique({
      where: { id: rentalId },
      include: { carListing: true },
    });

    if (!rental) {
      return NextResponse.json({ error: "Rental not found" }, { status: 404 });
    }

    // Check if user is renter or car owner
    const isRenter = rental.renterId === session.user.id;
    const isOwner = rental.carListing.ownerId === session.user.id;

    if (!isRenter && !isOwner) {
      return NextResponse.json(
        { error: "You don't have access to damage reports for this rental" },
        { status: 403 }
      );
    }

    // Fetch damage report for this rental
    const damageReport = await prisma.damageReport.findFirst({
      where: { rentalId },
      include: {
        reportedByUser: {
          select: { id: true, name: true, email: true, image: true },
        },
        images: true,
      },
    });

    if (!damageReport) {
      return NextResponse.json(
        { error: "No damage report found for this rental" },
        { status: 404 }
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

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { rentalId, beforePhotoUrls, afterPhotoUrls } = body;

    if (!rentalId || !beforePhotoUrls || !afterPhotoUrls) {
      return NextResponse.json(
        { error: "Missing required fields: rentalId, beforePhotoUrls, afterPhotoUrls" },
        { status: 400 }
      );
    }

    if (!Array.isArray(beforePhotoUrls) || !Array.isArray(afterPhotoUrls)) {
      return NextResponse.json(
        { error: "beforePhotoUrls and afterPhotoUrls must be arrays" },
        { status: 400 }
      );
    }

    // Fetch rental and verify ownership
    const rental = await prisma.rental.findUnique({
      where: { id: rentalId },
      include: { carListing: true },
    });

    if (!rental) {
      return NextResponse.json({ error: "Rental not found" }, { status: 404 });
    }

    if (rental.renterId !== session.user.id) {
      return NextResponse.json(
        { error: "You can only report damage for your own rentals" },
        { status: 403 }
      );
    }

    // Check rental status
    if (rental.status !== "ACTIVE" && rental.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Can only report damage for active or completed rentals" },
        { status: 400 }
      );
    }

    // Check if damage report already exists
    const existingReport = await prisma.damageReport.findFirst({
      where: { rentalId },
    });

    if (existingReport) {
      return NextResponse.json(
        { error: "Damage report already exists for this rental" },
        { status: 400 }
      );
    }

    // Analyze damage photos with Gemini
    console.log("Analyzing damage photos with Gemini...");
    const analysis = await analyzeDamagePhotos(beforePhotoUrls, afterPhotoUrls);

    // Create damage report
    const damageReport = await prisma.damageReport.create({
      data: {
        rentalId,
        reportedBy: session.user.id,
        carListingId: rental.carListingId,
        description: analysis.summary,
        severity: analysis.damages.length > 0 
          ? (analysis.damages[0].severity === "SEVERE" ? "SEVERE" : analysis.damages[0].severity === "MODERATE" ? "MODERATE" : "MINOR")
          : "MINOR",
        location: analysis.damages.length > 0 ? analysis.damages[0].location : "Unknown",
        aiDetected: analysis.hasDamage,
        aiConfidence: analysis.damages.length > 0 
          ? analysis.damages[0].confidence / 100 
          : 0,
        aiResult: JSON.stringify(analysis),
        status: "REPORTED",
        estimatedCost: analysis.hasDamage 
          ? calculateEstimatedCost(analysis.damages)
          : 0,
        images: {
          create: [
            ...beforePhotoUrls.map((url, idx) => ({
              imageUrl: url,
              altText: `Before damage inspection - photo ${idx + 1}`,
              aiLabels: ["before"],
            })),
            ...afterPhotoUrls.map((url, idx) => ({
              imageUrl: url,
              altText: `After damage inspection - photo ${idx + 1}`,
              aiLabels: ["after"],
            })),
          ],
        },
      },
      include: {
        images: true,
      },
    });

    // Update rental damage status
    await prisma.rental.update({
      where: { id: rentalId },
      data: { damageStatus: "REPORTED" },
    });

    return NextResponse.json(
      {
        reportId: damageReport.id,
        rentalId: damageReport.rentalId,
        aiAnalysis: analysis,
        status: damageReport.status,
        createdAt: damageReport.createdAt,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating damage report:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create damage report" },
      { status: 500 }
    );
  }
}

// Helper function to estimate repair cost based on damages
function calculateEstimatedCost(damages: Array<{ severity: string }>): number {
  let total = 0;
  damages.forEach((damage) => {
    switch (damage.severity) {
      case "MINOR":
        total += 100;
        break;
      case "MODERATE":
        total += 350;
        break;
      case "SEVERE":
        total += 750;
        break;
    }
  });
  return total;
}