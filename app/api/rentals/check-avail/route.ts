import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try{
        const {carId, startDate, endDate} = await req.json();

        if(!carId || !startDate || !endDate){
            return new Response(
                JSON.stringify({error: "Missing required fields"}),
                {status: 400}
            );
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if(start >= end){
            return new Response(
                JSON.stringify({error: "Invalid date range"}),
                {status: 400}
            );
        }

        const conflictingRental = await prisma.rental.findFirst({
            where : {
                carListingId: carId,
                OR: [
                    {
                        startDate: {
                            lte: end,
                        },
                        endDate: {
                            gte: start,
                        }
                    }
                ],
                status : { in : ["PENDING", "ACTIVE"] }
            }
        })

        const isAvailable = !conflictingRental;
        const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

        const car = await prisma.carListing.findUnique({
            where: {id: carId},
            select: {pricePerDay: true}
        })

        const totalPrice = car ? car.pricePerDay * days : 0;

        return NextResponse.json({
            isAvailable,
            days,
            totalPrice,
            startDate: start.toISOString(),
            endDate: end.toISOString(),
        })

    }catch(error:any){
        console.error("CHECK_AVAILABILITY_ERROR", error);
        return new Response(
            JSON.stringify({error: "Internal Server Error"}),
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