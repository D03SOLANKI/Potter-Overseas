import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { database, query, site, staff, saveProducts } from "../lib/db";
import { POST } from "../app/api/[action]/route";
import { GET as pdf } from "../app/api/pdf/[id]/route";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { matches } from "../lib/schema";
async function test() {
  delete process.env.DATABASE_URL;
  delete process.env.RESEND_API_KEY;
  delete process.env.VERCEL;
  process.env.PG_LOCAL = "memory://";
  const db = await database();
  try {
    const data = await site();
    assert.equal(data.products.length, 86);
    assert.equal(data.categories.length, 10);
    assert.equal(
      data.products.filter((p) => matches(p, "10 inch Round Plate")).length,
      1,
    );
    for (const p of data.products) {
      assert.ok(p.specs.Material && p.specs["Pieces per carton"], p.name);
      assert.ok(p.images.every((x) => existsSync("public" + x)));
      assert.ok(p.source.startsWith("https://goeco.co.in/product/"));
      assert.ok(
        p.accessories.every((a) => data.products.some((x) => x.id === a)),
      );
    }
    const ctx = (action: string) => ({ params: Promise.resolve({ action }) });
    const send = (action: string, x: unknown) => {
      let body = JSON.stringify(x);
      return POST(
        new Request("http://localhost/api/" + action, {
          method: "POST",
          body,
          headers: { "content-length": String(Buffer.byteLength(body)) },
        }),
        ctx(action),
      );
    };
    const form = {
      type: "Quote",
      name: "Test",
      company: "Test",
      email: "qa@example.invalid",
      country: "Test",
      phone: "",
      whatsapp: "",
      port: "",
      date: "",
      terms: "",
      packaging: "",
      label: "",
      message: "",
      website: "",
      items: data.products
        .slice(0, 2)
        .map((p, i) => ({
          id: p.id,
          quantity: 123,
          unit: "Pieces",
          custom: "",
          variant: p.variants[0] || "",
          sample: !!i,
        })),
    };
    for (const bad of [
      { ...form, items: [] },
      { ...form, email: "bad" },
      { ...form, website: "bot" },
      { ...form, items: [{ ...form.items[0], id: "missing" }] },
    ])
      assert.equal((await send("enquiry", bad)).status, 400);
    assert.equal((await query("select * from customers")).length, 0);
    for (const type of ["Quote", "Samples"])
      assert.ok((await (await send("enquiry", { ...form, type })).json()).ref);
    assert.equal((await query("select * from enquiry_items")).length, 4);
    assert.equal((await query("select * from sample_requests")).length, 2);
    assert.equal((await query("select * from outbox")).length, 4);
    assert.equal((await send("newsletter", { email: form.email })).status, 200);
    await staff(
      "test@example.invalid",
      randomBytes(16).toString("hex"),
      "admin",
    );
    await db.tx((q) =>
      saveProducts(q, [{ ...data.products[0], published: false }]),
    );
    assert.equal((await site()).products.length, 85);
    await db.tx((q) => saveProducts(q, [data.products[0]]));
    mkdirSync("tmp/pdfs", { recursive: true });
    for (const id of [
      "catalogue",
      "10-round-plate",
      data.products.at(-1)!.id,
    ]) {
      const file = await pdf(new Request("http://localhost"), {
        params: Promise.resolve({ id }),
      });
      const bytes = Buffer.from(await file.arrayBuffer());
      writeFileSync("tmp/pdfs/" + id + ".pdf", bytes);
      console.log(id, (await PDFDocument.load(bytes)).getPageCount(), "pages");
    }
    console.log(
      "Catalogue integrity, validation, transaction rollback, multi-item quote, samples, email queue, newsletter, publishing and PDFs passed",
    );
  } finally {
    await db.close();
  }
}
test().catch((e) => {
  console.error(e);
  process.exit(1);
});
