import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {

    try{
        const session = await getServerSession(authOptions);

        if(!session?.user?.id){
            return new Response(
                JSON.stringify({error: "Unauthorized"}),
                {status: 401}
            );
        }

        const {carId, startDate, endDate, totalPrice} = await req.json();

        if(!carId || !startDate || !endDate){
            return new Response(
                JSON.stringify({error: "Missing required fields"}),
                {status: 400}
            );
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

    const conflictingRental = await prisma.rental.findFirst({
      where: {
        carListingId: carId,
        OR: [
          {
            startDate: { lt: end },
            endDate: { gt: start },
          },
        ],
        status: { in: ["PENDING", "ACTIVE"] },
      },
    });

    if(conflictingRental){
        return NextResponse.json(
            {error: "Car is not available for the selected dates"},
            {status: 400}
        );
    }

    const rental = await prisma.rental.create({
        data: {
            carListingId: carId,
            renterId: session.user.id,
            startDate: start,
            endDate: end,
            totalPrice,
            status: "PENDING",
        },
        include: {
            carListing: {
                select: {
                    make : true, 
                    model : true,
                    year : true
                }
            }
        }
    });

    await prisma.payment.create({
        data: {
            rentalId: rental.id,
            amount: rental.totalPrice,
            status: "PENDING",
            paymentMethod:"pending"
        }
    });

    return NextResponse.json(rental, {status: 201});
    }catch(error:any){
        console.error("CREATE_RENTAL_ERROR", error);
        return NextResponse.json(
            {error: "Internal Server Error"},
            {status: 500}
        );
    }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const rentals = await prisma.rental.findMany({
      where: {
        renterId: session.user.id,
      },
      include: {
        carListing: {
          select: {
            id: true,
            make: true,
            model: true,
            year: true,
            images: { take: 1 },
            owner: {
              select: {
                name: true,
                phone: true,
              },
            },
          },
        },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(rentals);
  } catch (error: any) {
    console.error("GET_RENTALS_ERROR", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}