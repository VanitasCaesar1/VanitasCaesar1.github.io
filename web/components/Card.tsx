"use client";
import { useEffect, useState } from "react";
import { EMAIL } from "@/lib/content";

/** My visiting card, lying on the same table in the same sun. Copy what is on it, or put it in your contacts. */
export function Card() {
  const [copied, setCopied] = useState(0);
  useEffect(() => {
    if (!copied) return;
    const done = setTimeout(() => setCopied(0), 2600);
    return () => clearTimeout(done);
  }, [copied]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setCopied((n) => n + 1); } catch { location.href = `mailto:${EMAIL}`; } // where copying is not allowed, writing to me still is
  };
  return (
    <div className="card-place">
      <address className="card">
        <b>Chakravarthi Chintapatla</b>
        <span>Co-founder and CTO, Borrro</span>
        <a href={`mailto:${EMAIL}`} className="link">{EMAIL}</a>
      </address>
      <p className="flex flex-wrap gap-3">
        <button type="button" className="key either" onClick={copy}>
          {["Copy the address", "Copied"].map((says, i) => <span key={says} aria-hidden={!!copied !== !!i}>{says}</span>)}
        </button>
        <a className="key" href="/chakravarthi.vcf" download>Save my card</a>
      </p>
      <p className="sr-only" role="status">{copied ? `${EMAIL} copied` : ""}</p>
    </div>
  );
}
