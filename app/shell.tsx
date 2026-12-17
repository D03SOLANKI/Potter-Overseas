"use client";
import { createContext, useState, useContext, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  Download,
  Search,
  Menu,
  X,
  Check,
  ClipboardList,
  Plus,
} from "lucide-react";
import {
  links,
  matches,
  type Item,
  type Product,
  type Site,
} from "@/lib/schema";
import Script from "next/script";
type Shop = Site & {
  items: Item[];
  setItems: (i: Item[]) => void;
  quick: (p?: Product) => void;
  add: (p: Product, v?: string, sample?: boolean) => void;
};
const Context = createContext<Shop>(null!);
export const useShop = () => useContext(Context);
export function track(event: string) {
  if (localStorage.getItem("po-consent") === "yes")
    (window as any).dataLayer?.push({ event });
}
export const url = (p: Product) => "/products/" + p.id;
export function Brand() {
  const { settings: s } = useShop();
  let [first, ...rest] = s.brand.split(" ");
  return (
    <Link href="/" className="brand" aria-label={s.brand}>
      <img src={s.logo || "/mark.svg"} alt="" />
      <span>
        {first}
        <small>{rest.join(" ")}</small>
      </span>
    </Link>
  );
}
export function Dialog({
  children,
  title,
  close,
}: {
  children: React.ReactNode;
  title: string;
  close: () => void;
}) {
  let ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog">
        <button aria-label="Close" className="round close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export function Actions({ p }: { p: Product }) {
  const { items, add, quick } = useShop(),
    [variant, set] = useState(p.variants[0] || "");
  let added = items.some((i) => i.id === p.id && i.variant === variant);
  return (
    <>
      {!!p.variants.length && (
        <label>
          Finish
          <select value={variant} onChange={(e) => set(e.target.value)}>
            {p.variants.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      )}
      <div className="row">
        {added ? (
          <Link href="/quote" className="btn" onClick={() => quick(undefined)}>
            <Check />
            View enquiry
          </Link>
        ) : (
          <button className="btn" onClick={() => add(p, variant)}>
            Add to Enquiry <Plus />
          </button>
        )}
        <Link
          href="/samples"
          className="btn outline"
          onClick={() => {
            add(p, variant, true);
            quick(undefined);
          }}
        >
          Request Sample
        </Link>
      </div>
      <Link
        className="textlink"
        href="/quote"
        onClick={() => {
          add(p, variant);
          quick(undefined);
        }}
      >
        Request Bulk Quote <ArrowRight />
      </Link>
    </>
  );
}
export function Shell({
  children,
  data,
  ga,
  gtm,
}: {
  children: React.ReactNode;
  data: Site;
  ga?: string;
  gtm?: string;
}) {
  const path = usePathname(),
    [panel, open] = useState(""),
    [q, setQ] = useState(""),
    [scrolled, setScroll] = useState(false),
    [selected, quick] = useState<Product>(),
    [items, setItems] = useState<Item[]>([]),
    [loaded, ready] = useState(false),
    [consent, agree] = useState("loading");
  const { categories, products, settings: s } = data;
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("potter-list") || "[]");
      setItems(saved.filter((i: Item) => products.some((p) => p.id === i.id)));
    } catch {}
    ready(true);
    agree(localStorage.getItem("po-consent") || "");
    const scroll = () => setScroll(scrollY > 26);
    scroll();
    window.addEventListener("scroll", scroll);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") open("");
    };
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem("potter-list", JSON.stringify(items));
  }, [items, loaded]);
  useEffect(() => {
    open("");
    quick(undefined);
    setQ("");
    if (path.startsWith("/products/")) track("product_view");
  }, [path]);
  function add(p: Product, variant = "", sample = false) {
    let found = items.find((i) => i.id === p.id && i.variant === variant);
    setItems(
      found
        ? items.map((i) =>
            i === found ? { ...i, sample: sample || i.sample } : i,
          )
        : [
            ...items,
            {
              id: p.id,
              variant,
              quantity: 1,
              unit: "Pieces",
              custom: "",
              sample,
            },
          ],
    );
    track("add_to_enquiry");
  }
  const nav = Object.entries(links).slice(0, 7);
  const results = products.filter((p) => matches(p, q)).slice(0, 6);
  function toggle(id: string) {
    open(panel === id ? "" : id);
  }
  const consentChoice = (v: string) => {
    agree(v);
    localStorage.setItem("po-consent", v);
    if (v === "no") location.reload();
  };
  return (
    <Context.Provider value={{ ...data, items, setItems, add, quick }}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {panel && panel !== "search" && (
        <button
          aria-label="Close navigation"
          className="scrim"
          onClick={() => open("")}
        />
      )}
      <header
        className={scrolled || panel || path !== "/" ? "solid" : ""}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) open("");
        }}
      >
        <Brand />
        <nav>
          {nav.map(([href, text]) =>
            href === "/products" ? (
              <button
                key={href}
                className={path.startsWith(href) ? "active" : ""}
                onClick={() => toggle("products")}
                aria-expanded={panel === "products"}
              >
                Products <ChevronDown size={14} />
              </button>
            ) : (
              <Link
                className={
                  (path === href ? "active " : "") +
                  (href === "/quality" ? "qualityNav" : "")
                }
                key={href}
                href={href}
              >
                {text}
              </Link>
            ),
          )}
        </nav>
        <div className="tools">
          <button aria-label="Search products" onClick={() => toggle("search")}>
            <Search />
          </button>
          {!!items.length && (
            <Link
              className="basket"
              aria-label={items.length + " enquiry items"}
              href="/quote"
            >
              <ClipboardList />
              <b>{items.length}</b>
            </Link>
          )}
          <Link className="btn" href="/quote">
            Request a Quote <ArrowUpRight />
          </Link>
          <button
            className="hamb"
            aria-label="Toggle menu"
            aria-expanded={panel === "menu"}
            onClick={() => toggle("menu")}
          >
            {panel === "menu" ? <X /> : <Menu />}
          </button>
        </div>
        {panel === "menu" && (
          <div className="dropdown mobileNav">
            {[...nav, ...Object.entries(links).slice(7, 13)].map(([h, l]) => (
              <Link key={h} href={h}>
                {l}
                <ArrowUpRight />
              </Link>
            ))}
          </div>
        )}
        {panel === "products" && (
          <div className="dropdown">
            <div className="spread">
              <Link className="textlink" href="/products">
                All products <ArrowRight />
              </Link>
              <Link href="/quality" className="textlink">
                Quality &amp; Certifications
              </Link>
              <Link href="/catalogue" className="textlink">
                <Download />
                Download Catalogue
              </Link>
            </div>
            <div className="mega">
              {categories.map((c) => (
                <Link href={"/category/" + c.id} key={c.id}>
                  <img src={c.image} alt="" />
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
      {panel === "search" && (
        <Dialog title="Search products" close={() => open("")}>
          <h2>Product search</h2>
          <form action="/products">
            <label>
              Product, size or material
              <input
                autoFocus
                type="search"
                name="q"
                placeholder="Try 10-inch plates or 500 ml"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            {results.map((p) => (
              <Link
                className="searchItem"
                key={p.id}
                href={url(p)}
                onClick={() => open("")}
              >
                <img src={p.images[0]} alt="" />
                {p.name}
                <ArrowUpRight />
              </Link>
            ))}
            {!results.length && (
              <p>No matches. Try another size or category.</p>
            )}
            <button className="btn">
              View results <ArrowRight />
            </button>
          </form>
        </Dialog>
      )}
      {selected && (
        <Dialog title={selected.name} close={() => quick(undefined)}>
          <div className="quick">
            <img
              src={selected.images[0]}
              alt={selected.category + " illustration"}
            />
            <div>
              <small>Collection illustration</small>
              <h2>{selected.name}</h2>
              <p>{selected.description}</p>
              <p>
                {[selected.specs.Dimensions, selected.specs.Capacity]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <Actions key={selected.id} p={selected} />
              <Link
                className="textlink"
                href={url(selected)}
                onClick={() => quick(undefined)}
              >
                View specifications <ArrowRight />
              </Link>
            </div>
          </div>
        </Dialog>
      )}
      <main id="main" key={path}>
        {children}
      </main>
      <footer>
        <div className="foot">
          <div>
            <Brand />
            <p>Food packaging and tableware for international trade.</p>
            {[s.address, s.email, s.phone].map((v) => v && <p key={v}>{v}</p>)}
            {Object.entries(s.social).map(([n, h]) => (
              <a href={h} key={n}>
                {n}
              </a>
            ))}
          </div>
          <div>
            <strong>Collections</strong>
            {categories.map((c) => (
              <Link key={c.id} href={"/category/" + c.id}>
                {c.name}
              </Link>
            ))}
          </div>
          <div>
            <strong>Company</strong>
            {Object.entries(links)
              .slice(1, 13)
              .map(([h, l]) => (
                <Link href={h} key={h}>
                  {l}
                </Link>
              ))}
          </div>
          <div>
            <strong>Product updates</strong>
            <p>Get new product and catalogue updates by email.</p>
            <Newsletter />
          </div>
        </div>
        <div className="spread">
          <small>
            © {new Date().getFullYear()} {s.brand}
          </small>
          <div className="row">
            {Object.entries(links)
              .slice(-3)
              .map(([h, l]) => (
                <Link key={h} href={h}>
                  {l}
                </Link>
              ))}
            {(ga || gtm) && (
              <button onClick={() => agree("")}>Cookie settings</button>
            )}
          </div>
        </div>
      </footer>
      {(ga || gtm) && !consent && (
        <div className="consent">
          Allow anonymous usage analytics?{" "}
          <button onClick={() => consentChoice("yes")}>Allow</button>{" "}
          <button onClick={() => consentChoice("no")}>Decline</button>
        </div>
      )}
      {consent === "yes" && (ga || gtm) && !path.startsWith("/admin") && (
        <>
          <Script id="metrics">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)};gtag('js',new Date());${ga ? "gtag('config'," + JSON.stringify(ga) + ");" : ""}${gtm ? "dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});" : ""}`}</Script>
          {ga && (
            <Script src={"https://www.googletagmanager.com/gtag/js?id=" + ga} />
          )}
          {gtm && (
            <Script src={"https://www.googletagmanager.com/gtm.js?id=" + gtm} />
          )}
        </>
      )}
    </Context.Provider>
  );
}
function Newsletter() {
  let [message, set] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        let email = new FormData(e.currentTarget).get("email");
        try {
          let r = await fetch("/api/newsletter", {
            method: "POST",
            body: JSON.stringify({ email }),
          });
          set(
            r.ok
              ? "Subscription saved."
              : "Please check your email or try again later.",
          );
        } catch {
          set("Please try again later.");
        }
      }}
    >
      <label>
        Email address
        <input type="email" required name="email" autoComplete="email" />
      </label>
      <button className="textlink">
        Subscribe <ArrowRight />
      </button>
      <p role="status">{message}</p>
    </form>
  );
}
