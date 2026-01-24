import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
    try {
        const url = new URL(req.url);
        const searchParams = url.searchParams;
        
        // Get query parameters for filtering
        const make = searchParams.get("make");
        const minPrice = searchParams.get("minPrice");
        const maxPrice = searchParams.get("maxPrice");
        const page = searchParams.get("page") || "1";
        const limit = 12; // Cars per page
        const skip = (parseInt(page) - 1) * limit;

        // Build filter conditions
        const where: any = {
            isAvailable: true,
        };

        if (make) {
            where.make = { contains: make, mode: "insensitive" };
        }

        if (minPrice) {
            where.pricePerDay = { ...where.pricePerDay, gte: parseFloat(minPrice) };
        }

        if (maxPrice) {
            where.pricePerDay = { ...where.pricePerDay, lte: parseFloat(maxPrice) };
        }

        // Get total count for pagination
        const total = await prisma.carListing.count({ where });

        // Fetch cars with pagination
        const carListings = await prisma.carListing.findMany({
            where,
            include: { 
                images: true,
                owner: {
                    select: {
                        id: true,
                        name: true,
                        image: true,
                    }
                },
                reviews: {
                    select: {
                        rating: true,
                    }
                }
            },
            orderBy: { createdAt: "desc" },
            skip,
            take: limit,
        });

        const totalPages = Math.ceil(total / limit);

        return NextResponse.json({
            cars: carListings,
            pagination: {
                page: parseInt(page),
                limit,
                total,
                totalPages,
            }
        }, { status: 200 });
    }
    catch (error: any) {
        console.error("GET_CARS_ERROR", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}