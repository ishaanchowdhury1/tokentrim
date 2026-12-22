import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">We can’t find that page.</h1>
      <p className="mt-3 text-lg">If you followed a report link, check that all of it was copied.</p>
      <Link href="/" className="btn mt-6">
        Check your own bill
      </Link>
    </main>
  );
}
