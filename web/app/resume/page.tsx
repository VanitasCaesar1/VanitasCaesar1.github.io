import type { Metadata } from "next";
import Link from "next/link";
import { PrintKey } from "@/components/PrintKey";
import { EMAIL, SITE, picture } from "@/lib/content";

const title = "Chakravarthi Chintapatla, resume";
const description = "Full-stack engineer, co-founder and CTO of Borrro. React Native, TypeScript, Go, Rust, PostgreSQL and LLM agents.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/resume.html" },
  openGraph: { title, description, url: `${SITE}/resume.html`, type: "profile", images: [picture] },
};

const A = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} className="link">{children}</a>;
const Job = ({ what, when, children }: { what: React.ReactNode; when: string; children: React.ReactNode }) => (
  <article>
    <h3><span>{what}</span> <span className="when">{when}</span></h3>
    {children}
  </article>
);

/** One sheet of A4 lying on the same table. Print it, or press the PDF. */
export default function Resume() {
  return (
    <main className="resume">
      <nav aria-label="Resume" className="resume-keys">
        <Link href="/" className="link">Back to the table</Link>
        <span className="flex flex-wrap gap-3">
          <a href="/Chakravarthi_Chintapatla_Resume.pdf" className="key">Download PDF</a>
          <a href="/Chakravarthi_Chintapatla_Resume.docx" className="key">Word</a>
          <PrintKey />
        </span>
      </nav>
      <div className="sheet">
        <h1>Chakravarthi Chintapatla</h1>
        <p className="role">Full-stack engineer: React Native (Expo), TypeScript, Go, LLM agents</p>
        <address>
          <span>Phone: <A href="tel:+919063679809">+91 90636 79809</A></span> <span>Email: <A href={`mailto:${EMAIL}`}>{EMAIL}</A></span> <span>Site: <A href="https://vanitascaesar1.github.io">vanitascaesar1.github.io</A></span>{" "}
          <span>GitHub: <A href="https://github.com/VanitasCaesar1">github.com/VanitasCaesar1</A></span> <span>LinkedIn: <A href="https://www.linkedin.com/in/chintapatla-chakravarthi">linkedin.com/in/chintapatla-chakravarthi</A></span> <span>Open to relocate anywhere in India, or remote</span>
        </address>

        <h2>Summary</h2>
        <p>Full-stack engineer, co-founder and CTO of Borrro. Before that, took Treato, a healthcare platform in India, from an empty repository to production: two React Native apps on the App Store and Google Play, a Go and PostgreSQL backend, a Rust auth service, a Tauri desktop app and Maya, an LLM agent (~3,500 commits).</p>

        <h2>Experience</h2>
        <Job what={<>Co-founder and CTO, <A href="https://borrro.com">Borrro</A></>} when="Oct 2026 - Present, India">
          <p>Neighbour-to-neighbour rental marketplace in India, not open yet: a waitlist since November 2026. Built all of its software (~1,290 commits).</p>
          <ul>
            <li><b>Apps:</b> Renter and owner app in React Native/Expo, a Next.js web app with an operations console, and a NitroUI staff app (support, reports, payouts, audit), all on one Convex backend.</li>
            <li><b>Money and trust:</b> Server-owned ledger with Razorpay and a separate refundable deposit; handover, return, claims and disputes on one booking record. Sign-in runs on Lullaby, my own OIDC provider.</li>
          </ul>
        </Job>
        <Job what="Full-stack engineer (AI), Treato" when="Oct 2024 - Nov 2026, remote, India">
          <p>Healthcare platform connecting patients, families, doctors and clinics around one shared health record.</p>
          <ul>
            <li><b>AI agent:</b> Built Maya, an LLM tool-calling agent in Go that explains prescriptions and lab reports, sets medicine reminders and briefs doctors; clinical output stays a draft until a doctor approves.</li>
            <li><b>Mobile apps:</b> Shipped Treato Health (<A href="https://apps.apple.com/in/app/id6811420530">App Store</A>, <A href="https://play.google.com/store/apps/details?id=com.treatoapp.treatohealth">Google Play</A>) and Treato Doc (<A href="https://apps.apple.com/in/app/id6764219706">App Store</A>, <A href="https://play.google.com/store/apps/details?id=com.treato.app">Google Play</A>) in React Native/Expo: booking, records, Elixir chat, LiveKit video; plus a Tauri clinic desk app and a Next.js site.</li>
            <li><b>Backend:</b> Designed the architecture and core REST API in Go (Fiber) on PostgreSQL (~360 migrations), GraphQL reads, RabbitMQ, Elasticsearch and Dragonfly (Redis) cache.</li>
            <li><b>Auth and security:</b> Built Treato ID, a Rust (Axum) identity provider supporting phone OTP, passkeys (WebAuthn), MFA (TOTP), OAuth 2.0 / OpenID Connect, SAML SSO and RBAC.</li>
            <li><b>DevOps:</b> Ran production on a Linux VPS (Docker, Dokploy, Cloudflare R2); a push to main went live in about a minute, with ~8,000 automated tests (Jest, Go, Playwright) and GitHub Actions CI/CD.</li>
          </ul>
        </Job>
        <Job what="Advisor, [24]7.ai" when="Apr 2025 - Sep 2025, Bengaluru, India">
          <ul><li>Handled customer support and sales conversations for enterprise clients in a high-volume contact centre.</li></ul>
        </Job>

        <h2>Projects</h2>
        <ul>
          <li><b><A href="https://github.com/VanitasCaesar1/torq">Torq</A></b> (TypeScript, Swift, Kotlin, Cloudflare Workers; open source): over-the-air updates for NitroUI, React Native and Expo apps, on your own Cloudflare account or self-hosted. Signed bundles (ECDSA P-256), staged rollouts, a team console with alerts, and automatic rollback of an update that fails within 5 seconds. 0.6.2 on npm; 310/310 end-to-end checks.</li>
          <li><b><A href="https://github.com/VanitasCaesar1/Lullaby">Lullaby</A></b> (Rust, PostgreSQL, Redis; open source, pre-1.0): a self-hostable OAuth 2.0 and OpenID Connect provider in one binary, like Keycloak or Zitadel. Passkey, SMS, magic-link and LDAP sign-in, adaptive MFA, SAML and OIDC single sign-on, SCIM 2.0 and a hash-chained audit log. Hardened against OWASP ASVS.</li>
          <li><b><A href="https://github.com/VanitasCaesar1/narada">Narada</A></b> (Elixir, Phoenix, PostgreSQL, TypeScript; open source, pre-0.1): a self-hosted chat server your app plugs into: your backend owns users and permissions, Narada syncs rooms and messages over WebSockets. Fuzzed parsers, an ASVS level 2 checklist and a web and React Native SDK.</li>
          <li><b><A href="https://github.com/VanitasCaesar1/cyber">Cyber</A></b> (Rust, open source): memory for coding agents. Turns corrections in Claude Code, Codex, Cursor, Gemini CLI and OpenCode sessions into rules a second model verifies; on its eval set it fixed 3 of 7 planted errors and damaged 0 of 8 correct notes.</li>
        </ul>

        <h2>Skills</h2>
        <div className="kinds">
          <p><b>Languages:</b> TypeScript, JavaScript, Go (Golang), Rust, Elixir, SQL, Kotlin, C</p>
          <p><b>Frontend and mobile:</b> React Native, Expo, React, Next.js, Tauri, iOS and Android app release</p>
          <p><b>Backend:</b> Node.js, Fiber, Phoenix, REST APIs, GraphQL, WebSockets, microservices, RabbitMQ, LiveKit/WebRTC</p>
          <p><b>Databases:</b> PostgreSQL, Convex, Elasticsearch, Redis/Dragonfly, database schema design and migrations</p>
          <p><b>AI and LLM:</b> LLM APIs, tool calling, AI agents, RAG, prompt engineering, guardrails, evals, Claude Code, Codex</p>
          <p><b>DevOps:</b> Docker, Linux, CI/CD, GitHub Actions, Dokploy, Cloudflare (Workers, R2), Git, Playwright, PostHog, Sentry</p>
        </div>

        <h2>Education and certificates</h2>
        <Job what="Bachelor of Computer Applications (BCA), Adikavi Nannaya University" when="2022 - 2025">
          <p>Certificates: Google Cybersecurity; IBM RAG and Agentic AI (Coursera). Languages: English, Telugu, Hindi, Gujarati.</p>
        </Job>
      </div>
    </main>
  );
}
