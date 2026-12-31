import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="legal-page">
      <h1>Page not found</h1>
      <p>
        That page doesn't exist. <Link href="/">Browse all referral links</Link> or{" "}
        <Link href="/contact">tell us what's broken</Link>.
      </p>
    </main>
  );
}
