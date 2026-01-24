import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const {id} = await params;


    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { status } = await req.json();

    // Verify ownership
    const rental = await prisma.rental.findUnique({
      where: { id },
    });

    if (!rental) {
      return NextResponse.json(
        { error: "Rental not found" },
        { status: 404 }
      );
    }

    if (rental.renterId !== session.user.id) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // Only allow certain status transitions
    if (status === "CANCELLED" && rental.status !== "PENDING") {
      return NextResponse.json(
        { error: "Can only cancel pending rentals" },
        { status: 400 }
      );
    }

    const updated = await prisma.rental.update({
      where: { id  },
      data: { status },
      include: {
        carListing: true,
        payment: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("UPDATE_RENTAL_ERROR", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const {id} = await params;
    
    const rental = await prisma.rental.findUnique({
      where: { id },
      include: {
        carListing: {
          include: {
            images: true,
            owner: {
              select: { name: true, phone: true, email: true },
            },
          },
        },
        renter: {
          select: { name: true, email: true, phone: true },
        },
        payment: true,
        damageReports: true,
        review: true,
      },
    });

    if (!rental) {
      return NextResponse.json(
        { error: "Rental not found" },
        { status: 404 }
      );
    }

    // Check access
    if (session?.user?.id !== rental.renterId && session?.user?.id !== rental.carListing.ownerId) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    return NextResponse.json(rental);
  } catch (error: any) {
    console.error("GET_RENTAL_ERROR", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}