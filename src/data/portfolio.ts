import type { RoleTiming } from "@/lib/tenure";

export type Metric = { k: string; v: string };

export type RepoRef = { label: string; url: string };

export type ProjectStatus =
  | "Live"
  | "In Service"
  | "In Development"
  | "Closed Beta"
  | "Paused"
  | "Archived";

/** A figure shown in the body of a project page. */
export type Figure = {
  src: string;
  /** Poster frame; set it only when `src` is a video. */
  poster?: string;
  alt: string;
  caption?: string;
};

export type IndexProject = {
  title: string;
  slug?: string;
  tagline: string;
  year: string;
  status: ProjectStatus;
  tech: string[];
  /** Three short points; required to be featured on the home page. */
  bullets?: string[];
  image?: string;
  /** What the image shows, for screen readers. */
  imageAlt?: string;
  imageCredit?: string;
  video?: string;
  poster?: string;
  figures?: Figure[];
  link?: string;
  /** Button text for `link`; defaults to "Visit live". */
  linkLabel?: string;
  linkNote?: string;
  repo?: string;
  repos?: RepoRef[];
  metrics?: Metric[];
  overview?: string;
  detailBullets?: string[];
  /** Meta description, at most 160 characters. Falls back to the tagline. */
  seoDescription?: string;
};

export type FeaturedProject = IndexProject & { slug: string; bullets: string[] };

export type AnyProject = FeaturedProject | (IndexProject & { slug: string });

export function getProjectBySlug(slug: string): AnyProject | undefined {
  const featured = PORTFOLIO.featured.find((p) => p.slug === slug);
  if (featured) return featured;
  const indexed = PORTFOLIO.projects.find(
    (p): p is IndexProject & { slug: string } => p.slug === slug,
  );
  return indexed;
}

export function getAllProjectSlugs(): string[] {
  return [
    ...PORTFOLIO.featured.map((p) => p.slug),
    ...PORTFOLIO.projects
      .filter((p): p is IndexProject & { slug: string } => Boolean(p.slug))
      .map((p) => p.slug),
  ];
}

export type Experience = RoleTiming & {
  title: string;
  org: string;
  /** Organization site, used by structured data. */
  url?: string;
  location: string;
  /** Omit for a typographic monogram. */
  logo?: string;
  bullets: string[];
  skills: string[];
};

export type Education = {
  school: string;
  degree: string;
  period: string;
  location: string;
  logo?: string;
  coursework: string[];
};

export type NowItem = { what: string; where: string };

export type Note = {
  title: string;
  date: string;
  tag: string;
  read: string;
  url?: string;
  description?: string;
  /** The one note shown large; the rest are listed. */
  lead?: boolean;
};

export type Portfolio = {
  name: string;
  role: string;
  tagline: string;
  location: string;
  /** Month the content was last reviewed, e.g. "December 2026". */
  updated: string;
  email: string;
  github: string;
  linkedin: string;
  /** Paragraphs after the date-aware first one, which `getProfile` supplies. */
  about: string[];
  featured: FeaturedProject[];
  projects: IndexProject[];
  experience: Experience[];
  education: Education;
  skills: Record<string, string[]>;
  notes: Note[];
};

export const PORTFOLIO: Portfolio = {
  name: "Gray Marshall",
  role: "Software Engineer",
  tagline: "Real-time & autonomous systems. Race-car telemetry. Production web platforms.",
  location: "Austin, TX",
  updated: "December 2026",
  email: "matthew.gray.marshall@gmail.com",
  github: "github.com/GrayM8",
  linkedin: "linkedin.com/in/graymarshall",
  about: [
    "At Longhorn Racing, I founded and lead the first autonomous driving program for UT Austin's Formula SAE EV team. I recruited a team of five and architected its ROS 2 driverless stack, spanning LiDAR cone detection, state estimation, path planning, and pure-pursuit control, along with a simulation-first pipeline for validating the software before it reaches hardware. Before that, I spent two years as a telemetry software engineer on the same team, co-building its telemetry system and owning the web tool and the in-car driver dashboard.",
    "I also co-founded Longhorn Sim Racing, where as CTO I built the web platform (Next.js, React, TypeScript) that handles member accounts, event registration, payments, and league standings for 170+ members.",
    "In 2026, I founded PitLane Systems to build broadcast software for sim racing leagues. Its first product, PitLane Director AC, lets a single operator run an entire race broadcast, and I was selected as a 2026 McCombs Entrepreneur Summer Fellow at UT Austin.",
    "Across all of it, I lead from the front — setting technical direction, building the teams and systems to deliver it, and shipping software that performs under pressure. Build • Lead • Ship.",
  ],
  featured: [
    {
      title: "Longhorn Sim Racing Platform",
      slug: "lsr",
      tagline: "Events, Membership & Competition Management Platform",
      year: "2025 — 2026",
      status: "Live",
      tech: [
        "Next.js 16",
        "TypeScript",
        "Prisma",
        "PostgreSQL",
        "Supabase",
        "Tailwind v4",
      ],
      bullets: [
        "Single self-serve platform for membership, events, race competitions, content, and merchandise — used day-to-day by the whole club.",
        "Race-condition-safe event registration with Postgres FOR UPDATE row locks and automatic FIFO waitlist promotion.",
        "Automated results ingestion turns uploaded sim race files into sessions, laps, results, driver statistics, and season standings.",
      ],
      overview:
        "A unified operations hub for Longhorn Sim Racing that replaced scattered spreadsheets and manual workflows with structured registration, officer-facing admin tools, and automated results processing — built as the system of record for membership, events, race competitions, content, and merchandise across the whole club.",
      detailBullets: [
        "Architected and shipped the platform end-to-end as a pnpm monorepo: Next.js 16 App Router with React Server Components, Prisma on PostgreSQL via Supabase, Supabase Auth with just-in-time user provisioning.",
        "Role-based authorization for officers, admins, and league drivers, enforced through a typed server-side guard layer (`requireUser()`, `requireRole()`, `requireOfficer()`).",
        "Event registration with database-level FOR UPDATE locking to prevent capacity race conditions, a FIFO waitlist with automatic promotion on cancellations, and officer-facing admin tooling for attendance, approvals, and audit logging.",
        "Automated race-results ingestion: uploaded sim results are parsed into sessions, participants, laps, and race events, with computation pipelines powering driver statistics, leaderboards, and season standings.",
        "Content layer (news posts, CMS pages) and a club merchandise storefront running under the same unified auth + role system.",
        "Engineering workflow ownership: pnpm monorepo tooling, Dockerized local Supabase stack, PR-gated CI (lint / typecheck / unit tests / build), and the CODEOWNERS-enforced Digital Platforms review flow.",
      ],
      image: "/assets/proj-lsr.png",
      link: "https://www.longhornsimracing.org",
      repo: "https://github.com/longhorn-sim-racing/lsr-monorepo",
      metrics: [
        { k: "members", v: "170+" },
        { k: "events", v: "50+" },
        { k: "cup seasons", v: "3" },
      ],
    },
    {
      title: "Formula SAE EV Telemetry System",
      slug: "fsae",
      tagline: "Distributed Real-Time Vehicle Telemetry & Analytics Platform",
      year: "2024 — 2026",
      status: "Live",
      tech: [
        "Next.js",
        "TypeScript",
        "Python",
        "Kafka",
        "PostgreSQL",
        "Grafana",
        "Protobuf",
      ],
      bullets: [
        "Multi-car distributed telemetry: on-car protobuf → MQTT → Kafka → Postgres, fed into live Grafana dashboards and a custom Next.js viewer tool.",
        "Owned the web viewer as its top contributor: NextAuth, Prisma, live Kafka + historical Postgres, Leaflet track maps, D3 / Chart.js / three.js plots.",
        "Co-built with the telemetry team: Rust daemons on the car sample 71 CAN packets (195 signals, up to 333 Hz) into 100 Hz protobuf snapshots, uplinked over cellular MQTT.",
      ],
      overview:
        "A distributed, multi-car telemetry platform for Longhorn Racing Electric's FSAE fleet: on-car protobuf emission over MQTT, Kafka streaming, multi-schema Postgres persistence, and live visualization via both Grafana and a custom Next.js viewer tool. Built alongside the rest of the telemetry team over two years; I owned the web tool and created the in-car driver dashboard before moving in July 2026 to found the team's autonomous program.",
      detailBullets: [
        "Co-built a multi-car telemetry platform spanning on-car protobuf emission, MQTT + Kafka streaming, multi-schema Postgres persistence, and live visualization via Grafana alongside a custom Next.js viewer, built as a team with other engineers owning the processor services and parts of the ingest layer.",
        "Owned the Next.js 15 viewer tool as its top contributor: NextAuth + Prisma, a kafkajs live consumer for realtime plots, historical Postgres queries, Leaflet track maps, D3 / Chart.js / three.js visualizations, and a drag-and-drop dashboard layout.",
        "Live viewer: streams about 190 channels from Kafka to the browser over Server-Sent Events at 20 Hz, with session replay, auth, and full mobile support for strategists and the driver.",
        "Live + retrospective dashboarding: realtime Grafana panels fed by a custom Kafka datasource plus retrospective Postgres-sourced dashboards for post-session analysis, 39 Grafana dashboards in all.",
        "Built for real track conditions: spotty trackside connectivity, high-frequency CAN data loads, and a team-built platform where other engineers own the processor services (lap timing, GPS classification, track mapping, GG-plot) and the build and deployment tooling that plug into the same Kafka + database layer.",
      ],
      image: "/assets/proj-telemetry.png",
      repos: [
        {
          label: "Monorepo",
          url: "https://github.com/LonghornRacingElectric/lhre-2026/tree/main",
        },
        {
          label: "Telemetry",
          url: "https://github.com/LonghornRacingElectric/lhre-2026/tree/main/telemtry",
        },
        {
          label: "Web Tool",
          url: "https://github.com/LonghornRacingElectric/lhre-2026/tree/main/telemtry/analysis/database/viewer_tool",
        },
      ],
      metrics: [
        { k: "signals", v: "195" },
        { k: "max rate", v: "333 Hz" },
        { k: "dashboards", v: "39" },
      ],
    },
    {
      title: "In-Vehicle Driver Dash System",
      slug: "dash",
      tagline: "Multi-Screen Real-Time Driver Display for the LHRE FSAE Car",
      year: "2025 — 2026",
      status: "Live",
      tech: ["React", "TypeScript", "Rust", "WebSockets", "MQTT", "CAN Bus", "Protobuf", "Real-Time"],
      bullets: [
        "Four-screen in-vehicle UI (Driving / Pit Diagnostic / Shutdown / Settings) cycled with an on-wheel button input — 800×480 target.",
        "Two data planes wired in lockstep — Rust `dashd` on-car forwards CAN signals over WebSocket, off-car compute publishes lap/energy values to typed MQTT topics.",
        "On-car renderer stays simple by design — anything that needs history (lap reconstruction, energy prediction, lap-delta-rate) is computed off-car and arrives over MQTT, leaving the dash as a stateless 30 Hz painter of last-known values.",
      ],
      overview:
        "A real-time in-vehicle driver display for Longhorn Racing Electric's FSAE car. Speed, SOC, pack temperature, lap delta + per-second delta rate, energy delta, brake bias, and driver-armable flags (traction control, regen) on a multi-screen UI that cycles Driving → Pit Diagnostic → Shutdown → Settings. Two data planes feed it: a Rust on-car backend (`dashd`) forwarding CAN over WebSocket, and a typed MQTT contract for off-car-computed lap and energy values. A built-in demo mode synthesizes the full data stream so the same dash runs off-car for development, presentation, and judging.",
      detailBullets: [
        "Multi-screen architecture (Driving / Pit Diagnostic / Shutdown / Settings) cycled with an on-wheel button input — same `DashContext` + data hooks back every screen, so screens compose cleanly without per-screen wiring.",
        "Driving screen tuned for one-glance reads: oversized speed digit, ±0.5 s/s lap-delta-rate bar pinned at the top, energy delta with decimal-point dead-center anchoring to stop digit jitter, bidirectional power bar split 20% regen / 80% drive, dual sidebar gauges for SOC and pack temperature with thermal color-shift at 50 °C.",
        "Dual data planes — Rust `dashd` on-car forwards CAN signals (speed, power, SOC, cell-top temp, shutdown circuit) over WebSocket; off-car compute publishes lap delta, energy delta, and laps-remaining to `lhre/dash/*` MQTT topics per a typed contract, with QoS 0 and a 5-second staleness fallback to `--` so the driver never sees frozen values.",
        "Wire format is one schema with two implementations — Rust serde structs in `dashd` (`CanData`, `MqttData`, `DashMessage`) carry explicit `#[serde(rename)]` annotations so JSON keys line up byte-for-byte with the TypeScript interfaces in `DashData.ts` on the renderer. The schema is the contract; no ad-hoc parsing on either side, and adding a field is one coordinated change across both files.",
        "On-car reliability layer — `dashd` resets the CAN frame to all-default after 3 seconds without a fresh `cand` snapshot (so unwired or absent signals render `--`), the WebSocket renderer auto-reconnects on every drop with infinite retries at 1 Hz, and a monotonic `seq` field persists across reconnects so the frontend can detect skips. The dash is built to fail to `--`, not to last-known values.",
        "Pit Diagnostic screen for pre-/post-session checks (APPS, BPPS, brake pressures front/rear, motor / inverter / coolant temps, pack max cell temp, wheel speeds, active faults) plus an alerts overlay that latches on high cell temp (>55 °C) and any shutdown-circuit fault.",
      ],
      image: "/assets/proj-dash.png",
      video: "/assets/proj-dash.mp4",
      repos: [
        {
          label: "Monorepo",
          url: "https://github.com/LonghornRacingElectric/lhre-2026/tree/main",
        },
        {
          label: "Dash Frontend",
          url: "https://github.com/LonghornRacingElectric/lhre-2026/tree/main/BEVO/dashd/frontend",
        },
        {
          label: "Dash Backend (Rust)",
          url: "https://github.com/LonghornRacingElectric/lhre-2026/tree/main/BEVO/dashd",
        },
      ],
      metrics: [
        { k: "screens", v: "4" },
        { k: "res", v: "800×480" },
        { k: "render", v: "30 Hz" },
      ],
    },
  ],
  projects: [
    {
      title: "Longhorn Racing Autonomous Platform",
      slug: "lhr-autonomy",
      tagline:
        "ROS 2 driverless stack and simulation-first testing for Longhorn Racing Electric's first autonomous program.",
      tech: ["ROS 2 Jazzy", "C++", "Python", "pybind11", "Gazebo Harmonic", "Jetson AGX Orin"],
      status: "In Development",
      year: "2026 — Present",
      image: "/assets/proj-autonomy.png",
      overview:
        "Longhorn Racing Electric's first driverless software, built to retrofit Orion, the team's electric FSAE car, to drive itself. I founded the program, recruited a team of five, and architected its ROS 2 driverless stack, spanning LiDAR cone detection, state estimation, path planning, and pure-pursuit control, along with a simulation-first pipeline for validating the software before it reaches hardware.",
      detailBullets: [
        "Founded and lead the program: recruited, interviewed, and onboarded five engineers across perception, state estimation, planning and control, simulation, and safety, and wrote the approved roadmap to retrofit Orion to drive itself.",
        "Architected a 22-package ROS 2 Jazzy driverless stack (32K lines of Python and C++, 38K lines of tests) and authored 82 of its 119 merged PRs: Euclidean-clustering LiDAR cone detection with camera color classification, EKF state estimation, Delaunay track building, 20 Hz adaptive-lookahead pure pursuit, a five-state FSAE mission state machine, and a safety supervisor.",
        "Leading the Python-to-C++ port: 7 core nodes now run on C++ cores bound through pybind11, checked against the Python originals by recorded-bag parity tests under ASan and TSan in CI.",
        "Simulation-first pipeline with Catmull-Rom procedural tracks, FOV-limited sensor simulation, and three swappable physics backends (kinematic, Gazebo Harmonic, and a Modelica vehicle-dynamics FMU) behind one ROS 2 topic surface, so the upper stack never knows which one is running.",
        "In simulation, the stack completes 18 of 18 laps in automated acceptance testing, backed by a 77-scenario fault-injection matrix.",
        "Hardware bring-up: Livox Mid-360 LiDAR acceptance tests and a Jetson AGX Orin running the full stack at about 11 W.",
        "Engineering workflow: colcon CI on GitHub Actions, a Docker dev container, a test-gated merge queue, and onboarding docs at docs.lhre.org.",
      ],
    },
    {
      title: "Longhorn Racing Recruiting Platform",
      slug: "lhr-recruiting",
      tagline:
        "Applications, scorecards, and admin review for Longhorn Racing's recruiting cycle.",
      tech: [
        "Next.js 16",
        "TypeScript",
        "Tailwind v4",
        "Firebase",
        "AWS SES",
        "SWR",
      ],
      status: "Paused",
      year: "2026",
      image: "/assets/proj-lhr-recruiting.png",
      repo: "https://github.com/LonghornRacingElectric/recruiting-site-2026",
      overview:
        "The official recruiting platform for Longhorn Racing at UT Austin — prospects browse teams, submit per-team applications, and track decisions through their dashboard, while team captains and admin staff review applications, score candidates, and gate trial workday decisions from a unified admin console. Co-built with Dhairya Gupta on Next.js 16, Firebase, and AWS SES.",
      detailBullets: [
        "Per-team application pipeline: prospects pick a team at `/apply/[team]` and submit a configurable question set defined in Firestore, with applicant-side `/dashboard` tracking status across the cycle.",
        "Role-gated admin console (`/admin`) for applications, teams, users, scorecards, configuration, and settings — server-side role checks across `ADMIN` and `TEAM_CAPTAIN_OB` on every action and `/api/admin/*` route.",
        "Scorecard system with per-section ratings that aggregate to a candidate-level score, used to drive committing / rejecting / waitlist decisions and a `day decision gating` workflow on trial workdays.",
        "Waitlist logic with day-level decision gating and email-sent tracking, so reviewers can move candidates between cohorts without double-sending or losing audit trail.",
        "AWS SES transactional email pipeline with templated sends (`lib/email/`).",
        "Unified public + admin navigation with light/dark mode propagated through both surfaces, mobile drawer UX on admin lists, and a fixed-header dashboard with profile/menu mutex tuned for phone-first triage.",
      ],
    },
    {
      title: "PitLane Director AC",
      slug: "pitlane",
      tagline: "Broadcast director for Assetto Corsa sim racing leagues",
      tech: [
        "Electron",
        "TypeScript",
        "React",
        "CSP Lua",
        "WebSockets",
        "OBS",
      ],
      status: "Closed Beta",
      year: "2026 — Present",
      image: "/assets/proj-pitlane.png",
      link: "https://www.pitlanesystems.com",
      overview:
        "A desktop broadcast director for Assetto Corsa sim racing leagues that gives one operator full control of camera, timing, and on-air graphics without ever touching the sim's window. Built on Electron with a CSP Lua sidecar feeding live session data and executing camera commands, a local overlay server with broadcast-grade OBS overlays, and direct OBS integration for scene and replay control.",
      detailBullets: [
        "Architected a phased data layer where the broadcaster is the only required install — AC SharedMemory plus a CSP Lua sidecar on WebSocket :9101 delivers full session-wide data with zero driver coordination.",
        "Shipped a director dashboard with live leaderboard, battle detection, minimap, program monitor, and one-click camera cuts — the goal being to run an entire race broadcast without ever alt-tabbing into AC.",
        "Built an AI director that scores live race action (battles, incidents, leader, pit activity) and switches cameras automatically with broadcaster override and cooldown.",
        "Ships a local overlay server on :9100 plus 17 overlays: a five-piece Pro broadcast set (Timing Tower, Lower Third, Battle Graphic, Telemetry HUD, Track Map), five Simple templates, and a seven-piece Lonestar Cup set, each with a manifest-driven control panel and hot-reload dev workflow.",
        "Direct OBS integration via obs-websocket for scene/source control, recording, and replay buffer from within the director dashboard.",
        "Windows-only desktop app with Electron Builder, auto-updater proxy, and activation via RSA-2048 JWT tokens issued by the distribution site.",
      ],
    },
    {
      title: "TrophySim",
      slug: "trophysim",
      tagline: "Sim racing rig startup: marketing site and parts configurator, now an archived demo.",
      tech: [
        "Next.js 16",
        "TypeScript",
        "Neon Postgres",
        "Drizzle",
        "Better Auth",
        "Tailwind v4",
      ],
      status: "Archived",
      year: "2026",
      image: "/assets/proj-trophysim.png",
      link: "https://trophysim.graymarshall.dev",
      linkNote: "Archived demo, frozen Nov 30, 2026",
      repo: "https://github.com/GrayM8/trophysim-archive",
      overview:
        "TrophySim (Trophy Sim Solutions LLC) specified, sourced, installed, and calibrated sim racing rigs. I co-founded it as CTO in April 2026 and was the only engineer on its platform: a marketing site plus a PCPartPicker-style parts configurator with a compatibility engine and price tracking. The company closed in November 2026, and I froze the site into a static demo that serves the full catalog, guides, builds, and price history with no database behind it.",
      detailBullets: [
        "Parts configurator over a 429-product catalog across 17 categories and 66 brands, described by 74 typed spec fields.",
        "Compatibility engine of 13 pure-TypeScript rules (wheel and base ecosystems, quick-release adapters, torque against rig rating, mounting, displays against compute, and more) that marks a build incompatible, warning, or note and suggests the part that fixes it.",
        "Builder with a running total, exports, and deterministic parts-list permalinks, plus side-by-side compare, curated tier guides, and a builds gallery.",
        "Price tracking from Aug 2 to Nov 30, 2026: about 51,000 product-day price points across the catalog, shown as price history on every product page.",
        "Content and SEO from one TypeScript source: the same modules render the pages and generate the JSON-LD, so structured data can't drift from what the page says.",
        "In production it ran accounts, price-watch alerts, and an admin console with an action queue and affiliate pipeline on Neon, Better Auth, Resend, Vercel Blob, and PostHog.",
        "Archive (Nov 30, 2026): replaced the database, auth, email, and analytics with a static JSON snapshot, removed accounts, admin, and forms, added an archive banner and noindex, and redirected the old domain.",
      ],
    },
    {
      title: "Invest Check",
      slug: "invest-check",
      tagline: "Marketplace for verified, reconciled trader histories — built under PitLane Systems for Adam Edwards.",
      tech: [
        "Next.js 16",
        "TypeScript",
        "Drizzle",
        "Neon",
        "Better Auth",
        "Stripe",
        "Resend",
        "Recharts",
        "Tailwind v4",
      ],
      status: "Live",
      year: "2026",
      image: "/assets/proj-investcheck.png",
      link: "https://www.investcheck.com/",
      overview:
        "A verified-trading marketplace where individual traders publish reconciled brokerage and prop-firm histories, and followers buy access. Two purchase paths per trader: a permanent point-in-time snapshot or a recurring monthly subscription that grants live trade access plus a daily digest after market close. Bundle subscriptions cover multiple traders at a discount. Built ground-up under PitLane Systems for Adam Edwards.",
      detailBullets: [
        "Ground-up build on Next.js 16 App Router with React Server Components, Drizzle ORM over Neon serverless Postgres, Better Auth for identity, Stripe for billing, and Resend for transactional email. `vercel.ts` config gates Production builds to `main` only — every other branch is `deploymentEnabled: false` so dev pushes don't burn build minutes on a paid project.",
        "Two purchase paths per trader: permanent one-time snapshots (frozen point-in-time reports) and recurring monthly subscriptions (live trade access plus a daily digest). Bundle subs cover multiple traders under one Stripe subscription at a discount. Cancelling ends live access at period-end with no retained visibility; snapshots stay viewable forever.",
        "Better Auth handles identity end-to-end — email/password with OTP, Google OAuth, and the `@better-auth/stripe` plugin auto-creating Stripe Customers on signup and reconciling subscription state from webhooks. Per-trader Stripe Prices are minted lazily and *replaced* (never edited) on price changes; existing subscribers stay on their original Price until Stripe renews them.",
        "Single polymorphic `trades` table covers brokerage, option, future, and prop-firm rows with per-kind field projections, plus IANA-zone-aware bucketing so an 11:30 PM ET trade lands in the admin's intended calendar day, not the next UTC one. Stats compute helpers filter to the kinds they handle and skip rows missing required fields, so callers pass mixed sets without per-kind branching.",
        "Live analytics — equity curves, win rate, drawdown, average return, and a follow-simulation projecting follower returns at varying position sizes — all computed at request time from Drizzle queries against the trades table. No precomputed analytics tables; rendered live on both the public landing page and per-trader cards.",
        "Access-with-reason model: every view of a trader's full data resolves to an `AccessReason` discriminant (`free_preview | subscription | snapshot | none`), letting the UI surface *why* a user has access — \"Active subscription,\" \"Snapshot from Apr 12,\" \"Included in current free preview.\" A single-flag free-preview profile (app-enforced \"exactly one at a time\") replaces a legacy `rank === 1` hardcode.",
        "Daily digest via Vercel Cron — `/api/cron/digest` runs at 22:00 UTC (DST-safe, always at least an hour after the US market close), authenticated by `CRON_SECRET`, rendering Resend emails to active subscribers. The admin \"Run now\" action reuses the same `lib/digest.ts` worker so scheduled and manual digests share one code path.",
      ],
    },
    {
      title: "pitlanesystems.com",
      slug: "pitlane-site",
      tagline: "Marketing, auth, and licensing hub for PitLane Director AC",
      tech: [
        "Next.js 16",
        "TypeScript",
        "Better Auth",
        "Stripe",
        "Neon",
        "Cloudflare R2",
      ],
      status: "Live",
      year: "2026 — Present",
      image: "/assets/proj-pitlane-site.png",
      link: "https://www.pitlanesystems.com",
      overview:
        "The marketing and distribution hub for PitLane Director — landing page, blog, docs, auth, Stripe subscriptions, and the licensing + release-proxy server for the Electron desktop app. Built as a production platform so a one-person company can sell and ship a paid desktop product end-to-end.",
      detailBullets: [
        "Single-page scrolling landing with alternating dark/surface stripes, mouse-tracked 3D showcase tiles, and a staggered-entrance hero — tuned to look credible to sim racing broadcasters who find the site via search or outreach.",
        "Full Better Auth stack: email+password with required OTP verification, 7-day sessions, and Stripe plugin auto-creating customers on signup and handling subscription webhooks.",
        "Electron app activation via RSA-2048 JWTs — `/api/activate` and `/api/refresh` issue 30-day offline-capable tokens, with per-plan device limits enforced at activation and revocable from the dashboard.",
        "Cloudflare R2 as the release bucket with presigned-URL flows for both the dashboard installer download and the auto-updater proxy — subscription state is checked at download time, not baked into the app.",
        "MDX blog + docs pipeline with frontmatter, reading-time, per-post OG image generation via Satori, RSS feed, and a JSON-LD entity graph (Organization, SoftwareApplication, Person, WebSite) stitched by stable @ids.",
        "Stripe subscriptions, Resend for transactional email, Neon Postgres, Vercel analytics, auto-deploy gated to `main` only.",
      ],
    },
    {
      title: "Personal Website (v3)",
      slug: "personal-website-v3",
      tagline: "Third-Generation Editorial + Terminal Portfolio Platform",
      tech: ["TypeScript", "Next.js 16", "Tailwind v4", "Recharts"],
      status: "Live",
      year: "2026",
      image: "/assets/proj-portfolio.png",
      repo: "https://github.com/GrayM8/portfolio-site",
      overview:
        "A third-generation personal platform with two distinct theming modes — an editorial magazine layout and a terminal REPL — each with its own light and dark variants. Built on Next.js 16, Tailwind v4, and TypeScript, with live data integrations and dedicated case-study pages per project.",
      detailBullets: [
        "Designed and implemented dual-mode theming with a shared content layer: editorial (serif magazine) and terminal (mono REPL), each with independent light/dark palettes.",
        "Live GitHub activity sparkline backed by a cached Route Handler, powered by Recharts and a localStorage hydrate-then-refresh client pattern for instant repeat-visit paint.",
        "Sticky scroll-spy navigation with animated underline, fluid clamp-based typography, and max-width container scaling to keep layouts usable from mobile to ultrawide.",
        "Statically generated project detail pages under /projects/[slug] with shared editorial chrome, metadata strip, metrics break-out, and colophon footer.",
        "Real-time Austin temperature in the masthead via Open-Meteo (no auth) and a dynamic month/year header that updates on mount to avoid hydration mismatch.",
      ],
    },
    {
      title: "AgentWorkspaces",
      slug: "agentworkspaces",
      tagline: "Real-Time AI Collaboration Platform",
      tech: ["TypeScript", "React", "Cloudflare Workers", "Durable Objects", "WebSockets"],
      status: "Live",
      year: "2026",
      image: "/assets/proj-agents.png",
      link: "https://agentworkspaces.pages.dev/",
      repo: "https://github.com/GrayM8/cf_ai_agentworkspaces",
      overview:
        "A real-time, multi-user collaboration platform built on Cloudflare's edge infrastructure. Combines persistent WebSocket rooms, shared state synchronization, and a structured LLM tool-calling engine to enable autonomous AI-driven workflows alongside human participants.",
      detailBullets: [
        "Engineered a real-time multi-user collaboration platform on Cloudflare's edge using Durable Objects and WebSocket Hibernation to maintain stateful, cost-efficient persistent connections per room.",
        "Designed a custom WebSocket protocol to synchronize chat, shared memory, todos, artifacts, and settings across concurrent clients with debounced batched writes to durable storage.",
        "Implemented a structured AI tool-calling engine (Llama 3.3 70B) using a two-pass inference architecture and 9 typed function tools enabling deterministic, autonomous state mutation across sessions.",
        "Architected a full-stack TypeScript monorepo (React 19, Vite, Tailwind) deployed serverlessly via Cloudflare Pages + Workers, eliminating traditional server infrastructure and minimizing cold-start latency.",
      ],
    },
    { title: "Pintos OS Kernel", tagline: "Scheduling, virtual memory, file systems", tech: ["C", "Operating Systems"], status: "Archived", year: "2025" },
    { title: "chArm-v3 CPU Simulator", tagline: "Cycle-accurate pipelined CPU + cache", tech: ["C", "Computer Architecture"], status: "Archived", year: "2025" },
    { title: "Dynamic Memory Allocator", tagline: "Explicit free-list, coalescing, validation", tech: ["C", "Memory Mgmt"], status: "Archived", year: "2024" },
    { title: "Command Interpreter", tagline: "Parser + execution control", tech: ["C", "Systems"], status: "Archived", year: "2024" },
  ],
  experience: [
    {
      title: "Software Engineer Intern",
      org: "Neuralink",
      period: "Jan 2027 – Apr 2027",
      start: "2027-01-04",
      end: "2027-04-30",
      url: "https://neuralink.com",
      location: "Austin, TX",
      bullets: ["Software Engineer Intern on the Implant team."],
      skills: [],
    },
    {
      title: "Autonomous Systems Lead",
      org: "Longhorn Racing (FSAE EV)",
      period: "Jul 2026 — Present",
      location: "Austin, TX",
      logo: "/assets/lhr.png",
      bullets: [
        "Founded and lead Longhorn Racing Electric's first autonomous driving program. Recruited, interviewed, and onboarded five engineers across perception, state estimation, planning and control, simulation, and safety, and wrote the approved roadmap to retrofit Orion, the team's electric FSAE car, to drive itself.",
        "Architected a 22-package ROS 2 Jazzy driverless stack (32K lines of Python and C++, 38K lines of tests) and authored 82 of its 119 merged PRs: Euclidean-clustering LiDAR cone detection with camera color classification, EKF state estimation, Delaunay track building, 20 Hz adaptive-lookahead pure pursuit, a five-state FSAE mission state machine, and a safety supervisor.",
        "Lead the Python-to-C++ port: 7 core nodes now run on C++ cores bound through pybind11, checked against the Python originals by recorded-bag parity tests under ASan and TSan in CI.",
        "Engineered a simulation-first pipeline with Catmull-Rom procedural tracks, FOV-limited sensor simulation, and three swappable physics backends (kinematic, Gazebo Harmonic, and a Modelica vehicle-dynamics FMU) behind one ROS 2 topic surface. In simulation, the stack completes 18 of 18 laps in automated acceptance testing, backed by a 77-scenario fault-injection matrix.",
        "Began hardware bring-up with Livox Mid-360 LiDAR acceptance tests and a Jetson AGX Orin running the full stack at about 11 W, supported by colcon CI on GitHub Actions, a Docker dev container, a test-gated merge queue, and the docs.lhre.org onboarding site.",
      ],
      skills: [
        "ROS 2",
        "C++",
        "Python",
        "Robotics",
        "Autonomous Vehicles",
        "Control Systems",
        "Simulation",
        "Technical Leadership",
      ],
    },
    {
      title: "Founder",
      org: "PitLane Systems",
      period: "Mar 2026 — Present",
      location: "Austin, TX",
      logo: "/assets/pitlane.png",
      bullets: [
        "Founded PitLane Systems to build broadcast software for sim racing leagues; selected as a 2026 McCombs Entrepreneur Summer Fellow at UT Austin and named Official Broadcasting Partner and Gold Tier Sponsor of Longhorn Sim Racing's Fall 2026 Lonestar Cup.",
        "Architected PitLane Director AC (Electron, TypeScript) for one-operator race broadcasts: a CSP Lua sidecar streams telemetry at 10 Hz over WebSocket, fused with Win32 shared memory via koffi FFI, driving OBS through 30 obs-websocket calls.",
        "Built the AI director that scores race action every 100 ms across battles, incidents, and pit stops to cut cameras, plus 17 overlays, RFC 8628 device activation, Stripe subscriptions, RSA-2048 JWT licensing, and auto-updates over Cloudflare R2.",
      ],
      skills: [
        "Electron",
        "TypeScript",
        "React",
        "Lua",
        "Next.js",
        "Stripe",
        "Entrepreneurship",
        "Technical Leadership",
      ],
    },
    {
      title: "Co-Founder & CTO",
      org: "Longhorn Sim Racing",
      period: "Mar 2025 — Dec 2026",
      // Ended this month; without a day it would read as current until Dec 31.
      end: "2026-12-20",
      location: "Austin, TX",
      logo: "/assets/lsr.png",
      bullets: [
        "Co-founded Longhorn Sim Racing and built its Next.js 16 and Postgres platform (346 commits, 47 Prisma models) for 170+ members: race-condition-safe registration with SELECT FOR UPDATE locks, Stripe webhooks, and a Shopify GraphQL store.",
        "Built the system that runs the club's competitions: live scoring, race results, driver tracking, and season standings for the streamed Lonestar Cup league, plus race calendars and event waitlists.",
      ],
      skills: [
        "Next.js",
        "TypeScript",
        "Prisma",
        "PostgreSQL",
        "Supabase",
        "Stripe",
        "Technical Leadership",
      ],
    },
    {
      title: "Co-Founder & CTO",
      org: "Trophy Sim Solutions",
      period: "Apr 2026 — Nov 2026",
      location: "Austin, TX",
      logo: "/assets/trophysim.png",
      bullets: [
        "Co-founded Trophy Sim Solutions LLC (TrophySim), which specified, sourced, installed, and calibrated sim racing rigs; sole engineer on its Next.js 16, TypeScript, and Neon Postgres platform.",
        "Built a parts configurator over a 429-product catalog with a 13-rule compatibility engine across 17 categories, deterministic build permalinks, and price tracking across the catalog.",
        "Archived the platform as a static demo when the company closed in November 2026.",
      ],
      skills: [
        "Next.js",
        "TypeScript",
        "PostgreSQL",
        "Drizzle",
        "SEO",
        "Entrepreneurship",
      ],
    },
    {
      title: "Telemetry Software Engineer",
      org: "Longhorn Racing (FSAE EV)",
      period: "Aug 2024 — Jul 2026",
      location: "Austin, TX",
      logo: "/assets/lhr.png",
      bullets: [
        "Co-built Longhorn Racing Electric's telemetry system: Rust daemons on a Pi CM5 sample 71 CAN packets (195 signals, up to 333 Hz) into 100 Hz protobuf snapshots, uplinked over cellular MQTT into Kafka, gRPC, PostgreSQL, and 39 Grafana dashboards.",
        "Owned the Next.js and React web tool as its top contributor, shipping the Kafka-backed live viewer that streams about 190 channels over Server-Sent Events at 20 Hz, replay, auth, and full mobile support used by strategists and the driver.",
        "Created the in-car driver dashboard: React screens fed by a Rust daemon over Unix-socket IPC and a 30 Hz WebSocket, deployed as an 800x480 Chromium kiosk on the Pi (systemd, Plymouth, 6.5 s boot) and carried through first light on the car.",
      ],
      skills: [
        "TypeScript",
        "React",
        "Next.js",
        "Rust",
        "Kafka",
        "PostgreSQL",
        "Real-Time Systems",
      ],
    },
  ],
  education: {
    school: "The University of Texas at Austin",
    degree: "B.S. Computer Science",
    period: "Aug 2024 — May 2028 (expected)",
    location: "Austin, TX",
    logo: "/assets/texas.png",
    coursework: ["Data Structures", "Operating Systems", "Algorithms & Complexity", "Computer Architecture", "Cloud Computing", "Machine Learning I", "Modern Web Applications", "iOS Mobile Computing"],
  },
  skills: {
    Languages: [
      "TypeScript",
      "Python",
      "C",
      "Java",
      "Rust",
      "SQL",
      "Assembly",
      "Lua",
      "Go",
    ],
    Frameworks: [
      "React",
      "Next.js",
      "Node.js",
      "Tailwind",
      "Electron",
      "Prisma",
      "Drizzle",
      "shadcn/ui",
      "Framer Motion",
      "Recharts",
      "Better Auth",
    ],
    Systems: [
      "Distributed Systems",
      "Real-Time",
      "WebSockets",
      "Embedded",
      "CAN Bus",
      "ROS 2",
      "Protobuf",
      "Kafka",
      "MQTT",
      "OBS",
    ],
    Infra: [
      "PostgreSQL",
      "Cloudflare Workers",
      "Durable Objects",
      "AWS EC2",
      "Grafana",
      "Supabase",
      "Neon",
      "Vercel",
      "Docker",
      "Stripe",
      "Turborepo",
      "Bazel",
    ],
    Practices: [
      "TDD",
      "CI/CD",
      "SEO",
      "Perf Analysis",
      "Reliability Eng",
      "Entrepreneurship",
      "Technical Leadership",
      "Full-Stack",
    ],
  },
  notes: [
    {
      title: "Longhorn Sim Racing names PitLane Systems its Official Broadcasting Partner",
      date: "May 2026",
      tag: "partnership",
      read: "3 min",
      url: "https://www.pitlanesystems.com/blog/longhorn-sim-racing-official-broadcasting-partner",
      description:
        "Longhorn Sim Racing names PitLane its Official Broadcasting Partner and Gold Tier Sponsor for the Fall 2026 Lonestar Cup — the tool built inside an LSR broadcast booth comes back as the league's full broadcast stack.",
    },
    {
      title: "PitLane Systems Selected as a 2026 McCombs Entrepreneur Summer Fellow",
      date: "Apr 2026",
      tag: "milestone",
      read: "2 min",
      url: "https://www.pitlanesystems.com/blog/mccombs-entrepreneur-summer-fellow-2026",
      description:
        "PitLane Systems is backed by the Harkey Institute at UT Austin's McCombs School of Business through the 2026 McCombs Entrepreneur Summer Fellowship.",
    },
    {
      title: "Announcing PitLane Systems",
      date: "Apr 2026",
      tag: "founder",
      read: "3 min",
      url: "https://www.pitlanesystems.com/blog/announcing-pitlane-systems",
      description:
        "Over a year of producing sim racing broadcasts at UT Austin, and we kept hitting the same wall: the tool we needed didn't exist. So I built it.",
    },
  ],
};
