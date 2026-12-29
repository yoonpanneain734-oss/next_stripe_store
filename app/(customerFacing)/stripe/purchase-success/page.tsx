import { Button } from "@/components/ui/button";
import db from "@/app/db/db";
import { formatCurrency } from "@/lib/formatters";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import Stripe from "stripe";

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("Missing STRIPE_SECRET_KEY environment variable");
  }
  return new Stripe(key);
}

export default function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ payment_intent?: string }>;
}) {
  return (
    <Suspense
      fallback={<div className="mx-auto w-full max-w-5xl p-8">Loading...</div>}
    >
      <SuccessContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ payment_intent?: string }>;
}) {
  await connection();

  const { payment_intent } = await searchParams;
  if (!payment_intent) return notFound();

  const stripe = getStripe();
  const paymentIntent = await stripe.paymentIntents.retrieve(payment_intent);

  if (paymentIntent.metadata.productId == null) return notFound();

  const product = await db.product.findUnique({
    where: { id: paymentIntent.metadata.productId },
  });

  if (product == null) return notFound();

  const isSuccess = paymentIntent.status === "succeeded";
  const downloadVerificationId = isSuccess
    ? await createDownloadVerification(product.id)
    : null;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <h1 className="text-4xl font-bold">
        {isSuccess ? "Success!" : "Error!"}
      </h1>

      <div className="flex items-center gap-4">
        <div className="relative aspect-video w-1/3 flex-shrink-0">
          <Image
            src={product.imagePath}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            alt={product.name}
            className="object-cover"
          />
        </div>

        <div>
          <div className="text-lg">
            {formatCurrency(product.priceInCents / 100)}
          </div>

          <h2 className="text-2xl font-bold">{product.name}</h2>

          <div className="line-clamp-3 text-muted-foreground">
            {product.description}
          </div>

          <Button className="mt-4" size="lg" asChild>
            {isSuccess && downloadVerificationId ? (
              <a href={`/products/download/${downloadVerificationId}`}>
                Download
              </a>
            ) : (
              <Link href={`/products/${product.id}/purchase`}>Try Again</Link>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

async function createDownloadVerification(productId: string) {
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24);
  return (
    await db.downloadVerification.create({
      data: {
        productId,
        expiresAt,
      },
    })
  ).id;
}
