import shots from "@/lib/shots.json";
import type { Shot as Picture } from "@/lib/content";

/** A print of a screen, lying on the table: the same sun that lights the objects throws its shadow. */
export function Shot({ src, alt, phone, className = "", eager }: Picture & { className?: string; eager?: boolean }) {
  const { w, h, blur } = (shots.pictures as Record<string, { w: number; h: number; blur: string }>)[src];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already the right size and format, and the export has no image server
    <img src={`/work/${src}.webp`} alt={alt} width={w} height={h} loading={eager ? "eager" : "lazy"} decoding="async" className={`print ${phone ? "print-phone" : ""} ${className}`} style={{ backgroundImage: `url(${blur})`, aspectRatio: `${w} / ${h}` }} />
  );
}
