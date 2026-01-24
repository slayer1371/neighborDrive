import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
    req: Request, { params }: { params: Promise<{ id: string }> }) 
    {
    try {
        const {id} = await params;

        const car = await prisma.carListing.findUnique({
            where: { id },
            include: {
                images: true,
                owner: {
                    select: {
                        id: true,
                        name: true,
                        image: true,
                        bio: true,
                    }
                },
                reviews: {
                    include: {
                        author: {
                            select: {
                                name: true,
                            }
                        }
                    },
                    orderBy: { createdAt: "desc" }
                }
            }
        });

        if (!car) {
            return NextResponse.json(
                { error: "Car not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(car, { status: 200 });
    } catch (error: any) {
        console.error("GET_CAR_DETAIL_ERROR", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
