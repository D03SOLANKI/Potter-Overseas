import Link from "next/link";
export default function Missing() {
  return (
    <section className="pagehead pad">
      <h1>Page not found</h1>
      <p>
        This page may have moved. Browse the current catalogue or return home.
      </p>
      <Link href="/" className="btn">
        Return home
      </Link>
    </section>
  );
}
