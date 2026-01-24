import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Stripe from "stripe";


export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        
        const secretKey = process.env.STRIPE_SECRET_KEY || "NOT SET";
        console.log("Using Stripe secret key:", secretKey.slice(0, 10) + "...");
        
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        
    const { rentalId } = await req.json();
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

    // Get rental details
    const rental = await prisma.rental.findUnique({
      where: { id: rentalId },
      include: {
        carListing: {
          select: {
            make: true,
            model: true,
            year: true,
            images: { take: 1 },
          },
        },
        payment: true,
      },
    });

    if (!rental) {
      return NextResponse.json({ error: "Rental not found" }, { status: 404 });
    }

    if (rental.renterId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Create Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${rental.carListing.year} ${rental.carListing.make} ${rental.carListing.model}`,
              images: rental.carListing.images[0]?.imageUrl 
                ? [rental.carListing.images[0].imageUrl] 
                : [],
            },
            unit_amount: Math.round(rental.totalPrice * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.NEXTAUTH_URL}/booking/${rentalId}?payment=success`,
      cancel_url: `${process.env.NEXTAUTH_URL}/cars/${rental.carListingId}?payment=cancelled`,
      metadata: {
        rentalId,
        userId: session.user.id,
      },
    });

    console.log("✅ Checkout session created successfully");
    console.log("Session ID:", checkoutSession.id);
    console.log("Session URL:", checkoutSession.url);
    console.log("Session payment status:", checkoutSession.payment_status);
    console.log("Session mode:", checkoutSession.mode);

    return NextResponse.json({ 
      sessionId: checkoutSession.id,
      url: checkoutSession.url 
    });
  } catch (error: any) {
    console.error("CHECKOUT_ERROR", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}