import { formatCurrency } from "@/lib/formatters";
import {
  Button,
  Column,
  Img,
  Row,
  Section,
  Text,
} from "@react-email/components";

type OrderInformationProps = {
  order: { id: string; createdAt: Date; pricePaidInCents: number };
  product: { imagePath: string; name: string; description: string };
  downloadVerificationId: string;
};

const dataFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

function getServerUrl() {
  return (process.env.NEXT_PUBLIC_SERVER_URL ?? "").replace(/\/+$/, "");
}

function normalizePath(path: string) {
  return path.startsWith("/") ? path : `/${path}`;
}

export function OrderInformation({
  order,
  product,
  downloadVerificationId,
}: OrderInformationProps) {
  const serverUrl = getServerUrl();
  const imageSrc = `${serverUrl}${normalizePath(product.imagePath)}`;
  const downloadHref = `${serverUrl}/products/download/${downloadVerificationId}`;

  return (
    <>
      <Section>
        <Row>
          <Column>
            <Text className="mb-0 mr-4 whitespace-nowrap text-nowrap text-gray-500">
              Order ID
            </Text>
            <Text className="mt-0 mr-4">{order.id}</Text>
          </Column>

          <Column>
            <Text className="mb-0 mr-4 whitespace-nowrap text-nowrap text-gray-500">
              Purchased On
            </Text>
            <Text className="mt-0 mr-4">
              {dataFormatter.format(new Date(order.createdAt))}
            </Text>
          </Column>

          <Column>
            <Text className="mb-0 mr-4 whitespace-nowrap text-nowrap text-gray-500">
              Price Paid
            </Text>
            <Text className="mt-0 mr-4">
              {formatCurrency(order.pricePaidInCents / 100)}
            </Text>
          </Column>
        </Row>
      </Section>

      <Section className="my-4 rounded-lg border border-solid border-gray-500 p-4 md:p-6">
        <Img width="100%" alt={product.name} src={imageSrc} />
        <Row className="mt-8">
          <Column className="align-bottom">
            <Text className="m-0 mr-4 text-lg font-bold">{product.name}</Text>
          </Column>
          <Column align="right">
            <Button
              href={downloadHref}
              className="rounded bg-black px-6 py-4 text-lg text-white"
            >
              Download
            </Button>
          </Column>
        </Row>
        <Row>
          <Column>
            <Text className="mb-0 text-gray-500">{product.description}</Text>
          </Column>
        </Row>
      </Section>
    </>
  );
}
