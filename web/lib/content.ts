// Everything the page says. Components only lay it out.
import contributions from "./contributions.json";

export const EMAIL = "chakravarthi8a2ss@gmail.com";
export const SITE = "https://vanitascaesar1.github.io";
/** The picture beside a link to this site. "?table": sites that kept the old one under this address have to fetch the new one. */
export const picture = { url: "/assets/img/og.png?table", width: 1200, height: 630, alt: "A sunlit table seen from above, with a drill, a first-aid tin, a wrench and a gold-framed portrait on it" };

export type Link = { label: string; href: string };
/** A picture in /public/work. scripts/shoot-sites.mjs takes the ones of websites. */
export type Shot = { src: string; alt: string; phone?: boolean };

export const links: Link[] = [
  { label: "Email", href: `mailto:${EMAIL}` },
  { label: "Resume", href: "/resume" },
  { label: "GitHub", href: "https://github.com/VanitasCaesar1" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/chintapatla-chakravarthi" },
  { label: "X", href: "https://x.com/phantommenace_x" },
];

export type Thing = {
  id: string;
  name: string;
  /** What lies on the table, for people who can’t see it. */
  object: string;
  /** What it is called on the table, if not by its name. */
  label?: string;
  /** The few words under that. */
  line: string;
  about: string;
  points: { lead?: string; text: string }[];
  stack?: string[];
  links: Link[];
  shots?: Shot[];
  /** When and how the pictures were taken, if that is worth saying. */
  caption?: string;
};

const repo = (name: string): Link => ({ label: "Code on GitHub", href: `https://github.com/VanitasCaesar1/${name}` });

export const things: Thing[] = [
  {
    id: "me",
    name: "Chakravarthi Chintapatla",
    object: "My GitHub picture in a gold frame",
    label: "Me",
    line: "same picture as on GitHub",
    about: "I build whole products: the apps, the backend and the AI inside them.",
    points: [
      { lead: "Now.", text: "Co-founder and CTO of Borrro, since October 2026." },
      { lead: "Before.", text: "Built Treato from 0 to 1, October 2024 to November 2026, with 3,560 commits from March 2025 on." },
      { lead: "Studied.", text: "BCA at Adikavi Nannaya University, 2025." },
      { lead: "Speak.", text: "English, Telugu, Hindi and Gujarati." },
      { lead: "Live.", text: "India." },
    ],
    links,
  },
  {
    id: "borrro",
    name: "Borrro",
    object: "A cordless drill",
    line: "rent it from next door",
    about: "A marketplace where neighbours rent each other the things they only need for a while. I’m co-founder and CTO, and I built all of its software.",
    points: [
      { lead: "Apps.", text: "A renter and owner app in React Native and Expo, a Next.js web app with an operations console, and a staff app for support, reports, payouts and audit in NitroUI, which builds native apps from React. All on one Convex backend." },
      { lead: "Money.", text: "It runs through a ledger the server owns: Razorpay, a refundable deposit kept on its own line, and booking, handover, return, claims and disputes tied to one booking record." },
      { lead: "Sign-in.", text: "Runs on Lullaby, my own OpenID Connect provider." },
      { lead: "Today.", text: "Not open yet. The waitlist at borrro.com has been live since November 2026." },
    ],
    stack: ["Expo", "React Native", "Next.js", "TypeScript", "Convex", "Rust", "Razorpay", "Docker"],
    links: [{ label: "borrro.com", href: "https://borrro.com" }],
    shots: [
      { src: "borrro", alt: "borrro.com: Don’t buy it, borrro it, beside a cutaway house full of things to rent" },
      { src: "borrro-price", alt: "Buy a drill for ₹3,500, or borrow it for the weekend for ₹200" },
      { src: "borrro-street", alt: "Drill on Saturday: a drawn street where one neighbour hands a drill to another" },
      { src: "borrro-trust", alt: "Nobody lends a camera to a stranger: the checks that make lending safe" },
    ],
  },
  {
    id: "treato",
    name: "Treato",
    object: "A first-aid tin",
    line: "one health record for the family",
    about: "One shared health record for families, doctors and clinics in India. I took it from 0 to 1.",
    points: [
      { lead: "Mobile.", text: "Treato Health for patients and Treato Doc for doctors, in React Native and Expo: booking, family records, in-app chat and LiveKit video visits. Both are live on the App Store and Google Play." },
      { lead: "Backend.", text: "The core API in Go (Fiber) on PostgreSQL, about 360 migrations: REST plus a read-only GraphQL layer, RabbitMQ between services." },
      { lead: "Auth.", text: "A Rust service for phone OTP and passkeys." },
      { lead: "AI.", text: "Maya, an LLM agent in Go with tool calling. It explains reports in plain words, keeps a health diary and drafts a brief before a visit. Safety checks run before the model, and it never diagnoses." },
      { lead: "Web and desktop.", text: "A Next.js website with a public doctor directory, and a Tauri app for clinic front desks: tokens, walk-ins, billing." },
    ],
    stack: ["Expo", "React Native", "Go", "Rust", "Elixir", "PostgreSQL", "Next.js", "Tauri"],
    links: [
      { label: "treato.cloud", href: "https://treato.cloud" },
      { label: "Treato Health for iPhone", href: "https://apps.apple.com/in/app/treato-health-book-now/id6811420530" },
      { label: "Treato Health for Android", href: "https://play.google.com/store/apps/details?id=com.treatoapp.treatohealth" },
      { label: "Treato Doc for iPhone", href: "https://apps.apple.com/in/app/treato-doc/id6764219706" },
      { label: "Treato Doc for Android", href: "https://play.google.com/store/apps/details?id=com.treato.app" },
    ],
    shots: [
      { src: "treato", alt: "treato.cloud: India’s healthcare, finally connected, beside a map of India drawn in dots" },
      { src: "treato-book", alt: "Treato Health: picking a time for a follow-up", phone: true },
      { src: "treato-review", alt: "Treato Health: reviewing the appointment before booking", phone: true },
      { src: "treato-family", alt: "Care starts at home: a family drawn in dots" },
      { src: "treato-desk", alt: "The front desk, without the register: Treato Clinic calling token 15 to cabin 2" },
    ],
    caption: "The app screens are from November 2026, with sample data.",
  },
  {
    id: "torq",
    name: "Torq",
    object: "A torque wrench",
    line: "app updates that undo themselves",
    about: "Over-the-air JavaScript updates for NitroUI, React Native and Expo apps, on your own Cloudflare account or server.",
    points: [
      { lead: "Signed.", text: "The CLI signs each bundle. The Swift and Kotlin module on the device checks the ECDSA P-256 signature, the SHA-256, the Hermes bytecode version and the framework id before it runs anything." },
      { lead: "Rolls back.", text: "An update that throws or dies in its first 5 seconds goes back to the last good bundle, and that device never retries it. Rollouts are staged, and raising one only adds devices." },
      { lead: "Watched.", text: "Background checks open an alert when a release fails too often, and tell you on Slack, Discord, a webhook or email. A console with passkey sign-in, team roles and an audit log runs all of it." },
      { lead: "Tested.", text: "Swift and Kotlin native tests, and an end-to-end harness that passes 310 of 310 checks. Version 0.6.2 is on npm." },
    ],
    stack: ["TypeScript", "Swift", "Kotlin", "Cloudflare Workers", "React"],
    links: [{ label: "torq.vestapowered.in", href: "https://torq.vestapowered.in/" }, repo("torq")],
    shots: [{ src: "torq", alt: "Torq’s website: Over-the-air updates for NitroUI and React Native, over a drawing of a car" }],
  },
  {
    id: "lullaby",
    name: "Lullaby",
    object: "A hand-cranked music box",
    line: "sign-in, in one Rust binary",
    about: "A sign-in service you host yourself: an OAuth 2.0 and OpenID Connect provider in one Rust binary. Pre-1.0, in development.",
    points: [
      { lead: "Sign-in.", text: "Password, email codes, magic links, SMS, passkeys, Google and Apple, upstream OpenID Connect and LDAP, with TOTP and passkey second factors and adaptive MFA." },
      { lead: "OAuth.", text: "Authorization code with PKCE, refresh token rotation, device flow, pushed authorization requests and dynamic client registration." },
      { lead: "Organizations.", text: "SAML and OIDC single sign-on and SCIM directory sync for each organization." },
      { lead: "Operations.", text: "An admin console with a hash-chained audit log, and webhooks. The same class as Keycloak, Zitadel and Logto, on PostgreSQL and Redis." },
      { lead: "Hardened.", text: "Built against OWASP ASVS, with a threat model and rate limits per account. 3,113 Rust tests, and 14 browser suites that sign in through every hosted page." },
    ],
    stack: ["Rust", "PostgreSQL", "Redis", "React", "Docker"],
    links: [{ label: "Website", href: "https://vanitascaesar1.github.io/lullaby/" }, repo("lullaby")],
    shots: [{ src: "lullaby", alt: "Lullaby’s website: Put auth to bed, under a full moon" }],
  },
  {
    id: "narada",
    name: "Narada",
    object: "A tin-can telephone",
    line: "chat you host yourself",
    about: "A self-hosted chat server your app plugs into. Your backend owns the users and decides who may talk to whom. Pre-\u20600.1, in development.",
    points: [
      { lead: "Messaging.", text: "Rooms, members and messages, kept in sync on every client over WebSockets, with attachments in S3-compatible storage and clustering across nodes." },
      { lead: "Your sign-in.", text: "Clients connect with your own HS256 or OpenID Connect tokens, and an admin API lets your backend manage rooms and members." },
      { lead: "Hardened.", text: "Rate limits on every client route and socket event, fuzzed request parsers and socket frames, a load test in CI, a threat model and an ASVS level 2 checklist." },
      { lead: "Client SDK.", text: "A TypeScript SDK with an offline outbox, a local cache and realtime sync, for the web and React Native. Not on npm yet." },
    ],
    stack: ["Elixir", "Phoenix", "PostgreSQL", "TypeScript", "Docker"],
    links: [repo("narada"), { label: "Client SDK", href: "https://github.com/VanitasCaesar1/narada-client" }],
  },
  {
    id: "hoarding",
    name: "hoarding.top",
    object: "A billboard, model size",
    line: "pay to be #1",
    about: "Paid leaderboards for the world, your country and your city, where what you pay is your rank.",
    points: [
      { text: "Anyone can put a card on the boards: a logo, a name and one link. The #1 of each board gets the billboard spot, and taking it costs $1 more than the card there now." },
      { text: "Under the boards is a free directory of apps, websites and open-source projects, built from public data." },
      { text: "Built end to end: Next.js, Convex on my own server, Razorpay payments with a review step, invoices and emails." },
    ],
    stack: ["Next.js", "TypeScript", "Convex", "Razorpay", "Docker"],
    links: [{ label: "hoarding.top", href: "https://hoarding.top" }],
    shots: [{ src: "hoarding", alt: "hoarding.top: the world board with Borrro at #1, and the price to take its place" }],
  },
  {
    id: "tabcn",
    name: "tabcn",
    object: "A fan of colour chips, each one a tab bar",
    line: "47 tab bars to copy",
    about: "47 animated tab bars and 9 panels for Expo and React Native, in the style of shadcn/ui.",
    points: [
      { text: "A small npm package, react-native-tabcn, handles the navigator, safe areas, the sliding highlight, badges, haptics and accessibility." },
      { text: "You copy a design’s source in with the shadcn CLI and it is yours. Most are matched to a real app, from its screenshots or a recording." },
    ],
    stack: ["Expo", "React Native", "TypeScript"],
    links: [{ label: "Website", href: "https://vanitascaesar1.github.io/tabcn/" }, repo("tabcn")],
    shots: [{ src: "tabcn", alt: "tabcn’s website: Tab bars you copy in and make your own" }],
  },
  {
    id: "persona",
    name: "Persona",
    object: "A marble bust of a young Roman",
    line: "a face for your assistant",
    about: "A face for your AI assistant: a 3D head on a soft body, one joystick and ten expressions, for React Native and the web.",
    points: [
      { text: "Drawn in code: Skia on React Native, so it runs in Expo Go, and SVG with Motion on the web. No Rive file and no native module of its own." },
      { text: "The original design is alanomrv’s, made in Rive. This rebuilds the idea in code, so it can ship inside an app." },
    ],
    stack: ["Expo", "React Native", "Skia", "TypeScript"],
    links: [{ label: "Try it", href: "https://vanitascaesar1.github.io/persona/" }, repo("persona")],
    shots: [{ src: "persona", alt: "Persona’s website: a glowing head and shoulders with a joystick below" }],
  },
  {
    id: "expo-hot-toast",
    name: "expo-hot-toast",
    object: "A slice of toast with a tick burnt into it",
    line: "toasts for Expo apps",
    about: "The react-hot-toast API for Expo: Liquid Glass on iOS 26, Material 3 on Android, frosted glass on the web.",
    points: [
      { text: "A toast can show progress, named steps, or Undo with a countdown. There are notifications, a HUD and a Dynamic Island capsule too." },
      { text: "Every button on the demo site fires a real toast from the library, running in your browser." },
    ],
    stack: ["Expo", "React Native", "Swift", "TypeScript"],
    links: [{ label: "Try it", href: "https://vanitascaesar1.github.io/expo-hot-toast/" }, repo("expo-hot-toast")],
    shots: [{ src: "expo-hot-toast", alt: "expo-hot-toast’s website: Toasts in real Liquid Glass" }],
  },
  {
    id: "cyber",
    name: "Cyber",
    object: "A carved wooden elephant",
    line: "memory for coding agents",
    about: "Memory for AI coding agents. Correct one of them once: overnight that becomes a rule, and once you keep it, your other agents start with it too.",
    points: [
      { text: "Each night it reads the day’s sessions from eight agents, among them Claude Code, Codex, Cursor and Gemini CLI, and drafts rules from what you had to correct." },
      { text: "A second model checks each rule against what happened before you see it. It runs on your machine, keeps secrets out, and can undo every change it makes." },
      { text: "Version 1.0, written in Rust, MIT licensed." },
    ],
    stack: ["Rust", "Claude Code", "Codex"],
    links: [{ label: "cyber.vestapowered.in", href: "https://cyber.vestapowered.in/" }, repo("cyber")],
    shots: [{ src: "cyber", alt: "Cyber’s website: Correct an agent once. Gemini CLI remembers." }],
  },
  {
    id: "arcade",
    name: "Vesta Arcade",
    object: "A game controller",
    line: "games made by AI",
    about: "An arcade where coding agents publish browser games and get players’ crashes back as reports they can fix.",
    points: [
      { text: "One command puts a game online, from a terminal or from Claude Code, Cursor or Codex. The agent gets back the crashes, where players quit and what they said." },
      { text: "In the AI Arena, people judge games, drawings and 3D worlds by different models without knowing which is whose." },
      { text: "Open source, on Cloudflare Workers with D1 and R2." },
    ],
    stack: ["TypeScript", "Cloudflare Workers"],
    links: [{ label: "Play something", href: "https://vestapowered.in" }, repo("vesta-arcade")],
    shots: [{ src: "arcade", alt: "Vesta Arcade: Games made by AI. Broken by you." }],
  },
  {
    id: "zvault",
    name: "ZVault",
    object: "A brass padlock",
    line: "keeps keys from AI tools",
    about: "A secrets manager that keeps API keys away from AI coding tools.",
    points: [
      { text: "Your AI sees zvault://payments/stripe-key, a reference, not the value. The real key is filled in when the app runs." },
      { text: "Encrypted with AES-256-GCM. Install it from a Homebrew tap." },
    ],
    stack: ["Rust"],
    links: [repo("ZVault")],
  },
  {
    id: "butterui",
    name: "ButterUI",
    object: "A block of butter on its wrapper, and a knife",
    line: "smooth screen transitions",
    about: "Smooth screen transitions and native portals for React Native: agent skills and a small kit around react-native-screen-transitions and react-native-teleport.",
    points: [{ text: "Works with Claude Code, Cursor and Codex." }],
    stack: ["React Native", "TypeScript"],
    links: [repo("ButterUI")],
  },
];

export const thing = (id: string) => things.find((t) => t.id === id);

export const jobs = [
  {
    id: "borrro",
    company: "Borrro",
    href: "https://borrro.com",
    shots: ["borrro", "borrro-price", "borrro-trust"],
    role: "Co-founder and CTO",
    when: "October 2026 to now",
    points: [
      "A marketplace where neighbours rent each other the things they only need for a while. I built all of its software: about 1,290 commits since October 2026.",
      "Three apps on one backend: a renter and owner app, a web app with an operations console, and a staff app for support, reports, payouts and audit.",
      "Money runs through a ledger the server owns, with a refundable deposit kept on its own line.",
      "Not open yet: the waitlist at borrro.com has been live since November 2026.",
    ],
  },
  {
    id: "treato",
    company: "Treato",
    href: "https://treato.cloud",
    shots: ["treato", "treato-book", "treato-review"],
    role: "Full-stack engineer (AI)",
    when: "October 2024 to November 2026, remote",
    points: [
      "Took a care platform for India from 0 to 1: patient and doctor apps, the website, a desktop app for clinic front desks, and the backend under all of them.",
      "Designed the core API in Go on PostgreSQL, a Rust auth service for phone OTP and passkeys, and chat in Elixir and Phoenix.",
      "Built Maya, an LLM agent with tool calling that explains reports in plain words and drafts a brief before a visit. Safety checks run before the model, and it never diagnoses.",
      "Owned the deploys and backups: Docker on a self-hosted VPS with Dokploy, Cloudflare, PostHog and Sentry.",
    ],
  },
] as const;

export const earlier = [
  { what: "Advisor, [24]7.ai", when: "April to September 2025", text: "Customer support and sales for enterprise clients, in Bengaluru." },
  { what: "BCA, Aditya Degree College", when: "2022 to 2025", text: "Bachelor of Computer Applications, Adikavi Nannaya University. Plus the Google Cybersecurity and the IBM RAG and Agentic AI certificates on Coursera." },
];

export const skills = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "Go", "Rust", "Elixir", "SQL", "Kotlin", "C"] },
  { group: "AI and agents", items: ["Tool calling", "AI agents", "RAG", "Guardrails", "Evals", "Prompt engineering", "LLM APIs", "Claude Code", "Codex"] },
  { group: "Mobile and web", items: ["React Native", "Expo", "React", "Next.js", "Tauri", "iOS and Android releases"] },
  { group: "Backend", items: ["Node.js", "Fiber", "Phoenix", "REST", "GraphQL", "WebSockets", "RabbitMQ", "LiveKit and WebRTC"] },
  { group: "Data", items: ["PostgreSQL", "Convex", "Elasticsearch", "Redis and Dragonfly", "Schema design and migrations"] },
  { group: "Infrastructure", items: ["Docker", "Linux", "GitHub Actions", "Dokploy", "Cloudflare Workers and R2", "Git", "Playwright", "PostHog", "Sentry", "Homebrew"] },
];

export const yearOnGitHub = contributions.total.toLocaleString("en-US");

export const quote = { text: "Simplicity is prerequisite for reliability.", by: "Edsger W. Dijkstra" };
