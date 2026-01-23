import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function PUT(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if(!session?.user?.email) {
            return new Response("Unauthorized", { status: 401 });
        }

        const body = await req.json();
        const {name, phone, bio, licenseNumber, licenseExpiry, image} = body;

        const updatedUser = await prisma.user.update({
            where: { email: session.user.email },
            data : {
                name, 
                phone, 
                bio,
                licenseNumber, 
                licenseExpiry: licenseExpiry ? new Date(licenseExpiry) : null,
                image,
            }
        })

        return NextResponse.json(updatedUser);
    } catch (error) {
        console.error(error);
        return new Response("Unable to update profile", { status: 500 });
    }
}