import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: `Webhook Error: ${err.message}` },
      { status: 400 }
    );
  }

  // Handle payment success
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const rentalId = session.metadata?.rentalId;

    if (rentalId) {
      // Update payment status
      await prisma.payment.update({
        where: { rentalId },
        data: {
          status: "COMPLETED",
          transactionId: session.payment_intent as string,
          paymentMethod: session.payment_method_types[0],
        },
      });

      // Update rental status to ACTIVE
      await prisma.rental.update({
        where: { id: rentalId },
        data: { status: "ACTIVE" },
      });

      console.log(`✓ Payment confirmed for rental ${rentalId}`);
    }
  }

  // Handle payment failure
  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const rentalId = session.metadata?.rentalId;

    if (rentalId) {
      await prisma.payment.update({
        where: { rentalId },
        data: { status: "FAILED" },
      });
    }
  }

  return NextResponse.json({ received: true });
}