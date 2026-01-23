import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if(!session?.user?.email) {
            return new Response("Unauthorized", { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where : { email: session.user.email },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                bio: true,
                licenseNumber: true,
                licenseExpiry: true,
                image: true,
                createdAt: true,
                updatedAt: true
            }
        })
        return NextResponse.json(user, { status: 200});
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
}