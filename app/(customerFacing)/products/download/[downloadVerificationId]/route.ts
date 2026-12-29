import db from "@/app/db/db";
import fs from "fs/promises";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ downloadVerificationId: string }> },
) {
  const { downloadVerificationId } = await context.params;

  const data = await db.downloadVerification.findUnique({
    where: { id: downloadVerificationId, expiresAt: { gt: new Date() } },
    select: { product: { select: { filePath: true, name: true } } },
  });

  if (data == null) {
    return NextResponse.redirect(
      new URL("/products/download/expired", req.url),
    );
  }

  try {
    const [{ size }, file] = await Promise.all([
      fs.stat(data.product.filePath),
      fs.readFile(data.product.filePath),
    ]);

    const extension = data.product.filePath.split(".").pop() ?? "bin";
    const safeName = data.product.name.replace(/["\r\n]/g, "_");

    return new NextResponse(file, {
      headers: {
        "Content-Disposition": `attachment; filename="${safeName}.${extension}"`,
        "Content-Length": size.toString(),
      },
    });
  } catch {
    return new NextResponse("File not found", { status: 404 });
  }
}