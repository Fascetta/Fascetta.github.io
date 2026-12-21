import Link from "next/link";

export default function NotFound() {
  return (
    <main id="top" className="not-found shell">
      <p className="kicker">Error 404</p>
      <h1 className="not-found-title">
        This page is <em>not in the index.</em>
      </h1>
      <p className="not-found-text">The page you asked for doesn&apos;t exist, or has moved.</p>
      <Link href="/" className="entry-action">
        Back to the homepage
      </Link>
    </main>
  );
}
