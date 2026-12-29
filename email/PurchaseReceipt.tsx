import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Tailwind,
} from "@react-email/components";

import { OrderInformation } from "./components/OrderInformation";

type PurchaseReceiptEmailProps = {
  product: {
    name: string;
    imagePath: string;
    description: string;
  };

  order: {
    id: string;
    createdAt: Date;
    pricePaidInCents: number;
  };

  downloadVerificationId: string;
};

export default function PurchaseReceiptEmail({
  product,
  order,
  downloadVerificationId,
}: PurchaseReceiptEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Download {product.name} and view your receipt</Preview>

      <Tailwind>
        <Body className="bg-white font-sans">
          <Container className="mx-auto max-w-xl p-4">
            <Heading className="text-2xl font-bold">Purchase Receipt</Heading>

            <OrderInformation
              order={{
                ...order,
                createdAt: new Date(order.createdAt),
              }}
              product={product}
              downloadVerificationId={downloadVerificationId}
            />
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

PurchaseReceiptEmail.PreviewProps = {
  product: {
    name: "Product name",
    description: "Some description",
    imagePath:
      "public/products/3fb536c9-4afb-489b-a665-1892da90a506-ariana.png",
  },

  order: {
    id: "order-001",
    createdAt: new Date(),
    pricePaidInCents: 10000,
  },

  downloadVerificationId: "download-001",
} satisfies PurchaseReceiptEmailProps;
