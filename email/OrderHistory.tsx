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
import React from "react";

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
        imagePath: "/products/3505bd24-35ab-45f1-92b1-935231c2c85f-cat.png",
      },
    },
    {
      id: "order-002",
      createdAt: new Date(),
      pricePaidInCents: 2000,
      downloadVerificationId: "download-002",
      product: {
        name: "Product name 2",
        description: "Some other desc",
        imagePath: "/products/3505bd24-35ab-45f1-92b1-935231c2c85f-cat.png",
      },
    },
  ],
} satisfies OrderHistoryEmailProps;

export default function OrderHistoryEmail({ orders }: OrderHistoryEmailProps) {
  return (
    <Html>
      <Preview>Order History & Downloads</Preview>
      <Tailwind>
        <Head />
        <Body className="font-sans bg-white">
          <Container className="max-w-xl">
            <Heading>Order History</Heading>
            {orders.map((order, index) => (
              <React.Fragment key={order.id}>
                <OrderInformation
                  order={order}
                  product={order.product}
                  downloadVerificationId={order.downloadVerificationId}
                />
                {index < orders.length - 1 && <Hr />}
              </React.Fragment>
            ))}
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
