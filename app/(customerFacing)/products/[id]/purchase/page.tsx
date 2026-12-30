import db from "@/app/db/db";
import Stripe from "stripe";
import { Suspense } from "react";
import { connection } from "next/server";
import { CheckoutForm } from "../_components/CheckoutForm";

// Stripe initialization
const stripeKey = process.env.STRIPE_SECRET_KEY;

if (!stripeKey) {
  throw new Error("STRIPE_SECRET_KEY is missing");
}

const stripe = new Stripe(stripeKey);

// Purchase Page
export default function PurchasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8">Loading checkout...</div>}>
      <PurchaseContent params={params} />
    </Suspense>
  );
}

// Purchase Content
async function PurchaseContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Wait for request time rendering
  await connection();

  const { id } = await params;

  // Find product from database
  const product = await db.product.findUnique({
    where: {
      id: id,
    },
  });

  console.log("Requested Product ID:", id);
  console.log("Product:", product);

  // Check product
  if (product == null) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold text-red-600">Product not found!</h1>
        <p className="mt-2">Product ID: {id}</p>
      </div>
    );
  }

  // Check product price
  console.log("Product Price:", product.priceInCents);

  // Create Stripe Payment Intent
  let paymentIntent;

  try {
    paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(product.priceInCents),
      currency: "usd",
      metadata: {
        productId: product.id,
      },
    });
  } catch (error) {
    if (error instanceof Stripe.errors.StripeError) {
      console.error("Stripe Error Type:", error.type);
      console.error("Stripe Error Code:", error.code);
      console.error("Stripe Error Message:", error.message);
    } else {
      console.error("Other Error:", error);
    }

    throw error;
  }

  // Check client secret
  if (paymentIntent.client_secret == null) {
    throw new Error("Stripe failed to create payment intent");
  }

  // Display Checkout Form
  return (
    <CheckoutForm
      product={product}
      clientSecret={paymentIntent.client_secret}
    />
  );
}
