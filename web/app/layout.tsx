import type { Metadata, Viewport } from "next";
import { Anek_Latin } from "next/font/google";
import { Retouche } from "retouche-dev";
import { EMAIL, SITE, links, picture } from "@/lib/content";
import retouche from "@/retouche.config";
import "./globals.css";

const anek = Anek_Latin({ variable: "--font-anek", subsets: ["latin"] });

const title = "Chakravarthi Chintapatla";
const description = "Co-founder and CTO of Borrro. Before that I built Treato from 0 to 1: the apps, the backend and the AI inside them. Everything I've made is on this table. Pick something up.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: SITE, type: "website", images: [picture] },
  other: { "darkreader-lock": "" }, // the same, for the Dark Reader extension
  twitter: { card: "summary_large_image", creator: "@phantommenace_x" },
};

// "only": a browser that darkens every site would turn the words white, but not the 3D table they lie on
export const viewport: Viewport = { themeColor: "#ecebe8", colorScheme: "only light" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: title,
  jobTitle: "Co-founder and CTO",
  worksFor: { "@type": "Organization", name: "Borrro", url: "https://borrro.com" },
  email: `mailto:${EMAIL}`,
  url: `${SITE}/`,
  image: `${SITE}/assets/img/me.webp`,
  sameAs: links.map((l) => l.href).filter((h) => h.startsWith("https://")),
};

// Runs before the page's own script arrives: a picture that has loaded says so, and the blurred copy under it goes
const arrived = `document.addEventListener("load",(e)=>{const t=e.target;if(t.classList&&t.classList.contains("still"))t.setAttribute("data-in","")},true)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={anek.variable} data-scroll-behavior="smooth">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <script dangerouslySetInnerHTML={{ __html: arrived }} />
        {children}
        <Retouche config={retouche} />
      </body>
    </html>
  );
}
