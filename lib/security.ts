import { cookies } from "next/headers";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { query, digest } from "./db";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export async function identity() {
  let token = (await cookies()).get("po-session")?.value;
  if (!token) return null;
  const [user] = await query(
    "select email,role from sessions join staff on sessions.staff=staff.email where sessions.id=$1 and expires>now()",
    [hash(token)],
  );
  return user || null;
}
export async function login(email: string, password: string) {
  const [row] = await query("select hash from staff where email=$1", [
    email.toLowerCase(),
  ]);
  const actual = digest(password, row?.hash.split(".")[0]);
  if (!row || !timingSafeEqual(Buffer.from(actual), Buffer.from(row.hash)))
    return false;
  const token = randomBytes(32).toString("hex");
  await query("insert into sessions values ($1,$2,now()+interval '8 hours')", [
    hash(token),
    email.toLowerCase(),
  ]);
  (await cookies()).set("po-session", token, {
    httpOnly: true,
    sameSite: "strict",
    secure:
      process.env.SITE_URL?.startsWith("https://") || !!process.env.VERCEL,
    path: "/",
    maxAge: 28800,
  });
  return true;
}
export async function logout() {
  let store = await cookies();
  await query("delete from sessions where id=$1", [
    hash(store.get("po-session")?.value || ""),
  ]);
  store.delete("po-session");
}
export async function limit(key: string, max: number) {
  const [result] = await query(
    "insert into limits values($1,1,now()+interval '10 minutes') on conflict(key) do update set hits=case when limits.until_time<now() then 1 else limits.hits+1 end,until_time=case when limits.until_time<now() then excluded.until_time else limits.until_time end returning hits",
    [hash(key)],
  );
  return result.hits <= max;
}
export async function notify(ref: string) {
  const { RESEND_API_KEY, MAIL_FROM, SALES_EMAIL, SITE_URL } = process.env;
  if (!RESEND_API_KEY || !MAIL_FROM || !SALES_EMAIL) return;
  const rows = await query(
    "select recipient,c.email from outbox o join enquiries e using(ref) join customers c on e.customer=c.id where ref=$1 and sent_at is null",
    [ref],
  );
  for (const row of rows) {
    const sales = row.recipient === "sales";
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + RESEND_API_KEY,
          "Content-Type": "application/json",
          "Idempotency-Key": ref + "-" + row.recipient,
        },
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify({
          from: MAIL_FROM,
          to: [sales ? SALES_EMAIL : row.email],
          subject: (sales ? "New enquiry " : "Enquiry received ") + ref,
          text: sales
            ? "Sign in to view " + ref + " at " + SITE_URL + "/admin"
            : "Thank you for your enquiry. Your reference is " +
              ref +
              ". Please keep it for your correspondence with us.",
        }),
      });
      if (res.ok)
        await query(
          "update outbox set sent_at=now() where ref=$1 and recipient=$2",
          [ref, row.recipient],
        );
      else console.error("Mail provider status", res.status);
    } catch {
      console.error("Mail delivery pending");
    }
  }
}
