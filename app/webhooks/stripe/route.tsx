import db from "@/app/db/db";
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { Resend } from "resend";
import PurchaseReceiptEmail from "@/email/PurchaseReceipt";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
const resend = new Resend(process.env.RESEND_API_KEY as string);

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      return new NextResponse("Missing Stripe signature", {
        status: 400,
      });
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      throw new Error("Missing Stripe webhook secret");
    }

    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      webhookSecret,
    );

    if (event.type !== "payment_intent.succeeded") {
      return new NextResponse("Event ignored", { status: 200 });
    }

    const paymentIntent = event.data.object;
    const productId = paymentIntent.metadata.productId;
    if (!productId) {
      return new NextResponse("Product ID missing", {
        status: 400,
      });
    }

    const fullPaymentIntent = await stripe.paymentIntents.retrieve(
      paymentIntent.id,
      {
        expand: ["payment_method"],
      },
    );

    const paymentMethod = fullPaymentIntent.payment_method;
    const email =
      fullPaymentIntent.receipt_email ??
      (typeof paymentMethod === "object" && paymentMethod !== null
        ? paymentMethod.billing_details.email
        : null);

    if (!email) {
      return new NextResponse("Customer email missing", {
        status: 400,
      });
    }

    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return new NextResponse("Product not found", {
        status: 404,
      });
    }

    const existingOrder = await db.order.findUnique({
      where: {
        stripePaymentIntentId: paymentIntent.id,
      },
    });

    if (existingOrder) {
      return new NextResponse("Order already exists", {
        status: 200,
      });
    }

    const { order, downloadVerification } = await db.$transaction(
      async (tx) => {
        const user = await tx.user.upsert({
          where: { email },
          update: {},
          create: { email },
        });

        const order = await tx.order.create({
          data: {
            userId: user.id,
            productId: product.id,
            pricePaidInCents: paymentIntent.amount_received,
            stripePaymentIntentId: paymentIntent.id,
          },
        });

        const downloadVerification = await tx.downloadVerification.create({
          data: {
            productId: product.id,
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
          },
        });

        return { order, downloadVerification };
      },
    );

    await resend.emails.send({
      from: `Support <${process.env.SENDER_EMAIL}>`,
      to: email,
      subject: "Order Confirmation",
      react: (
        <PurchaseReceiptEmail
          order={order}
          product={product}
          downloadVerificationId={downloadVerification.id}
        />
      ),
    });

    return NextResponse.json({
      success: true,
      message: "Customer and Order saved successfully",
    });
  } catch (error) {
    console.error("Stripe Webhook Error:", error);

    return new NextResponse("Webhook Error", {
      status: 500,
    });
  }
}
