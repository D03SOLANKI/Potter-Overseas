"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  ArrowUpRight,
  Plus,
  Leaf,
  Boxes,
  Globe2,
  FileCheck2,
  MessagesSquare,
  BookOpen,
} from "lucide-react";
import { track, useShop } from "./shell";
import { DownloadLink, Shelf } from "./catalog";
import { Stage } from "./stage";
export function Hero() {
  const { settings: s, market, categories } = useShop(),
    ref = useRef<HTMLElement>(null);
  const [slide, select] = useState(0);
  useEffect(() => {
    let el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup = () => {},
      disposed = false;
    import("gsap").then(({ gsap }) => {
      if (disposed) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          ".heroCopy > *",
          { y: 16 },
          { y: 0, duration: 1.1, stagger: 0.065, ease: "power3.out" },
        );
        gsap.to(".heroVisual", {
          scale: 1.018,
          duration: 9,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        });
      }, el);
      const move = (e: PointerEvent) => {
        if (e.pointerType === "mouse")
          gsap.to(el.querySelector(".composition"), {
            x: (e.clientX / innerWidth - 0.5) * -16,
            y: (e.clientY / innerHeight - 0.5) * -13,
            duration: 1.45,
            ease: "power2.out",
          });
      };
      el.addEventListener("pointermove", move);
      cleanup = () => {
        ctx.revert();
        el.removeEventListener("pointermove", move);
      };
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);
  const normal = s.headline === "Sustainable Products. Global Possibilities.";
  return (
    <section className={"hero slide" + slide} ref={ref}>
      <div className="composition">
        <div className="heroVisual">
          {slide === 0 ? (
            <>
              <picture>
                {s.hero === "/hero.webp" && (
                  <source media="(max-width: 700px)" srcSet="/mobile.webp" />
                )}
                <img
                  fetchPriority="high"
                  src={s.hero}
                  alt="Sugarcane bagasse plate, bowl and meal tray suspended above fresh sugarcane"
                />
              </picture>
              {s.hero === "/hero.webp" &&
                ["plates", "bowls", "meal-trays"].map(
                  (id, i) =>
                    categories.some((c) => c.id === id) && (
                      <Link
                        href={"/category/" + id}
                        className={"spot spot" + i}
                        key={id}
                        aria-label={"Explore " + id}
                      >
                        <Plus />
                        <span>{categories.find((c) => c.id === id)?.name}</span>
                      </Link>
                    ),
                )}
            </>
          ) : (
            <Stage kind={slide === 1 ? "hero" : "earth"} market={market[0]} />
          )}
        </div>
      </div>
      <div className="heroCopy" key={slide} aria-live="polite">
        <div className="eyebrow">
          <Leaf size={18} />
          {s.banner ||
            [
              "Sustainable food packaging",
              "Sugarcane bagasse",
              "International trade",
            ][slide]}
        </div>
        <h1>
          {slide === 0 ? (
            normal ? (
              <>
                Sustainable
                <br />
                Products.
                <br />
                <em>Global Possibilities.</em>
              </>
            ) : (
              s.headline
            )
          ) : slide === 1 ? (
            <>
              From fibre
              <br />
              to table.
              <br />
              <em>Made from cane.</em>
            </>
          ) : (
            <>
              Connecting
              <br />
              markets.
              <br />
              <em>Across oceans.</em>
            </>
          )}
        </h1>
        <p>
          {
            [
              s.subheading,
              "Explore how the fibre left after pressing sugarcane takes shape as bowls, trays and plates.",
              "Explore potential trade routes and plan a packaging enquiry for your destination.",
            ][slide]
          }
        </p>
        <div className="row">
          <Link
            href={["/products", "/sustainability", "/global-trade"][slide]}
            className="btn"
          >
            {
              [
                "Explore Our Products",
                "Discover Bagasse",
                "Explore Global Trade",
              ][slide]
            }
            <ArrowRight />
          </Link>
          <Link href="/quote" className="btn outline">
            Request a Quote <ArrowUpRight />
          </Link>
        </div>
      </div>
      <div className="heroBottom spread">
        <a href="#about" className="scrollCue">
          <span>
            <ArrowDown />
          </span>
          Scroll to explore
        </a>
        <div className="pager">
          0{slide + 1}
          <div className="progress">
            <i style={{ left: slide * 33.33 + "%" }} />
          </div>
          <span>03</span>
          <button
            className="round"
            aria-label="Previous slide"
            onClick={() => select((slide + 2) % 3)}
          >
            <ArrowLeft />
          </button>
          <button
            className="round"
            aria-label="Next slide"
            onClick={() => select((slide + 1) % 3)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
export function Intro() {
  const { settings: s } = useShop();
  return (
    <section id="about" className="pad pair">
      <div>
        <div className="eyebrow">About {s.brand}</div>
        <h2>
          From the field to <em>food service.</em>
        </h2>
        <p>{s.intro}</p>
        <Link className="textlink" href="/about">
          Our company <ArrowRight />
        </Link>
      </div>
      <div className="collage">
        <img
          loading="lazy"
          src="/cafe.webp"
          alt="Lunch served in fibre containers"
        />
        <img loading="lazy" src="/ship.webp" alt="Container ship at sea" />
      </div>
    </section>
  );
}
export function Collections() {
  const { categories, products } = useShop(),
    [n, set] = useState(0),
    c = categories[n];
  if (!c) return null;
  return (
    <section className="pad tone">
      <div className="spread">
        <h2>Our collections</h2>
        <Link href="/products" className="textlink">
          All products <ArrowRight />
        </Link>
      </div>
      <div className="pair collections">
        <div>
          {categories.map((c, i) => (
            <button
              key={c.id}
              onFocus={() => set(i)}
              onMouseEnter={() => set(i)}
              onClick={() => set(i)}
              aria-pressed={i === n}
            >
              {c.name}
              <sup>{products.filter((p) => p.category === c.name).length}</sup>
              <ArrowUpRight />
            </button>
          ))}
        </div>
        <div className="preview" key={c.id}>
          <Link href={"/category/" + c.id}>
            <img loading="lazy" src={c.image} alt={c.name} />
          </Link>
          <p>{c.description}</p>
          <Link className="textlink" href={"/category/" + c.id}>
            Explore Collection <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
const steps = {
  cane: [
    "Sugarcane grows",
    "Harvested stalks",
    "Pressing the cane",
    "Collecting bagasse",
    "Preparing pulp",
    "Shaping in a mould",
    "Releasing the plate",
    "Forming bowls and trays",
    "Packing finished stacks",
    "Loading for shipment",
  ],
  ship: [
    "Submit an enquiry",
    "Discuss product requirements",
    "Receive a quotation",
    "Approve samples",
    "Confirm the order",
    "Source the products",
    "Inspect quality",
    "Prepare export documents",
    "Arrange international shipping",
    "Delivery and support",
  ],
};
const notes = {
  cane: [
    "The tall stalk stores juice inside a network of plant fibres.",
    "Cut cane is taken for processing.",
    "Rollers crush the stalk to extract the juice.",
    "The fibrous residue left behind is called bagasse.",
    "Cleaning and separating the fibres creates a pulp that can be shaped.",
    "The wet pulp takes the form of a shaped tool.",
    "Drying sets the profile so the plate can be released.",
    "Different moulds create deeper bowls and separate tray compartments.",
    "Finished pieces are counted and grouped in cartons.",
    "Cartons can be consolidated into loads for export.",
  ],
  ship: [
    "Share your product list, quantities and delivery country.",
    "Specify material, finish, packing and labelling needs.",
    "Review prices, trade terms and what freight covers.",
    "Test samples with your menu and handling process.",
    "Agree on the final specification and commercial terms.",
    "Match the approved brief to supplier availability.",
    "Check the agreed measurements, count and packing.",
    "Review the required commercial and product records.",
    "Coordinate booking and handover for the chosen route.",
    "Check the shipment on arrival and record any issues.",
  ],
};
export function Story({ kind }: { kind: "cane" | "ship" }) {
  const ref = useRef<HTMLElement>(null),
    [t, set] = useState(0);
  useEffect(() => {
    let disposed = false,
      cleanup = () => {};
    if (matchMedia("(max-width:700px),(prefers-reduced-motion:reduce)").matches)
      return;
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        const trigger = ScrollTrigger.create({
          trigger: ref.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => set(self.progress),
        });
        cleanup = () => trigger.kill();
      },
    );
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);
  let i = Math.min(9, Math.floor(t * 10));
  return (
    <section className="story dark" ref={ref}>
      <div className="pair pad">
        <div>
          <div className="eyebrow">
            {kind === "cane"
              ? "From cane to table · Illustrated process"
              : "An export order · Step by step"}
          </div>
          <div className="current" key={i}>
            <h2>{steps[kind][i]}</h2>
            <p>{notes[kind][i]}</p>
          </div>
          <div className="stepNav">
            {steps[kind].map((s, j) => (
              <button
                aria-label={s}
                aria-pressed={i === j}
                key={j}
                onClick={() => {
                  const el = ref.current!;
                  let v = (j + 0.5) / 10;
                  set(v);
                  if (el.clientHeight > innerHeight + 100)
                    window.scrollTo({
                      top:
                        el.getBoundingClientRect().top +
                        scrollY +
                        v * (el.clientHeight - innerHeight),
                      behavior: "instant",
                    });
                }}
              >
                {String(j + 1).padStart(2, "0")}
              </button>
            ))}
          </div>
        </div>
        <Stage kind={kind} progress={t} />
      </div>
    </section>
  );
}
export function Trade() {
  const { market } = useShop(),
    [region, filter] = useState(""),
    [id, select] = useState(""),
    list = market.filter((m) => !region || m.region === region),
    m = list.find((x) => x.id === id) || list[0];
  return (
    <section className="pad pair dark">
      <Stage kind="earth" market={m} />
      <div>
        <div className="eyebrow">Global trade</div>
        <h2>
          Connecting Sustainable Products to <em>Global Markets.</em>
        </h2>
        {!!m && (
          <>
            <div className="row">
              <select
                aria-label="Region"
                value={region}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="">All regions</option>
                {[...new Set(market.map((x) => x.region))].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <select
                aria-label="Country"
                value={m.id}
                onChange={(e) => select(e.target.value)}
              >
                {list.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.country}
                  </option>
                ))}
              </select>
            </div>
            <p>
              {m.country} ·{" "}
              {m.confirmed ? "Confirmed export market" : "Potential market"}
            </p>
            <small>
              Routes from India are illustrative. Confirm ports and freight
              options with your enquiry.
            </small>
          </>
        )}
        <div>
          <Link className="textlink" href="/quote">
            Discuss your destination <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
export function Strengths() {
  return (
    <section className="pad tone">
      <h2>Buying in bulk</h2>
      <div className="features">
        {[Boxes, MessagesSquare, Globe2].map((Icon, i) => (
          <div key={i}>
            <Icon />
            <h3>
              {["Compare the pack", "Ask for samples", "Plan the shipment"][i]}
            </h3>
            <p>
              {
                [
                  "Check pieces per pack and carton alongside materials and dimensions.",
                  "Bring sample requests and custom packaging notes together for each product.",
                  "Include the destination port, required documents and trade terms in one request.",
                ][i]
              }
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Industries() {
  const data = [
    "Restaurants and cafés",
    "Hotels and resorts",
    "Food delivery",
    "Catering",
    "Supermarkets",
    "Packaging distributors",
    "International wholesalers",
    "Institutional food services",
    "Event organisers",
  ];
  const [i, set] = useState(0);
  return (
    <section className="pad pair">
      <img
        loading="lazy"
        src="/cafe.webp"
        alt="Café lunch in bagasse tableware"
      />
      <div>
        <div className="eyebrow">Industries we serve</div>
        <h2>{data[i]}</h2>
        <p>
          {
            [
              "Pair bowls and plates with serving sizes across the menu.",
              "Compare breakfast service and in-room meal formats.",
              "Test closures and stack height on the delivery route.",
              "Choose divided trays to separate multiple courses.",
              "Compare trays and covers for the chilled counter.",
              "Build a range by material and pack size.",
              "Bring several product families into one export enquiry.",
              "Plan portion counts and divided meal service.",
              "Match single-serve formats to the guest list.",
            ][i]
          }
        </p>
        <div className="cats">
          {data.map((x, j) => (
            <button
              className={i === j ? "chosen" : ""}
              key={x}
              onClick={() => set(j)}
            >
              {x}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Sustainability() {
  return (
    <section className="pad pair tone">
      <div>
        <div className="eyebrow">Sustainability</div>
        <h2>
          A second use for <em>sugarcane.</em>
        </h2>
        <p>
          Bagasse is the fibre left when sugarcane is pressed for juice.
          Moulding this agricultural residue into tableware makes use of a
          renewable resource. Matching each portion to the right pack can also
          reduce unnecessary material.
        </p>
        <p>
          Check coatings, local collection facilities and the separate disposal
          requirements for lids before choosing a format.
        </p>
        <Link className="textlink" href="/resources/fibre-to-tableware">
          Read about bagasse <ArrowRight />
        </Link>
      </div>
      <img
        loading="lazy"
        src="/fibre.webp"
        alt="Sugarcane fibres and the edges of moulded plates"
      />
    </section>
  );
}
export function Quality() {
  let { certificate } = useShop();
  return (
    <section className="pad pair">
      <div>
        <FileCheck2 />
        <h2>Quality &amp; certifications</h2>
      </div>
      <div>
        <p>
          Which product, food type and market do you need documentation for?
          Include these details when requesting food-contact reports, material
          records or inspection documents.
        </p>
        {certificate.map((x) => (
          <details key={x.id}>
            <summary>{x.title}</summary>
            <iframe title={x.title} src={x.file} />
            <a href={x.file} download>
              Download document
            </a>
          </details>
        ))}
        <Link className="textlink" href="/contact">
          Request documentation <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
export function Book() {
  const { settings: s, products } = useShop();
  return (
    <section className="pad pair tone">
      <div className="cover">
        <BookOpen />
        {s.brand}
        <h2>
          Food packaging
          <br />
          collection
        </h2>
        <small>{products.length} products</small>
      </div>
      <div>
        <h2>The product catalogue</h2>
        <p>
          Keep a copy of the collection with dimensions, materials and packing
          information for your buying team.
        </p>
        <div className="row">
          <DownloadLink />
          <Link href="/products" className="textlink">
            View online <ArrowUpRight />
          </Link>
        </div>
        <Link href="/contact?request=catalogue" className="textlink">
          Request updated catalogue <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
export function FAQs() {
  const { faq } = useShop();
  return (
    <section className="pad pair faq">
      <h2>
        Frequently asked <em>questions.</em>
      </h2>
      <div>
        {faq.map((f) => (
          <details key={f.id}>
            <summary>
              {f.question}
              <Plus />
            </summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
export function CTA() {
  const { settings: s } = useShop();
  return (
    <section className="pad cta dark">
      <h2>
        Let’s Build a Greener <em>Global Supply Chain.</em>
      </h2>
      <p>
        Discover reliable food packaging solutions for your business and
        international market requirements.
      </p>
      <div className="row">
        <Link className="btn" href="/quote">
          Request a Quote <ArrowUpRight />
        </Link>
        <Link className="textlink" href="/samples">
          Request Samples
        </Link>
        <DownloadLink />
        <Link className="textlink" href="/contact">
          Contact Our Team
        </Link>
        {s.whatsapp && (
          <a
            className="textlink"
            href={"https://wa.me/" + s.whatsapp}
            onClick={() => track("whatsapp_click")}
          >
            WhatsApp Enquiry
          </a>
        )}
      </div>
    </section>
  );
}
export function Home() {
  return (
    <>
      <Hero />
      <Intro />
      <Collections />
      <Story kind="cane" />
      <Shelf />
      <Strengths />
      <Trade />
      <Industries />
      <Sustainability />
      <Quality />
      <Story kind="ship" />
      <Book />
      <FAQs />
      <CTA />
    </>
  );
}
