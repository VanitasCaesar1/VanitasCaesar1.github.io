import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Nothing here", robots: { index: false } };

/** Every object leaves its outline on the table when it is picked up. Here, one was never put back. */
export default function NotFound() {
  return (
    <main className="wrap grid min-h-dvh content-center justify-items-center gap-10 py-16 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small drawing, already the right size. Lazy, or every page would preload it */}
      <img src="/table/gone.webp" alt="" width={640} height={96} loading="lazy" className="h-auto w-[min(640px,84vw)]" />
      <div>
        <h1 className="text-title">There&rsquo;s nothing lying here</h1>
        <p className="mt-3 text-lead">The address may be old. Everything I&rsquo;ve made is on the table.</p>
        <p className="mt-7"><Link href="/" className="key">Back to the table</Link></p>
      </div>
    </main>
  );
}
