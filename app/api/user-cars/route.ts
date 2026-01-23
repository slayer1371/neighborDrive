import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET(req : Request) {
    try{ 
    const session = await getServerSession(authOptions);

    if(!session?.user?.id) {
        return new Response("Unauthorized", { status: 401 });
    }

    const cars = await prisma.carListing.findMany({
        where : { ownerId : session.user.id },
        include: { images: true },
        orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(cars, { status: 200 });
    }
    catch(error) {
        console.error("GET_USER_CARS_ERROR", error);
        return new Response("Internal Server Error", { status: 500 });
    }
}