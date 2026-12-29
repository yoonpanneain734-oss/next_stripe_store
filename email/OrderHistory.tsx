import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Tailwind,
} from "@react-email/components";

import { OrderInformation } from "./components/OrderInformation";

type OrderHistoryEmailProps = {
  orders: {
    id: string;
    pricePaidInCents: number;
    createdAt: Date;
    downloadVerificationId: string;
    product: {
      name: string;
      imagePath: string;
      description: string;
    };
  }[];
};

export default function OrderHistoryEmail({ orders }: OrderHistoryEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Order History & Downloads</Preview>

      <Tailwind>
        <Body className="bg-white font-sans">
          <Container className="mx-auto max-w-xl p-4">
            <Heading className="text-2xl font-bold">Order History</Heading>

            {orders.map((order, index) => (
              <div key={order.id}>
                <OrderInformation
                  order={order}
                  product={order.product}
                  downloadVerificationId={order.downloadVerificationId}
                />

                {index < orders.length - 1 && <Hr />}
              </div>
            ))}
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

OrderHistoryEmail.PreviewProps = {
  orders: [
    {
      id: "order-001",
      createdAt: new Date(),
      pricePaidInCents: 10000,
      downloadVerificationId: "download-001",
      product: {
        name: "Product name",
        description: "Some description",
        imagePath:
          "public/products/3fb536c9-4afb-489b-a665-1892da90a506-ariana.png",
      },
    },
    {
      id: "order-002",
      createdAt: new Date(),
      pricePaidInCents: 2000,
      downloadVerificationId: "download-002",
      product: {
        name: "Product name 2",
        description: "Some other description",
        imagePath:
          "/products/db3035a5-e762-41b0-996f-d54ec730bc9c-01-Course-Introduction.jpg",
      },
    },
  ],
} satisfies OrderHistoryEmailProps;
