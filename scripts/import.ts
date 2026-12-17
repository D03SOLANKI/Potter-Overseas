import { readFileSync } from "node:fs";
import { database, initialize, saveProducts, staff } from "../lib/db";
import { product } from "../lib/schema";
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());
async function main() {
  const db = await database();
  try {
    if (process.env.DATABASE_URL) await initialize(db);
    if (process.argv[2]) {
      const rows = product
        .array()
        .parse(JSON.parse(readFileSync(process.argv[2], "utf8")));
      await db.tx((q) => saveProducts(q, rows));
    }
    if (process.env.STAFF_EMAIL)
      await staff(
        process.env.STAFF_EMAIL,
        process.env.STAFF_PASSWORD || "",
        process.env.STAFF_ROLE || "admin",
      );
    console.log(await db.query("select count(*) as products from products"));
  } finally {
    await db.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
