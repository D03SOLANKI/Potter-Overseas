import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "./site.css";
import { site } from "@/lib/db";
import { Shell } from "./shell";
import type { Metadata } from "next";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  icons: { icon: "/mark.svg" },
  verification: { google: process.env.GOOGLE_VERIFICATION },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await site();
  const { settings: s } = data;
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      style={
        {
          "--green": s.forest,
          ...(s.heading === "Manrope"
            ? { "--serif": '"Manrope Variable", sans-serif' }
            : {}),
        } as React.CSSProperties
      }
    >
      <body>
        <Shell data={data} ga={process.env.GA_ID} gtm={process.env.GTM_ID}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
