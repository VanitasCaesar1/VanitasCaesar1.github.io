// Everything the page says. Components only lay it out.

export const EMAIL = "chakravarthi8a2ss@gmail.com";

export type Tech = { name: string; icon?: string; brand?: string };

// Simple Icons (CC0) live in /public/icons. Brand colours are lifted for a dark page where the real one is near black.
export const T = {
  typescript: { name: "TypeScript", icon: "typescript", brand: "#3178C6" },
  javascript: { name: "JavaScript", icon: "javascript", brand: "#F7DF1E" },
  go: { name: "Go", icon: "go", brand: "#00ADD8" },
  rust: { name: "Rust", icon: "rust", brand: "#F74C00" },
  elixir: { name: "Elixir", icon: "elixir", brand: "#A974D6" },
  sql: { name: "SQL", icon: "postgresql", brand: "#6B8FF0" },
  kotlin: { name: "Kotlin", icon: "kotlin", brand: "#7F52FF" },
  c: { name: "C", icon: "c", brand: "#A8B9CC" },
  claude: { name: "Claude Code", icon: "claude", brand: "#D97757" },
  codex: { name: "Codex", icon: "openai", brand: "#FFFFFF" },
  llm: { name: "LLM APIs", icon: "anthropic", brand: "#F0EEE6" },
  rn: { name: "React Native", icon: "react", brand: "#61DAFB" },
  expo: { name: "Expo", icon: "expo", brand: "#FFFFFF" },
  react: { name: "React", icon: "react", brand: "#61DAFB" },
  next: { name: "Next.js", icon: "nextdotjs", brand: "#FFFFFF" },
  tauri: { name: "Tauri", icon: "tauri", brand: "#24C8D8" },
  ios: { name: "iOS release", icon: "apple", brand: "#FFFFFF" },
  android: { name: "Android release", icon: "android", brand: "#3DDC84" },
  node: { name: "Node.js", icon: "nodedotjs", brand: "#5FA04E" },
  fiber: { name: "Fiber", icon: "go", brand: "#00ADD8" },
  phoenix: { name: "Phoenix", icon: "phoenixframework", brand: "#FD4F00" },
  graphql: { name: "GraphQL", icon: "graphql", brand: "#E10098" },
  rabbitmq: { name: "RabbitMQ", icon: "rabbitmq", brand: "#FF6600" },
  webrtc: { name: "LiveKit / WebRTC", icon: "webrtc", brand: "#FFFFFF" },
  postgres: { name: "PostgreSQL", icon: "postgresql", brand: "#6B8FF0" },
  elastic: { name: "Elasticsearch", icon: "elasticsearch", brand: "#00BFB3" },
  redis: { name: "Redis / Dragonfly", icon: "redis", brand: "#FF4438" },
  docker: { name: "Docker", icon: "docker", brand: "#2496ED" },
  linux: { name: "Linux", icon: "linux", brand: "#FCC624" },
  gha: { name: "GitHub Actions", icon: "githubactions", brand: "#2088FF" },
  cloudflare: { name: "Cloudflare Workers & R2", icon: "cloudflare", brand: "#F38020" },
  workers: { name: "Cloudflare Workers", icon: "cloudflareworkers", brand: "#F38020" },
  git: { name: "Git", icon: "git", brand: "#F05032" },
  posthog: { name: "PostHog", icon: "posthog", brand: "#F9BD2B" },
  sentry: { name: "Sentry", icon: "sentry", brand: "#A78BFA" },
  homebrew: { name: "Homebrew", icon: "homebrew", brand: "#FBB040" },
  razorpay: { name: "Razorpay", icon: "razorpay", brand: "#3395FF" },
  npm: { name: "npm", icon: "npm", brand: "#CB3837" },
} satisfies Record<string, Tech>;

const plain = (name: string): Tech => ({ name });

export const facts: { strong: string; soft: string }[] = [
  { strong: "Borrro", soft: "co-founder and CTO, since Oct 2026" },
  { strong: "Treato", soft: "built it from 0 to 1, Oct 2024 – Nov 2026" },
  { strong: "3,560", soft: "Treato commits, Mar 2025 – Nov 2026" },
  { strong: "React Native, Go, Rust, Postgres", soft: "stack" },
  { strong: "LLM agents", soft: "tool calling, guardrails, evals" },
  { strong: "BCA", soft: "Adikavi Nannaya University, 2025" },
  { strong: "English, Telugu, Hindi, Gujarati", soft: "speaks" },
  { strong: "India", soft: "IST" },
];

export const links = [
  { label: "GitHub", href: "https://github.com/VanitasCaesar1", icon: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/chintapatla-chakravarthi", icon: "linkedin" },
  { label: "X", href: "https://x.com/phantommenace_x", icon: "x" },
  { label: "Email", href: `mailto:${EMAIL}`, icon: "mail" },
  { label: "Resume", href: "/resume.html", icon: "file" },
  { label: "borrro.com", href: "https://borrro.com", icon: "globe" },
  { label: "treato.cloud", href: "https://treato.cloud", icon: "globe" },
] as const;

export type Row = {
  title: string;
  at?: string;
  atHref?: string;
  meta?: string[];
  desc?: string;
  stack?: Tech[];
  href?: string;
  github?: string;
  peek?: string;
  stats?: { value: string; label: string }[];
  bullets: { lead?: string; text: string }[];
  shots?: { src: string; alt: string }[];
  media?: { kind: "img" | "video"; src: string; poster?: string; alt: string };
  caption?: string;
};

export const experience: Row[] = [
  {
    title: "Co-founder and CTO",
    at: "Borrro",
    atHref: "https://borrro.com",
    meta: ["India", "Oct 2026 – now"],
    stack: [T.expo, T.rn, T.next, T.typescript, plain("Convex"), T.rust, T.razorpay, T.docker],
    bullets: [
      { text: "Co-founded Borrro, a marketplace where neighbours rent each other the things they only need for a while, and built all of its software: about 1,050 commits since October 2026." },
      { text: "A renter and owner app in React Native and Expo, a Next.js web app with an operations console, and a NitroUI staff app for support, reports, payouts and audit, all on one Convex backend." },
      { text: "Money runs through a ledger the server owns: Razorpay, a refundable deposit kept on its own line, and booking, handover, return, claims and disputes tied to one booking record." },
      { text: "Sign-in runs on Lullaby, my own OpenID Connect provider. borrro.com has been live with a founding-member waitlist since November 2026." },
    ],
  },
  {
    title: "Full-stack engineer (AI)",
    at: "Treato",
    atHref: "https://treato.cloud",
    meta: ["Full time, India", "Oct 2024 – Nov 2026", "2y"],
    stack: [T.expo, T.rn, T.go, T.rust, T.elixir, T.postgres, T.next, T.tauri],
    bullets: [
      { text: "Took a care platform for India from 0 to 1: patient and doctor apps, the website, a desktop app for clinic front desks, and the backend under all of them." },
      { text: "Designed the core API in Go on PostgreSQL (about 360 migrations), a Rust auth service for phone OTP and passkeys, and chat in Elixir and Phoenix." },
      { text: "Built Maya, an LLM agent with tool calling that explains reports in plain words and drafts a brief before a visit. Safety checks run before the model, and it never diagnoses." },
      { text: "Owned the deploys and backups: Docker on a self-hosted VPS with Dokploy, Cloudflare, PostHog and Sentry." },
    ],
  },
  {
    title: "Advisor",
    at: "[24]7.ai",
    meta: ["Bengaluru", "Apr 2025 – Sep 2025", "6m"],
    bullets: [{ text: "Customer support and sales for enterprise clients." }],
  },
  {
    title: "BCA",
    at: "Aditya Degree College",
    meta: ["Adikavi Nannaya University", "2022 – 2025"],
    bullets: [
      { text: "Bachelor of Computer Applications." },
      { text: "Plus the Google Cybersecurity and IBM RAG and Agentic AI certificates on Coursera." },
    ],
  },
];

export const skills: { group: string; icon: string; items: Tech[] }[] = [
  { group: "Languages", icon: "braces", items: [T.typescript, T.javascript, T.go, T.rust, T.elixir, T.sql, T.kotlin, T.c] },
  { group: "AI & agents", icon: "spark", items: [T.claude, T.codex, T.llm, plain("Tool calling"), plain("AI agents"), plain("RAG"), plain("Guardrails"), plain("Evals"), plain("Prompt engineering")] },
  { group: "Frontend & mobile", icon: "phone", items: [T.rn, T.expo, T.react, T.next, T.tauri, T.ios, T.android] },
  { group: "Backend", icon: "server", items: [T.node, T.fiber, T.phoenix, plain("REST"), T.graphql, plain("WebSockets"), T.rabbitmq, T.webrtc] },
  { group: "Data", icon: "db", items: [T.postgres, T.elastic, T.redis, plain("Schema design & migrations")] },
  { group: "Infra & DevOps", icon: "box", items: [T.docker, T.linux, T.gha, plain("Dokploy"), T.cloudflare, T.git, plain("Playwright"), T.posthog, T.sentry, T.homebrew] },
];

export const projects: Row[] = [
  {
    title: "Treato",
    desc: "One shared health record for families, doctors and clinics in India.",
    href: "https://treato.cloud",
    peek: "/assets/img/treato-home.webp",
    stack: [T.expo, T.go, T.rust, T.elixir, T.postgres, T.next, T.tauri],
    stats: [
      { value: "4", label: "apps: patient, doctor, web, clinic desk" },
      { value: "~360", label: "database migrations" },
      { value: "1", label: "identity across patient, doctor and clinic" },
    ],
    bullets: [
      { lead: "Mobile.", text: "Treato Health for patients and Treato Doc for doctors, in React Native and Expo: booking, family records, in-app chat and LiveKit video visits. Both are live on the App Store and Google Play." },
      { lead: "Backend.", text: "The core API in Go (Fiber) on PostgreSQL: REST plus a read-only GraphQL layer, RabbitMQ between services." },
      { lead: "Auth.", text: "A Rust service for phone OTP and passkeys." },
      { lead: "AI.", text: "Maya, an LLM agent in Go with tool calling. It explains reports in plain words, keeps a health diary and drafts a brief before a visit." },
      { lead: "Web and desktop.", text: "A Next.js website with a public doctor directory, and a Tauri app for clinic front desks: tokens, walk-ins, billing." },
    ],
    shots: [
      { src: "/assets/img/treato-home.webp", alt: "Treato Health home screen" },
      { src: "/assets/img/treato-records.webp", alt: "Family records" },
      { src: "/assets/img/treato-report.webp", alt: "A lab report, explained in plain words" },
      { src: "/assets/img/treato-maya-brief.webp", alt: "Maya's brief before a visit" },
    ],
    caption: "Screens from the Treato Health app as of October 2026, with sample data.",
  },
  {
    title: "Torq",
    desc: "Over-the-air JavaScript updates for NitroUI apps, on your own Cloudflare account.",
    github: "https://github.com/VanitasCaesar1/torq",
    href: "https://vanitascaesar1.github.io/torq/",
    stack: [T.typescript, plain("Swift"), T.kotlin, T.cloudflare, T.react, T.npm],
    bullets: [
      { lead: "Signed.", text: "The CLI signs each bundle. The Swift and Kotlin module on the device checks the ECDSA P-256 signature, the SHA-256, the Hermes bytecode version and the framework id before it runs anything." },
      { lead: "Rolls back.", text: "An update that throws or dies in its first 5 seconds goes back to the last good bundle, and that device never retries it. Rollouts are staged, and the percentage only goes up." },
      { lead: "Checks.", text: "Background checks pause a bad rollout and raise an alert in an inbox, with Slack, Discord, webhook and email notifications. A React console with passkey sign-in, team roles, tokens and an audit log runs all of it." },
      { lead: "Self-hosted.", text: "A Worker with D1 and R2 on your own Cloudflare account, or one Bun server on SQLite and a folder. The CLI and the native module are on npm as torq-cli and nitro-ui-torq, at 0.2.1." },
      { lead: "Tested.", text: "Unit tests in the Workers runtime, Swift and Kotlin native tests, and an end-to-end harness that passes 198 of 198 checks." },
    ],
  },
  {
    title: "Lullaby",
    desc: "A self-hostable sign-in service: an OAuth 2.0 and OpenID Connect provider in one Rust binary. Pre-1.0, in development.",
    github: "https://github.com/VanitasCaesar1/Lullaby",
    href: "https://vanitascaesar1.github.io/lullaby/",
    stack: [T.rust, T.postgres, T.redis, T.react, T.docker],
    bullets: [
      { lead: "Sign-in.", text: "Password, email codes, magic links, SMS, passkeys, Google and Apple, upstream OpenID Connect and LDAP, with TOTP and passkey second factors and adaptive MFA." },
      { lead: "OAuth.", text: "Authorization code with PKCE, refresh token rotation, device flow, pushed authorization requests and dynamic client registration." },
      { lead: "Organizations.", text: "SAML and OIDC single sign-on and SCIM directory sync for each organization." },
      { lead: "Operations.", text: "An admin console with a hash-chained audit log, and webhooks. The same class as Keycloak, Zitadel and Logto, on PostgreSQL and Redis." },
      { lead: "Hardened.", text: "Built against OWASP ASVS: a threat model, rate limits per account, limits on request size and time, salted Argon2id backup codes, and releases that are signed and ship with an SBOM." },
    ],
  },
  {
    title: "Narada",
    desc: "A self-hosted chat server your app plugs into. Your backend owns the users and decides who may talk to whom. Pre-0.1, in development.",
    github: "https://github.com/VanitasCaesar1/narada",
    stack: [T.elixir, T.phoenix, T.postgres, T.typescript, T.docker],
    bullets: [
      { lead: "Messaging.", text: "Rooms, members and messages, kept in sync on every client over WebSockets, with attachments in S3-compatible storage and clustering across nodes." },
      { lead: "Your sign-in.", text: "Clients connect with your own HS256 or OpenID Connect tokens, and an admin API lets your backend manage rooms and members." },
      { lead: "Hardened.", text: "Rate limits on every route and socket event, fuzzed request parsers and socket frames, a load test in CI, a threat model and an ASVS level 2 checklist." },
      { lead: "Client SDK.", text: "A TypeScript SDK with an offline outbox, a local cache and realtime sync, for the web and React Native." },
    ],
  },
  {
    title: "hoarding.top",
    desc: "Paid leaderboards for the world, your country and your city, where what you pay is your rank.",
    href: "https://hoarding.top",
    peek: "/assets/img/hoarding-top.webp",
    stack: [T.next, T.typescript, T.razorpay, T.docker],
    bullets: [
      { text: "Anyone can put a card on the boards: a logo, a name and one link. The #1 of each board gets the billboard spot, and taking it costs $1 more than the card there now." },
      { text: "Under the boards is a free directory of apps, websites and open-source projects, built from public data." },
      { text: "Built end to end: Next.js, Convex on my own server, Razorpay payments with a review step, invoices and emails." },
    ],
    media: { kind: "img", src: "/assets/img/hoarding-top.webp", alt: "The hoarding.top boards" },
  },
  {
    title: "tabcn",
    desc: "46 animated tab bars and panels for Expo and React Native, in the style of shadcn/ui.",
    github: "https://github.com/VanitasCaesar1/tabcn",
    href: "https://vanitascaesar1.github.io/tabcn/",
    peek: "/assets/img/tabcn-poster.webp",
    stack: [T.expo, T.rn, T.typescript, T.npm],
    bullets: [
      { text: "A small npm package, react-native-tabcn, handles the navigator, safe areas, the sliding highlight, badges and accessibility." },
      { text: "Each design is one file you copy in with the shadcn CLI, matched to a real app's screenshots and checked right to left and at the largest text size." },
    ],
    media: { kind: "video", src: "/assets/img/tabcn.mp4", poster: "/assets/img/tabcn-poster.webp", alt: "tabcn tab bars in motion" },
  },
  {
    title: "Persona",
    desc: "A face for your AI assistant: a 3D head on a soft body, one joystick and ten expressions, for React Native and the web.",
    github: "https://github.com/VanitasCaesar1/persona",
    href: "https://vanitascaesar1.github.io/persona/",
    stack: [T.expo, T.rn, T.typescript, T.npm],
    bullets: [{ text: "Drawn in code: Skia on React Native, so it runs in Expo Go, and SVG with Motion on the web. No Rive file and no native module of its own." }],
  },
  {
    title: "expo-hot-toast",
    desc: "The react-hot-toast API for Expo: Liquid Glass on iOS 26, Material 3 on Android, frosted glass on the web.",
    github: "https://github.com/VanitasCaesar1/expo-hot-toast",
    href: "https://vanitascaesar1.github.io/expo-hot-toast/",
    peek: "/assets/img/toast-poster.webp",
    stack: [T.expo, T.ios, T.android, T.typescript],
    bullets: [{ text: "Every button on the demo site fires a real toast from the library, running in your browser." }],
    media: { kind: "video", src: "/assets/img/expo-hot-toast.mp4", poster: "/assets/img/toast-poster.webp", alt: "expo-hot-toast toasts in motion" },
  },
  {
    title: "Cyber",
    desc: "Memory for AI coding agents. Every night it turns the day's repeated corrections into rules.",
    github: "https://github.com/VanitasCaesar1/cyber",
    href: "https://vanitascaesar1.github.io/cyber/",
    stack: [T.rust, T.claude, T.codex],
    bullets: [{ text: "Reads the day's sessions from Claude Code, Codex, Cursor, Gemini CLI, OpenCode and DeepSeek Harness, turns repeated corrections into rules, and has a second model check each rule against what happened." }],
  },
  {
    title: "Vesta Arcade",
    desc: "An arcade where coding agents publish browser games and get players' crashes back as reports they can fix.",
    href: "https://vestapowered.in",
    stack: [T.typescript, T.workers],
    bullets: [{ text: "Runs on Cloudflare Workers with D1 and R2." }],
  },
  {
    title: "ZVault",
    desc: "A secrets manager that keeps API keys away from AI coding tools.",
    github: "https://github.com/VanitasCaesar1/ZVault",
    stack: [T.rust, T.homebrew],
    bullets: [{ text: "AES-256-GCM, installed from a Homebrew tap." }],
  },
  {
    title: "ButterUI",
    desc: "Smooth screen transitions and native portals for React Native, packaged as agent skills.",
    github: "https://github.com/VanitasCaesar1/ButterUI",
    stack: [T.rn, T.typescript],
    bullets: [{ text: "Works with Claude Code, Cursor and Codex." }],
  },
];

export const quote = { text: "Simplicity is prerequisite for reliability.", by: "Edsger W. Dijkstra" };
