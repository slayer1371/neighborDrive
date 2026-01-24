import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
 
export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if(!session?.user) {
        return new NextResponse("Unauthorized", { status: 401 });
    }
    try {
        const body = await req.json();
        const {make, model, year, licensePlate, vin, color, fuelType, transmission, mileage, pricePerDay, capacity, features, description, imageUrls} = body;
        
        if(!make || !model || !year || !licensePlate || !vin || !color || !fuelType || !transmission || mileage === undefined || !pricePerDay || !capacity) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Type validation
        if(isNaN(parseInt(year)) || isNaN(parseInt(mileage)) || isNaN(parseInt(capacity)) || isNaN(parseFloat(pricePerDay))) {
            return NextResponse.json({ error: "Invalid data types" }, { status: 400 });
        }

        const carlisting = await prisma.carListing.create({
            data: {
                ownerId: session.user.id,
                make,
                model,
                year : parseInt(year),
                licensePlate,
                vin,
                color,
                fuelType,
                transmission,
                mileage: parseInt(mileage),
                pricePerDay : parseFloat(pricePerDay),
                capacity : parseInt(capacity),
                features : Array.isArray(features) ? features : [],
                description,
                ...(imageUrls && imageUrls.length > 0 && {
                    images : {
                        createMany: {
                            data : imageUrls.map((url : string) => ({imageUrl : url}))
                        }
                    }
                })
            },
            include: { images: true }
        })
        return NextResponse.json(carlisting, { status: 201 });
    } catch (error : any) {
        console.error("ADD_CAR_ERROR", error);

        if(error.code === 'P2002') {
            return NextResponse.json({ 
                error: `${error.meta?.target?.[0] || 'Field'} already exists` 
            }, { status: 400 });
        }

        return NextResponse.json({error : "Internal Server Error "}, { status: 500 });
    }
}