import { site } from "@/lib/db";
import { links, type Site } from "@/lib/schema";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Home,
  Intro,
  Strengths,
  Trade,
  Industries,
  Quality,
  FAQs,
  Book,
  Sustainability,
  CTA,
  Story,
} from "../home";
import { Catalog, Detail } from "../catalog";
import { Enquiry } from "../forms";
type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ q?: string; request?: string }>;
};
const origin = process.env.SITE_URL || "http://localhost:3000";
async function resolve(params: Props["params"]) {
  const { path = [] } = await params,
    data = await site(),
    [base, id] = path,
    route = "/" + path.join("/");
  const p =
      (base === "products" && data.products.find((p) => p.id === id)) ||
      undefined,
    c =
      (base === "category" && data.categories.find((c) => c.id === id)) ||
      undefined,
    a =
      (base === "resources" && data.article.find((a) => a.id === id)) ||
      undefined;
  const title = p?.name || c?.name || a?.title || links[route];
  if (!title || path.length > 2) notFound();
  return { data, p, c, a, title, route, base };
}
export async function generateMetadata({ params }: Props) {
  const {
      data: { settings: s },
      p,
      c,
      a,
      title,
      route,
    } = await resolve(params),
    override = s.seo[route];
  const heading =
    override?.title ||
    (route === "/"
      ? s.brand + " | Sugarcane bagasse tableware & food packaging"
      : title + " | " + s.brand);
  const description =
    override?.description ||
    p?.description ||
    c?.description ||
    a?.body.slice(0, 148) ||
    (route === "/"
      ? s.subheading
      : title + " at " + s.brand + ". " + s.subheading);
  return {
    title: heading,
    description,
    alternates: { canonical: route },
    openGraph: {
      title: heading,
      description,
      url: route,
      images: [p?.images[0] || c?.image || a?.image || s.hero],
    },
  };
}
function urls(data: Site): Record<string, string> {
  return {
    ...links,
    ...Object.fromEntries([
      ...data.categories.map((c) => ["/category/" + c.id, c.name]),
      ...data.products.map((p) => ["/products/" + p.id, p.name]),
      ...data.article.map((a) => ["/resources/" + a.id, a.title]),
    ]),
  };
}
export default async function Page({ params, searchParams }: Props) {
  const { data, p, c, a, title, base, route } = await resolve(params),
    s = data.settings,
    query = await searchParams;
  const category = c || data.categories.find((c) => c.name === p?.category);
  let crumbs = [
    ["/", "Home"],
    ...(p || c
      ? [["/products", "Products"]]
      : a
        ? [["/resources", "Resources"]]
        : []),
    ...(p && category ? [["/category/" + category.id, category.name]] : []),
    [route, title],
  ];
  const graph: object[] = [
    {
      "@type": "Organization",
      name: s.brand,
      url: origin,
      logo: origin + (s.logo || "/mark.svg"),
    },
  ];
  if (base)
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map(([href, name], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: origin + href,
      })),
    });
  if (p)
    graph.push({
      "@type": "Product",
      name: p.name,
      description: p.description,
      image: p.images.map((x) => origin + x),
      category: p.category,
      material: p.specs.Material,
    });
  if (!base || route === "/faq")
    graph.push({
      "@type": "FAQPage",
      mainEntity: data.faq.map((x) => ({
        "@type": "Question",
        name: x.question,
        acceptedAnswer: { "@type": "Answer", text: x.answer },
      })),
    });
  const pages: Record<string, React.ReactNode> = {
    "/": <Home />,
    "/about": (
      <>
        <Intro />
        <Strengths />
        <Industries />
        <CTA />
      </>
    ),
    "/sustainability": (
      <>
        <Sustainability />
        <Story kind="cane" />
        <CTA />
      </>
    ),
    "/global-trade": (
      <>
        <Trade />
        <Story kind="ship" />
        <CTA />
      </>
    ),
    "/industries": (
      <>
        <Industries />
        <CTA />
      </>
    ),
    "/quality": (
      <>
        <Quality />
        <Strengths />
      </>
    ),
    "/faq": <FAQs />,
    "/catalogue": <Book />,
    "/quote": <Enquiry type="Quote" />,
    "/samples": <Enquiry type="Samples" />,
    "/contact": (
      <>
        <div className="wrap">
          <p>{[s.email, s.phone, s.address].filter(Boolean).join(" · ")}</p>
          {s.whatsapp && (
            <a className="textlink" href={"https://wa.me/" + s.whatsapp}>
              WhatsApp Enquiry
            </a>
          )}
        </div>
        <Enquiry
          type={query.request === "catalogue" ? "Catalogue" : "Contact"}
        />
      </>
    ),
    "/resources": (
      <div className="cards wrap resources">
        {data.article.map((x) => (
          <Link key={x.id} href={"/resources/" + x.id}>
            <img src={x.image} alt="" />
            <h3>{x.title}</h3>
            <p>{x.body.split("\n")[0]}</p>
          </Link>
        ))}
      </div>
    ),
    "/privacy": (
      <article className="prose">
        <h2>Information we collect</h2>
        <p>
          {s.brand} stores the business contact details, product selections and
          messages you submit to handle enquiries, prepare quotations and
          coordinate samples. Only enter information relevant to your request.
        </p>
        <h2>Storage and communications</h2>
        <p>
          Authorised staff can review requests. Infrastructure and email
          providers may process data to support this service. Your browser
          stores the enquiry basket locally. Admin sessions use a sign-in
          cookie. Optional analytics are enabled only after consent.
        </p>
        <p>
          Newsletter subscriptions are separate. To unsubscribe, request access,
          correction or deletion, or ask about retention, use the{" "}
          <Link href="/contact">contact form</Link> with the email address used
          for the request.
        </p>
      </article>
    ),
    "/terms": (
      <article className="prose">
        <h2>Catalogue use</h2>
        <p>
          Images and animated profiles illustrate product families.
          Availability, dimensions, compatibility, packing, performance and
          documentation must be confirmed for each order and destination.
          Evaluate a sample under the intended conditions.
        </p>
        <h2>Trade enquiries</h2>
        <p>
          Submitting a quote or sample request starts a discussion. A reference
          number confirms receipt only. Pricing, freight, payment, delivery,
          inspection and returns depend on a separate written agreement. Contact
          us with your reference to correct an enquiry.
        </p>
      </article>
    ),
    "/sitemap": (
      <div className="wrap sitemap">
        {Object.entries(urls(data)).map(([k, v]) => (
          <Link key={k} href={k}>
            {v}
          </Link>
        ))}
      </div>
    ),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": graph,
          }).replace(/</g, "\\u003c"),
        }}
      />
      {!!base && (
        <div className="pagehead wrap">
          <div className="crumbs">
            {crumbs.map(([h, l], i) => (
              <span key={h}>
                {i > 0 ? " / " : ""}
                {h === route ? l : <Link href={h}>{l}</Link>}
              </span>
            ))}
          </div>
          {!p && (
            <h1>
              {query.request === "catalogue" && base === "contact"
                ? "Request updated catalogue"
                : title}
            </h1>
          )}
          {c && <p>{c.description}</p>}
        </div>
      )}
      {p ? (
        <Detail key={p.id} p={p} />
      ) : base === "products" || c ? (
        <Catalog
          category={c}
          initial={typeof query.q === "string" ? query.q : ""}
        />
      ) : a ? (
        <article className="prose">
          <img src={a.image} alt="" />
          {a.body.split("\n\n").map((t, i) => (
            <p key={i}>{t}</p>
          ))}
          <Link href="/products" className="btn">
            Explore products
          </Link>
        </article>
      ) : (
        pages[route]
      )}
    </>
  );
}
