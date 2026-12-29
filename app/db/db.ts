
import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";

const prismaClientSingleton = () => {
  const adapter = new PrismaBetterSqlite3({
    url: `file:${path.join(process.cwd(), "dev.db")}`,
  });

  return new PrismaClient({ adapter });
};

declare global {
  var db: undefined | ReturnType<typeof prismaClientSingleton>;
}

const db = globalThis.db ?? prismaClientSingleton();

export default db;

if (process.env.NODE_ENV !== "production") {
  globalThis.db = db;
}
