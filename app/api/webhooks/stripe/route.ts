import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const body = await req.arrayBuffer();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.error("Missing STRIPE_WEBHOOK_SECRET environment variable");
    return NextResponse.json(
      { error: "Webhook configuration error" },
      { status: 500 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      Buffer.from(body),
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err: any) {
    console.error("Stripe webhook signature verification failed:", err.message);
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

  // Handle payment intent succeeded
  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
    const rentalId = paymentIntent.metadata?.rentalId;

    if (rentalId) {
      // Update payment status
      await prisma.payment.update({
        where: { rentalId },
        data: {
          status: "COMPLETED",
          transactionId: paymentIntent.id,
          paymentMethod: paymentIntent.payment_method?.toString() || "card",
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

  return NextResponse.json({ received: true });
}