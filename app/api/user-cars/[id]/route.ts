import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const car = await prisma.carListing.findUnique({
            where: { id },
            include: { images: true }
        });

        if (!car) {
            return NextResponse.json({ error: "Car not found" }, { status: 404 });
        }

        // Check if user is owner
        if (car.ownerId !== session.user.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        return NextResponse.json(car, { status: 200 });
    } catch (error) {
        console.error("GET_CAR_ERROR", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { make, model, year, licensePlate, vin, color, fuelType, transmission, mileage, pricePerDay, capacity, features, description, imageUrls } = body;

        // Verify ownership
        const car = await prisma.carListing.findUnique({
            where: { id }
        });

        if (!car) {
            return NextResponse.json({ error: "Car not found" }, { status: 404 });
        }

        if (car.ownerId !== session.user.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        // Validation
        if (!make || !model || !year || !licensePlate || !vin || !color || !fuelType || !transmission || mileage === undefined || !pricePerDay || !capacity) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Type validation
        if (isNaN(parseInt(year)) || isNaN(parseInt(mileage)) || isNaN(parseInt(capacity)) || isNaN(parseFloat(pricePerDay))) {
            return NextResponse.json({ error: "Invalid data types" }, { status: 400 });
        }

        // Parse features and imageUrls
        const featuresArray = Array.isArray(features) ? features : (typeof features === 'string' ? features.split(',').map(f => f.trim()) : []);
        const imageUrlsArray = Array.isArray(imageUrls) ? imageUrls : (typeof imageUrls === 'string' ? imageUrls.split(',').map(url => url.trim()) : []);

        // Update car
        const updatedCar = await prisma.carListing.update({
            where: { id },
            data: {
                make,
                model,
                year: parseInt(year),
                licensePlate,
                vin,
                color,
                fuelType,
                transmission,
                mileage: parseInt(mileage),
                pricePerDay: parseFloat(pricePerDay),
                capacity: parseInt(capacity),
                features: featuresArray,
                description
            }
        });

        // Update images if provided
        if (imageUrlsArray.length > 0) {
            // Delete old images
            await prisma.carImage.deleteMany({
                where: { carListingId: id }
            });

            // Create new images
            await prisma.carImage.createMany({
                data: imageUrlsArray.map(url => ({
                    carListingId: id,
                    imageUrl: url
                }))
            });
        }

        const result = await prisma.carListing.findUnique({
            where: { id },
            include: { images: true }
        });

        return NextResponse.json(result, { status: 200 });
    } catch (error: any) {
        console.error("UPDATE_CAR_ERROR", error);

        if (error.code === 'P2002') {
            return NextResponse.json({
                error: `${error.meta?.target?.[0] || 'Field'} already exists`
            }, { status: 400 });
        }

        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Verify ownership
        const car = await prisma.carListing.findUnique({
            where: { id }
        });

        if (!car) {
            return NextResponse.json({ error: "Car not found" }, { status: 404 });
        }

        if (car.ownerId !== session.user.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        // Delete car (images will be deleted by cascade)
        await prisma.carListing.delete({
            where: { id }
        });

        return NextResponse.json({ message: "Car deleted successfully" }, { status: 200 });
    } catch (error) {
        console.error("DELETE_CAR_ERROR", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
