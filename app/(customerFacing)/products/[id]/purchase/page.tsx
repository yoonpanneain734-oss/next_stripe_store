import db from "@/app/db/db";
import Stripe from "stripe";
import { Suspense } from "react";
import { CheckoutForm } from "../_components/CheckoutForm";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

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

async function PurchaseContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Check all products in database
  const products = await db.product.findMany();

  console.log("Requested Product ID:", id);
  console.log("All Products:", products);

  // Find product by ID
  const product = products.find((p) => p.id === id);

  if (product == null) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold text-red-600">Product not found!</h1>
        <p className="mt-2">Product ID: {id}</p>
      </div>
    );
  }

  // Create Stripe Payment Intent
  const paymentIntent = await stripe.paymentIntents.create({
    amount: product.priceInCents,
    currency: "usd",
    metadata: { productId: product.id },
  });

  if (paymentIntent.client_secret == null) {
    throw Error("Stripe failed to create payment intent");
  }

  return (
    <CheckoutForm
      product={product}
      clientSecret={paymentIntent.client_secret}
    />
  );
}
