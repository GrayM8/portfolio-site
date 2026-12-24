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

/** A full video with sound, shown in its own section of the project page. */
export type Film = { title: string; src: string; poster: string; alt: string; caption: string };

/** A presentation to page through on the project page. */
export type Deck = {
  title: string;
  /** Folder under `public/` with one 1600x900 WebP per slide: 01.webp, 02.webp, and so on. */
  dir: string;
  pdf: string;
  /** The title of every slide, in order. */
  slides: string[];
  /** Sections to jump to, with the number of their first slide. */
  sections: { name: string; slide: number }[];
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
  /** Picture for the home page when it should differ from the one on the project page. */
  cover?: {
    src: string;
    alt: string;
    caption: string;
    video?: { src: string; poster: string };
    /** Shape of the home page tile; defaults to 16/10. */
    aspect?: string;
  };
  /** What the image shows, for screen readers. */
  imageAlt?: string;
  /** Caption under the image, on the home page and the project page. Give every image one. */
  imageCaption?: string;
  imageCredit?: string;
  video?: string;
  poster?: string;
  figures?: Figure[];
  film?: Film;
  deck?: Deck;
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
  logo: string;
  bullets: string[];
  skills: string[];
};

export type Education = {
  school: string;
  degree: string;
  period: string;
  location: string;
  logo: string;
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
  /** The home page headline, one entry per line. Of three lines, the middle one is set in italics. A period is added. */
  headline: string[];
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
  headline: ["Building", "things that", "don't break"],
  role: "Software Engineer",
  tagline: "Autonomous driving software, real-time systems, and production web platforms.",
  location: "Austin, TX",
  updated: "December 2026",
  email: "matthew.gray.marshall@gmail.com",
  github: "github.com/GrayM8",
  linkedin: "linkedin.com/in/graymarshall",
  about: [
    "At Longhorn Racing, I founded and lead the first autonomous driving program for UT Austin’s Formula SAE EV team. I recruited a team of five and architected its ROS 2 driverless stack, spanning LiDAR cone detection, state estimation, path planning, and pure-pursuit control, along with a simulation-first pipeline for validating the software before it reaches hardware. Before that, I spent two years as a telemetry software engineer on the same team, co-building its telemetry system and owning the web tool and the in-car driver dashboard.",
    "I also co-founded Longhorn Sim Racing, where as CTO I led the build of the web platform (Next.js, React, TypeScript) that handles member accounts, event registration, payments, and league standings for 170+ members.",
    "In 2026, I founded PitLane Systems to build broadcast software for sim racing leagues. Its first product, PitLane Director AC, lets a single operator run an entire race broadcast, and I was selected as a 2026 McCombs Entrepreneur Summer Fellow at UT Austin.",
  ],
  featured: [
    {
      title: "Longhorn Racing Driverless Stack",
      slug: "lhr-autonomy",
      tagline: "Software to make Orion, Longhorn Racing Electric’s Formula SAE car, drive itself",
      year: "2026 – Present",
      status: "In Development",
      tech: [
        "ROS 2 Jazzy",
        "C++",
        "Python",
        "pybind11",
        "Gazebo Harmonic",
        "Foxglove",
        "Jetson AGX Orin",
      ],
      bullets: [
        "Founded the team’s first autonomous program, recruited five engineers, and architected its ROS 2 stack, from LiDAR cone detection to pure-pursuit control.",
        "Built simulation first: the same stack drives three physics backends, including a model of the car’s own vehicle dynamics, before it reaches hardware.",
        "In simulation, the stack passed all 35 acceptance runs without hitting a cone, and caught every injected fault. The real car comes next.",
      ],
      overview:
        "Longhorn Racing Electric’s first driverless software, built to retrofit Orion, the team’s electric Formula SAE car, to drive itself. I founded the program, recruited and onboarded five engineers, wrote the approved roadmap, and architected the stack so that each group owns whole packages: perception, state estimation, planning and control, safety, and simulation. The planning, control, and mission code is the same in every simulator and on the car, and a change has to pass in simulation first. The stack has not driven the real car yet.",
      detailBullets: [
        "Cone detection: Euclidean clustering finds cones in the LiDAR cloud, and a ZED 2i camera classifies their color. Fusion then works out which side of the track each cone marks.",
        "Planning and control: Delaunay triangulation turns the cones into an ordered centerline, and pure pursuit follows it at 20 Hz. The lookahead shortens from 5 m to 3 m on the tightest corners the rules allow.",
        "State and missions: An EKF fuses IMU and wheel speeds. A five-state mission manager (Off, Ready, Driving, Finished, Emergency) decides when the car may move.",
        "Safety supervisor: One node watches the pose estimate, sensors, commands, steering, and a geofence, and latches an emergency stop when any check fails. A fault matrix runs 12 different failures at 3, 5, and 8 m/s. Every fault was caught by the check written for it, after one rerun for a bug in the test tool.",
        "Three physics backends: A kinematic model, Gazebo Harmonic, and Orion’s Modelica vehicle-dynamics model are interchangeable behind one ROS 2 topic surface. Tracks are procedural Catmull-Rom splines. The simulated sensors have a limited field of view, and the simulated LiDAR is a Livox Mid-360.",
        "Acceptance gates: A run passes only if the car finishes, hits no cones, stays within 1.0 m of the reference line, and stops by itself. The first gate passed 18 of 18 runs on November 1, 2026. The harder Sim v2 gate, which added skidpad, seven extreme courses, and two real competition layouts, passed 35 of 35 on November 30, 0.66 m off the line at worst.",
        "Python to C++: I wrote the port template, the parity and timing tools, and the safety and mission nodes, and teammates ported the other five. Each port is checked against its Python original on recorded data, and the C++ tests run under ASan and TSan in CI. On the Jetson, the new LiDAR detector uses 6.5 ms of CPU per scan, where the Python one used 92 ms and dropped scans.",
        "Hardware bring-up: In fall 2026 we ran acceptance tests on a real Livox Mid-360 and got the car-side stack running on a Jetson AGX Orin, at about 11 W on replayed sensor data.",
        "Team workflow: Merges go through a test-gated queue, with colcon CI on GitHub Actions. The team shares a Docker dev container, one Foxglove layout, and public docs.",
      ],
      image: "/assets/proj-autonomy.webp",
      imageAlt:
        "Orion, Longhorn Racing Electric’s number 97 Formula SAE car, seen side-on with a helmeted driver at the wheel, with orange cones and a grandstand behind it",
      imageCaption: "Orion with a driver, before its autonomous retrofit.",
      cover: {
        src: "/assets/proj-autonomy-sim.webp",
        alt: "A simulated lap in Foxglove: the car follows a green planned path between detected blue and yellow cones, with LiDAR points around it",
        caption: "A simulated lap: LiDAR points, detected cones, and the planned path.",
        video: {
          src: "/assets/proj-autonomy-sim.mp4",
          poster: "/assets/proj-autonomy-sim-poster.webp",
        },
      },
      figures: [
        {
          src: "/assets/proj-autonomy-sim.mp4",
          poster: "/assets/proj-autonomy-sim-poster.webp",
          alt: "Foxglove during a simulated lap: the car follows a green planned path between detected blue and yellow cones, with LiDAR points around it and panels for mission state, safety, camera, speed, and steering.",
          caption:
            "A simulated lap in Foxglove: LiDAR points, detected cones, and the path the car is following.",
        },
        {
          src: "/assets/proj-autonomy-pipeline.svg",
          alt: "Diagram: one driverless stack of perception, estimation, planning, and control, with a mission manager and a safety supervisor, on one ROS 2 topic surface. Under it, kinematic, Gazebo, and Modelica simulators are marked as working, and Orion, the car, as in bench bring-up.",
          caption:
            "One driverless stack, from simulation to the car. Planning, control, and missions stay the same on every backend.",
        },
      ],
      link: "https://docs.lhre.org/autonomy/",
      linkLabel: "Read the docs",
      repos: [
        {
          label: "Source",
          url: "https://github.com/LonghornRacingElectric/lhre/tree/main/autonomy",
        },
        {
          label: "Test results",
          url: "https://docs.lhre.org/autonomy/testing/2026-11-30-sim-v2-final/",
        },
      ],
      metrics: [
        { k: "ROS 2 packages", v: "22" },
        { k: "sim acceptance runs", v: "35 / 35" },
        { k: "fault cases caught", v: "12" },
      ],
      seoDescription:
        "ROS 2 driverless stack for Longhorn Racing Electric’s Formula SAE car: LiDAR perception, state estimation, planning, control, and simulation-first testing.",
    },
    {
      title: "PitLane Director AC",
      slug: "pitlane",
      tagline: "Broadcast software for sim racing leagues: one operator runs an Assetto Corsa broadcast from one window",
      year: "2026",
      status: "Closed Beta",
      tech: [
        "Electron",
        "TypeScript",
        "React",
        "CSP Lua",
        "WebSockets",
        "OBS",
        "Next.js 16",
        "Stripe",
        "Cloudflare R2",
      ],
      bullets: [
        "One operator runs the cameras, timing, and on-air graphics of an Assetto Corsa race broadcast without clicking into the game.",
        "An AI director scores the race every 100 ms and cuts to battles, incidents, and pit stops. The operator can take over at any moment.",
        "The app ships with 17 overlays, and pitlanesystems.com handles its accounts, licensing, billing, downloads, and updates.",
      ],
      overview:
        "PitLane Systems builds broadcast software for sim racing leagues. Its first product, PitLane Director AC, is a Windows app that lets one person direct the cameras, timing, and graphics of an Assetto Corsa race broadcast. I founded the company in 2026 and built both halves of the product: the desktop director, and pitlanesystems.com, the platform that licenses, bills, and delivers it. It is in closed beta with selected sim racing organizations.",
      detailBullets: [
        "One install: Only the broadcaster installs anything. The app reads the sim’s Win32 shared memory through koffi FFI and fuses it with a CSP Lua sidecar, which streams the whole session at 10 Hz over a local WebSocket and carries camera commands back.",
        "AI director: It weighs battles, incidents, fastest laps, and pit activity, then cuts cameras on its own. Cuts have a staged countdown and cooldowns, and the operator can override them.",
        "Overlay sets: A local server feeds 17 overlays to OBS: a five-piece Pro broadcast set, five Simple templates, and a seven-piece Lonestar Cup set. The Pro and Lonestar Cup sets ship as packs that update themselves.",
        "OBS control: The app drives OBS through 30 obs-websocket calls covering scenes, sources, recording, and the replay buffer. A wizard builds the whole broadcast scene in one click.",
        "Workspaces and hotkeys: Some workspaces tear off into their own windows for a second monitor. Every command is in the command palette and can have a hotkey.",
        "Accounts and licensing: New devices are approved in the browser through RFC 8628 device activation, and Stripe handles subscriptions. Licenses are RSA-2048 JWTs with a 7-day offline grace period.",
        "Downloads and updates: Installers and auto-updates come from Cloudflare R2 through pitlanesystems.com, a Next.js 16 site that also carries the blog, docs, and changelog.",
        "Scrubbed crash reports: File paths, emails, and usernames are removed from crash reports and usage data before anything leaves the user’s machine.",
      ],
      image: "/assets/proj-pitlane.webp",
      cover: {
        src: "/assets/proj-pitlane.webp",
        alt: "The PitLane Director AC program monitor during a race at Imola, cutting between trackside and cockpit cameras under live overlays",
        caption: "The AI director cutting between battles in a race at Imola.",
        video: {
          src: "/assets/proj-pitlane-monitor.mp4",
          poster: "/assets/proj-pitlane-monitor-poster.webp",
        },
      },
      imageCaption: "The program monitor during a race at Imola, with five overlays on air.",
      imageAlt:
        "The PitLane Director AC program monitor during a race at Imola, with the timing tower, track map, battle graphic, and driver card on air under the camera controls",
      figures: [
        {
          src: "/assets/proj-pitlane-live.mp4",
          poster: "/assets/proj-pitlane-live-poster.webp",
          alt: "PitLane Director AC running a race at Imola: the AI director counts down and cuts between trackside and cockpit cameras while the leaderboard, battles, track map, and event log update.",
          caption: "The AI director at work: it finds the next battle and cuts to it with nobody touching the controls.",
        },
        {
          src: "/assets/proj-pitlane-site.webp",
          alt: "The pitlanesystems.com home page, headed \"The broadcast director for sim racing\"",
          caption:
            "pitlanesystems.com handles accounts, licensing, billing, downloads, and updates for the app.",
        },
      ],
      link: "https://www.pitlanesystems.com",
      linkLabel: "Visit the site",
      metrics: [
        { k: "operator per broadcast", v: "1" },
        { k: "overlays", v: "17" },
        { k: "AI director cycle", v: "100 ms" },
      ],
      seoDescription:
        "PitLane Director AC is broadcast software for sim racing leagues: one operator runs the cameras, timing, overlays, and AI director for Assetto Corsa races.",
    },
    {
      title: "Formula SAE EV Telemetry System",
      slug: "fsae",
      tagline: "Telemetry for Longhorn Racing Electric’s race cars",
      year: "2024 – 2026",
      status: "In Service",
      tech: [
        "Rust",
        "Next.js",
        "TypeScript",
        "Kafka",
        "MQTT",
        "PostgreSQL",
        "Grafana",
        "Protobuf",
      ],
      bullets: [
        "Co-built the pipeline that samples 195 CAN signals on the car and streams them over cellular MQTT into Kafka, PostgreSQL, and 39 Grafana dashboards.",
        "Owned the web tool as its top contributor: the rebuild in React and Next.js, sign-in, responsive layouts, and the first live viewer, which teammates have since grown into a trackside tool.",
        "Created the in-car driver dashboard, then handed it and the web tool to the team in July 2026.",
      ],
      overview:
        "The telemetry system for Longhorn Racing Electric’s cars. Rust daemons on the car’s Raspberry Pi sample its CAN traffic and send it over cellular MQTT; Kafka, gRPC, and PostgreSQL carry it into Grafana dashboards and a Next.js web tool that strategists and the driver use. It is a team-built system. Over two years I co-built the pipeline, owned the web tool, and created the in-car driver dashboard, before moving in July 2026 to lead the team’s autonomous program.",
      detailBullets: [
        "On the car: Rust daemons on a Pi CM5 sample 71 CAN packets into 100 Hz protobuf snapshots, and a publisher sends them to the pit over cellular MQTT.",
        "Off the car: Kafka, gRPC, and PostgreSQL fed 39 Grafana dashboards at handoff. Live dashboards read Kafka through a custom datasource, and retrospective ones read Postgres.",
        "Web tool: I was its top contributor. It is built on Next.js 15 and React with NextAuth and Prisma, and has Leaflet track maps, plots in D3, Chart.js, and three.js, and a drag-and-drop dashboard layout. I also mirrored the driver’s dash screens there to give the pit the driver’s view.",
        "Live viewer: I built the interface of the first version, and teammates built the Kafka feed and session replay. They have since grown it into the team’s trackside tool.",
        "Built by teammates: The processor services (lap timing, GPS classification, track mapping, GG plots) and the build and deployment tooling are theirs. So is LAPDOG, the lap analysis tool, which loads its drive days from this system’s database.",
      ],
      image: "/assets/proj-telemetry-lapdog.webp",
      imageAlt:
        "LAPDOG, a lap analysis view: throttle and brake, speed, steering, torque, and power plotted by distance against the best lap, with lap times, car state, and a session timeline",
      imageCaption: "LAPDOG, the lap analysis tool the team built on this system.",
      cover: {
        src: "/assets/proj-telemetry-lap.webp",
        alt: "A lap in LAPDOG: onboard video from the car beside a track map colored by speed and traces of speed, throttle, and brake pressure, all moving together",
        caption: "A lap in LAPDOG, the team’s analysis tool, with onboard video synced to the telemetry.",
        video: {
          src: "/assets/proj-telemetry-lap.mp4",
          poster: "/assets/proj-telemetry-lap-poster.webp",
        },
        aspect: "16 / 9",
      },
      figures: [
        {
          src: "/assets/proj-telemetry.webp",
          alt: "The first live viewer: tiles for lap timing, event flags, a 3D model of the car, driver inputs, a live map of Circuit of the Americas, and a GG plot, shown with placeholder data",
          caption: "The first live viewer. I built its interface in fall 2025.",
        },
        {
          src: "/assets/proj-telemetry-lap.mp4",
          poster: "/assets/proj-telemetry-lap-poster.webp",
          alt: "A lap in LAPDOG: onboard video from the car, with the driven line drawn ahead of it, beside a track map colored by speed and traces of speed, throttle, and front brake pressure",
          caption: "A lap in LAPDOG. The onboard video, track map, and traces all follow the telemetry.",
        },
      ],
      repos: [
        {
          label: "Telemetry",
          url: "https://github.com/LonghornRacingElectric/lhre/tree/main/apps/telemetry",
        },
        {
          label: "Web Tool",
          url: "https://github.com/LonghornRacingElectric/lhre/tree/main/apps/telemetry/analysis/database/viewer_tool",
        },
      ],
      metrics: [
        { k: "CAN signals", v: "195" },
        { k: "max CAN rate", v: "333 Hz" },
        { k: "Grafana dashboards", v: "39" },
      ],
      seoDescription:
        "Telemetry for Longhorn Racing Electric’s Formula SAE cars: 195 CAN signals over cellular MQTT and Kafka into Grafana and a Next.js live viewer.",
    },
  ],
  projects: [
    {
      title: "Orion in BeamNG",
      slug: "orion-beamng",
      tagline: "A drivable model of Longhorn Racing Electric’s Formula SAE car, generated from its spec file",
      year: "2026",
      status: "In Development",
      tech: ["Python", "Lua", "JBeam", "BeamNG.tech", "Blender"],
      overview:
        "Orion is Longhorn Racing Electric’s Formula SAE car. This is Orion in BeamNG, a driving simulator where cars bend and break. A generator reads the team’s vehicle spec file and writes the whole car: frame, suspension, tires, motor, aero, and cockpit. I started it in December 2026. People and scripts can drive it today, and the driverless stack comes next, once the model has simulated cameras and LiDAR.",
      detailBullets: [
        "One spec file: The generator reads the same file as the team’s vehicle dynamics model. Every suspension pickup sits at its real coordinates, and the car’s mass, center of gravity, inertia, and wheel rates match the spec.",
        "Checked against the car: I replayed a driver’s recorded steering and pedals from a drive day on December 8, 2026. After one second the model is 0.8 m from the car’s GPS path, and after three seconds 3.3 m, at the median of 15 stretches of driving.",
        "Where it misses: The model needs about 50% more steering than the car for the same cornering force, and its rear slides differently under power. Most of the gap comes from how BeamNG models tires and from its fixed physics step. Every check against the car also comes from that one day, at 15 m/s or less.",
        "The car’s own dash: The screen in the cockpit runs the team’s real dash app, unchanged, on data from the game. The startup sequence follows the car’s firmware, from precharge to the ready-to-drive buzzer.",
        "It crashes: The nose crushes, and wings, bodywork, and corners break off. All 17 crash tests, up to a 30 m/s hit on a wall, finished without the physics blowing up. An earlier version could not do that.",
        "A driver for the camera: The laps in the clip are driven by a script that I tuned to steer like a person. The same lap is then driven again and filmed frame by frame, because one 4K frame takes about 2.5 seconds to render.",
        "Built on others’ work: The 3D scene and the livery come from teammates, and the spec comes from the team’s vehicle modeling. The helmet is based on “F1 Helmet ZhouGuanyu 24” by Miopass, under CC BY 4.0.",
      ],
      image: "/assets/proj-orion-garage.webp",
      imageAlt:
        "The BeamNG model of Orion, number 97, pulling out of a garage with a driver in the seat, under a title that reads Longhorn Racing Electric, Orion",
      imageCaption: "Orion leaving the garage in BeamNG.",
      figures: [
        {
          src: "/assets/proj-orion-beamng.mp4",
          poster: "/assets/proj-orion-beamng-poster.webp",
          alt: "The BeamNG model of Orion on a cone course: a slide through a corner, a chase view, a pass from the side, and a view from the roll hoop, with speed, steering, and slide angle on screen",
          caption: "Laps of a cone course in BeamNG, driven by a scripted driver.",
        },
        {
          src: "/assets/proj-orion-beamng-match.svg",
          alt: "Chart of the model’s value divided by the car’s on six measures, where 1.0 is a match. Pitch per g 0.98, pitch frequency 0.95, steering lock to lock 0.99, coasting drag 0.95, understeer gradient 1.40, steering needed per g 1.56.",
          caption: "The model against the car. Four of the six land close to 1.0, and steering is the big miss.",
        },
        {
          src: "/assets/proj-orion-beamng-dash.webp",
          alt: "The dash in the virtual cockpit, reading System OK, with panels for driver inputs, cell voltage, energy, cell temperature, powertrain, and active faults",
          caption: "The team’s dash app, running in the virtual cockpit.",
        },
      ],
      film: {
        title: "The full video",
        src: "/assets/orion-showcase.mp4",
        poster: "/assets/orion-showcase-poster.webp",
        alt: "The Orion showcase video: the car powers up in a dark garage, rolls out, and drives laps of a cone course in BeamNG",
        caption: "Orion powers up, leaves the garage, and runs a cone course. 1 min 29 s, with sound.",
      },
      repos: [
        {
          label: "Source",
          url: "https://github.com/LonghornRacingElectric/lhre/tree/main/simulation/beamng",
        },
        {
          label: "How close it is",
          url: "https://github.com/LonghornRacingElectric/lhre/blob/main/simulation/beamng/fidelity.md",
        },
      ],
      metrics: [
        { k: "off the car’s path after 1 s", v: "0.8 m" },
        { k: "pitch per g (car: 1.85°)", v: "1.82°" },
        { k: "crash tests, all stable", v: "17" },
      ],
      seoDescription:
        "A drivable BeamNG model of Longhorn Racing Electric’s Formula SAE car, generated from its spec file and checked against real drive data.",
    },
    {
      title: "Jack",
      slug: "jack",
      tagline: "An AI assistant for a student club’s officers that asks before it changes anything",
      year: "2026",
      status: "Live",
      tech: ["TypeScript", "Claude API", "Next.js 16", "PostgreSQL", "Supabase", "Prisma"],
      overview:
        "Jack is the assistant I built into the Longhorn Sim Racing platform for the club’s officers. They ask him things in shared chat rooms, and he answers with numbers, tables, and charts from the club’s own data. When something should change, he drafts it as a card, and nothing happens until an officer presses Apply. I shipped the first version in October 2026 and version 2.0 less than two weeks later, as the club’s CTO.",
      detailBullets: [
        "Officers apply: Jack can propose 17 kinds of changes, from event details and news posts to Discord polls and imported race results. Before a change runs, the server checks that nothing has moved since the draft, and the change is logged under the officer’s name. No kind of card moves money.",
        "Read-only by default: His SQL runs as a database role that can only read, with row-level security on personal data. He saves some things himself, such as notes an officer asked him to keep and events that stay drafts.",
        "Outside text is data: A web page, a file, or a Discord message can’t tell Jack what to do. Links from notes and files are defused before he sees them, and he can only open web pages that came from an officer or a search.",
        "46 tools, 30 in view: The rest sit behind a tool search, so each request stays small and most of it stays cached. One search covers past chats, saved notes, documents, Teams, Discord, and the public site.",
        "Tested like code: I wrote an eval that asks him an officer’s questions on a copy of the club’s data and grades the answers. The first full run on version 2.0 passed 105 of 120. After fixes, he passed 50 of 52 on the core set.",
        "Security reviews: Two reviews before release confirmed 29 problems, and I fixed all of them first.",
        "A hard budget: Every call’s cost is saved with the reply. He stops at $50 a month, and scheduled questions can use at most $10 of that.",
        "Built in parallel: I split version 2.0 into 12 parts with fixed places to plug in, then ran coding agents on them side by side. Each part came in as its own reviewed pull request, and the build fails if two parts claim the same name.",
      ],
      image: "/assets/proj-jack-room.webp",
      imageAlt:
        "An officer asks Jack to move a meeting to a bigger room. He answers with a table of sign-ups and attendance, then a card with the venue and capacity change and buttons to apply or discard it",
      imageCaption: "Jack’s real interface, shown with sample data.",
      figures: [
        {
          src: "/assets/proj-jack-approval.svg",
          alt: "Diagram: Jack drafts a change and posts a card. An officer discards it or presses Apply. The server checks that nothing has moved since the draft, then makes the change once and logs it under the officer’s name.",
          caption: "How a change gets made. Jack drafts, an officer decides, and the server checks again.",
        },
        {
          src: "/assets/proj-jack-card.webp",
          alt: "A proposal card for an event called Race Night: a new start time and capacity beside the old ones, a line-by-line comparison of the description, and buttons to apply or discard",
          caption: "A card waiting for an officer, with every change next to what it replaces. Sample data.",
        },
        {
          src: "/assets/proj-jack-system.svg",
          alt: "Diagram: a shared room starts a reply run, which streams Claude’s answer back to the room. The run can read club data, search, outside services, and files, and it sends live changes to proposals. A scheduler can also start a run.",
          caption: "One reply, from the room to Claude and back.",
        },
        {
          src: "/assets/proj-jack-chart.webp",
          alt: "An officer asks whether a race got people talking on Discord. Jack shows message counts, a bar chart of messages per day with a peak on race day, and a two-sentence answer",
          caption: "A question answered from the club’s Discord totals. Sample data.",
        },
      ],
      deck: {
        title: "Jack 2.0, how it works",
        dir: "/assets/jack-2-deck",
        pdf: "/assets/jack-2-how-it-works.pdf",
        slides: [
          "Jack 2.0, how it works",
          "What’s new in 2.0",
          "The moving parts, 2.0",
          "One file per track",
          "Post, and a run starts",
          "One reply, start to done",
          "Two ways in, one clock",
          "Rooms 2.0",
          "What each call sends",
          "Deferred tools",
          "What web_fetch may open",
          "Documents and limits",
          "Every call, counted",
          "How the prompt is built",
          "Notes are data, not asks",
          "46 tools, 30 loaded",
          "One search, six sources",
          "What he remembers",
          "A file’s way in",
          "Files after upload",
          "Jack proposes, an officer applies",
          "A proposal’s states",
          "17 kinds, 8 tools",
          "A signed tick",
          "What runs when",
          "Every service, one shape",
          "Nine outside sources",
          "Discord, read",
          "The outbox",
          "Rules and roles",
          "From deck to Instagram",
          "Questions on a schedule",
          "Needs attention",
          "Defense in layers",
          "The tables, 2.0",
          "Synced data and records",
          "The eval, 2.0",
          "Twelve functions, max",
          "The release, in order",
          "Where it lives",
        ],
        sections: [
          { name: "Overview", slide: 1 },
          { name: "Runs", slide: 5 },
          { name: "Model loop", slide: 9 },
          { name: "Reading", slide: 16 },
          { name: "Proposals", slide: 21 },
          { name: "Services", slide: 24 },
          { name: "Automation", slide: 32 },
          { name: "Ship", slide: 34 },
        ],
      },
      repos: [
        {
          label: "Source",
          url: "https://github.com/longhorn-sim-racing/lsr-monorepo/tree/main/apps/platform/src/server/jack",
        },
        {
          label: "Guide",
          url: "https://github.com/longhorn-sim-racing/lsr-monorepo/blob/main/docs/jack.md",
        },
      ],
      metrics: [
        { k: "kinds of changes he can propose", v: "17" },
        { k: "core eval questions passed", v: "50 / 52" },
        { k: "security findings, all fixed", v: "29" },
      ],
      seoDescription:
        "An AI assistant for Longhorn Sim Racing’s officers, built on Claude. It reads the club’s data and proposes changes, and an officer applies them.",
    },
    {
      title: "In-Vehicle Driver Dash System",
      slug: "dash",
      tagline: "The dashboard Longhorn Racing Electric’s driver uses on track",
      year: "2025 – 2026",
      status: "In Service",
      tech: ["React", "TypeScript", "Rust", "WebSockets", "MQTT", "CAN Bus", "systemd"],
      overview:
        "The driver display for Longhorn Racing Electric’s Formula SAE car. Speed, state of charge, pack temperature, lap and energy deltas, brake bias, and driver-armed settings such as traction control and regen sit on four screens that the driver cycles from the wheel. I started it in December 2025 and carried it through first light on the car in May 2026. Teammates have since extended it with pacing and pit features.",
      detailBullets: [
        "Two data paths: On the car, a Rust daemon reads CAN data over Unix-socket IPC and sends it to the React screens over a 30 Hz WebSocket. Lap and energy values are computed off the car and arrive over typed MQTT topics.",
        "No stale numbers: When data stops, its field shows dashes. CAN values clear after 3 seconds without a fresh snapshot, MQTT values expire after 5, and the display reconnects by itself after every drop.",
        "Driving screen: It is laid out to read in one glance: an oversized speed digit, a lap-delta bar across the top, and a power bar split 20% regen and 80% drive. The energy readout is anchored on its decimal point to keep the digits from jittering.",
        "Pit Diagnostic screen: The crew checks pedal sensors, brake pressures, temperatures, wheel speeds, and active faults here before and after a run. An alert latches when a cell passes 55 °C or the shutdown circuit reports a fault.",
        "Kiosk on the Pi: The dash is an 800×480 Chromium kiosk, started by systemd behind a Plymouth splash screen. It boots in 6.5 seconds.",
        "Demo mode: A synthetic version of the full data stream runs the same dash off the car, for development, presentations, and judging.",
      ],
      image: "/assets/proj-dash.webp",
      imageAlt:
        "Driving screen of the dash, showing speed, lap times, lap delta, power, pack temperature, state of charge, and energy delta",
      imageCaption: "Shown in demo mode, with simulated data.",
      video: "/assets/proj-dash.mp4",
      poster: "/assets/proj-dash-poster.webp",
      repos: [
        {
          label: "Dash Frontend",
          url: "https://github.com/LonghornRacingElectric/lhre/tree/main/apps/BEVO/dashd/frontend",
        },
        {
          label: "Dash Backend (Rust)",
          url: "https://github.com/LonghornRacingElectric/lhre/tree/main/apps/BEVO/dashd",
        },
      ],
      metrics: [
        { k: "screens", v: "4" },
        { k: "resolution", v: "800×480" },
        { k: "refresh", v: "30 Hz" },
      ],
      seoDescription:
        "In-car driver display for Longhorn Racing Electric: four React screens fed by a Rust daemon over a 30 Hz WebSocket, running as a kiosk on a Raspberry Pi.",
    },
    {
      title: "Longhorn Sim Racing Platform",
      slug: "lsr",
      tagline: "Membership, events, league racing, and payments for UT Austin’s sim racing club",
      year: "2025 – 2026",
      status: "Live",
      tech: [
        "Next.js 16",
        "TypeScript",
        "Prisma",
        "PostgreSQL",
        "Supabase",
        "Stripe",
        "Tailwind v4",
        "Docker",
      ],
      overview:
        "The platform that runs Longhorn Sim Racing: member accounts, event registration and check-in, the Lone Star Cup league with its results and standings, payments, a merchandise store, and the officer tools behind all of it. As co-founder and CTO, I led the build and wrote most of the code from 2025 to December 2026.",
      detailBullets: [
        "Event registration: SELECT FOR UPDATE locks the event row, so two people can’t take the last spot. When someone cancels, the next person on a first-in, first-out waitlist gets the place.",
        "League results: Uploaded sim results become sessions, laps, driver profiles, and season standings. The data covers three seasons of the Lone Star Cup.",
        "Payments and store: Stripe Checkout and webhooks grant access when a payment lands and end it on a full refund. Merchandise runs on a Shopify GraphQL storefront.",
        "Officer tools: Officers run check-in, attendance, and approvals from the site, and admin changes go to an audit log. An AI assistant can propose changes for an officer to approve.",
        "Recruiting rounds: Applications run in rounds, with a track for each team. Officers review them, and decision emails have tracked delivery.",
        "Self-hosted deploys: The site ships as Docker images that roll back on their own if a release is unhealthy. CI on the pnpm monorepo runs lint, types, unit tests, and builds.",
      ],
      image: "/assets/proj-lsr-home.webp",
      imageCaption: "The home page.",
      imageAlt: "The Longhorn Sim Racing home page: the club name over a dimmed photo of a driver beside a Porsche race car",
      figures: [
        {
          src: "/assets/proj-lsr-cup.webp",
          alt: "The Lone Star Cup page on the Longhorn Sim Racing site: the season 3 header over a dimmed shot of four race cars, with all 10 rounds marked as run",
          caption: "The Lone Star Cup page after season 3.",
        },
      ],
      link: "https://www.longhornsimracing.org",
      repo: "https://github.com/longhorn-sim-racing/lsr-monorepo",
      metrics: [
        { k: "members", v: "170+" },
        { k: "events", v: "50+" },
        { k: "cup seasons", v: "3" },
      ],
      seoDescription:
        "The platform behind Longhorn Sim Racing at UT Austin: membership, event registration, payments, race results, and league standings on Next.js and Postgres.",
    },
    {
      title: "Longhorn Racing Recruiting Platform",
      slug: "lhr-recruiting",
      tagline: "Applications, scorecards, and decisions for Longhorn Racing’s recruiting cycle",
      year: "2026",
      status: "Paused",
      tech: ["Next.js 16", "TypeScript", "Tailwind v4", "Firebase", "AWS SES", "SWR"],
      overview:
        "The recruiting platform for Longhorn Racing at UT Austin. Prospects browse the teams, apply to each one, and follow every decision from a dashboard, while captains and leads review, score, and decide from one admin console. A teammate built the original platform. I joined in February 2026 with a frontend redesign, then wrote most of the merged pull requests for the Fall 2026 cycle.",
      detailBullets: [
        "Per-team applications: Each team’s question set is configured in Firestore, and applicants track every stage from a dashboard.",
        "Admin console: Staff handle applications, users, and settings in one place, with scorecards whose section ratings roll up to a candidate score. Staff actions and admin API routes check the caller’s role on the server.",
        "Decisions and email: Waitlist moves and decisions are gated by decision day. Templated emails go out through AWS SES, and each one is tracked as sent, which prevents double-sending and keeps the audit trail.",
      ],
      image: "/assets/proj-lhr-recruiting.webp",
      imageCaption: "The recruiting site’s home page.",
      imageAlt: "Home page of the Longhorn Racing recruiting site, headed \"We are Longhorns\"",
      repo: "https://github.com/LonghornRacingElectric/recruiting-site-2026",
      seoDescription:
        "Recruiting platform for Longhorn Racing at UT Austin: per-team applications, scorecards, waitlists, and decision emails on Next.js and Firebase.",
    },
    {
      title: "Invest Check",
      slug: "invest-check",
      tagline: "Marketplace for trade histories verified against brokerage records, built by PitLane Systems",
      year: "2026",
      status: "Live",
      tech: [
        "Next.js 16",
        "TypeScript",
        "Drizzle",
        "Neon",
        "Better Auth",
        "Stripe",
        "Resend",
        "Tailwind v4",
      ],
      overview:
        "A marketplace where traders publish trade histories verified against their brokerage records, and followers pay to see them. Buyers choose a permanent snapshot or a monthly subscription with live access and a daily email digest. PitLane Systems built it, with me as the sole engineer.",
      detailBullets: [
        "Snapshots and subscriptions: A snapshot freezes a trader’s record as it stood at purchase. A subscription shows the live record while it lasts. Both can be bundled across traders.",
        "Server-side paywall: Every view of a trader’s full data resolves on the server to a reason: free preview, subscription, snapshot, or none. The interface uses it to say why someone has access.",
        "Accounts and billing: Better Auth handles email codes and Google sign-in. Its Stripe plugin creates customers at signup and keeps subscriptions in step from webhooks.",
      ],
      image: "/assets/proj-investcheck-home.webp",
      imageCaption: "The home page.",
      imageAlt: "The Invest Check home page, headed Verified trades from top influencers, beside a trader’s profit chart",
      figures: [
        {
          src: "/assets/proj-investcheck-how.webp",
          alt: "The How it works section of the Invest Check home page: pick a trader, see verified trades, follow with confidence",
          caption: "How it works, further down the home page.",
        },
      ],
      link: "https://www.investcheck.com/",
      seoDescription:
        "Marketplace for brokerage-verified trade histories, sold as snapshots or live subscriptions. Built by PitLane Systems on Next.js, Postgres, and Stripe.",
    },
    {
      title: "AgentWorkspaces",
      slug: "agentworkspaces",
      tagline: "Shared rooms where people and an AI work on the same state, on Cloudflare’s edge",
      year: "2026",
      status: "Live",
      tech: [
        "TypeScript",
        "React 19",
        "Cloudflare Workers",
        "Durable Objects",
        "Workers AI",
        "WebSockets",
      ],
      overview:
        "A real-time collaboration app on Cloudflare’s edge. People meet in persistent rooms with shared chat, memory, todos, and artifacts. An AI is in the room too, and it can change that state through typed tools.",
      detailBullets: [
        "One object per room: Each room is a Durable Object with WebSocket Hibernation, which holds idle connections open without keeping compute running.",
        "Custom sync protocol: A WebSocket protocol keeps chat, memory, todos, artifacts, and settings in sync across clients. Writes to durable storage are debounced and batched.",
        "Typed AI tools: The AI runs a two-pass inference loop on Llama 3.3 70B. It changes room state by calling nine typed tools, never through free text.",
      ],
      image: "/assets/proj-agents-home.webp",
      imageCaption: "The start page.",
      imageAlt: "The AgentWorkspaces start page, with a form to create a room or join one by ID",
      figures: [
        {
          src: "/assets/proj-agents-room.webp",
          alt: "An AgentWorkspaces room in use: the AI adds todos on request, and a side panel shows one pinned memory, three todos, and one artifact",
          caption: "Inside a room, where the AI adds todos on request.",
        },
      ],
      link: "https://agentworkspaces.pages.dev/",
      repo: "https://github.com/GrayM8/cf_ai_agentworkspaces",
      seoDescription:
        "Real-time rooms where people and an AI share chat, memory, todos, and artifacts, built on Cloudflare Workers, Durable Objects, and WebSockets.",
    },
    {
      title: "Personal Website (v3)",
      slug: "personal-website-v3",
      tagline: "This site, as a magazine and as a terminal",
      year: "2026",
      status: "Live",
      tech: ["Next.js 16", "React 19", "TypeScript", "Tailwind v4", "PostHog"],
      overview:
        "The third version of my site, and the one you are reading. It has two front ends, a serif magazine and a terminal you can type into, and both read from the same content.",
      detailBullets: [
        "One content layer: The same typed files feed the magazine, the terminal, the project pages, the social images, and the structured data.",
        "Roles with dates: Pages regenerate daily and work out, in Austin time, whether a role is upcoming, current, or former. A job can start or end without a deploy.",
        "Themes and type: Both modes come in light and dark, with typography that scales from phones to ultrawide displays.",
      ],
      image: "/assets/proj-portfolio-home.webp",
      imageCaption: "The home page.",
      imageAlt: "The graymarshall.dev home page, with the headline, a portrait, and a GitHub activity graph",
      figures: [
        {
          src: "/assets/proj-portfolio-showcase.webp",
          alt: "The showcase section of graymarshall.dev, led by the driverless stack",
          caption: "The showcase section.",
        },
      ],
      repo: "https://github.com/GrayM8/portfolio-site",
      seoDescription:
        "How graymarshall.dev is built: one typed content layer behind a magazine layout and a working terminal, on Next.js 16, React 19, and Tailwind v4.",
    },
    {
      title: "TrophySim",
      slug: "trophysim",
      tagline: "Sim racing rig startup and parts configurator, kept as an archived demo",
      year: "2026",
      status: "Archived",
      tech: ["Next.js 16", "TypeScript", "Neon Postgres", "Drizzle", "Better Auth", "Tailwind v4"],
      overview:
        "TrophySim specified, sourced, installed, and calibrated sim racing rigs. I co-founded it in April 2026 and was the only engineer on its platform: a marketing site and a parts configurator in the spirit of PCPartPicker, with a compatibility engine and price tracking. The company closed in November 2026, and I froze the site into a static demo that serves the full catalog, guides, builds, and price history with no database behind it.",
      detailBullets: [
        "Parts catalog: The configurator covers 429 products in 17 categories from 66 brands, described by 74 typed spec fields.",
        "Compatibility engine: Thirteen pure TypeScript rules cover wheel and base ecosystems, torque against rig rating, mounting, and displays against compute. Each conflict is marked as incompatible, a warning, or a note, with an adapter suggested where one would fix it.",
        "Rig builder: It keeps a running total, exports the build, and gives each parts list a permanent link. Around it are side-by-side compare, tier guides, and a gallery of builds.",
        "Price history: Tracking ran from Aug 2 to Nov 30, 2026 and collected about 51,000 daily price points. Every product page shows its own history.",
      ],
      image: "/assets/proj-trophysim-home.webp",
      imageCaption: "The home page, now an archived demo.",
      imageAlt: "The archived TrophySim home page, headed Turnkey racing simulators, delivered, beside a sim racing rig",
      figures: [
        {
          src: "/assets/proj-trophysim-builder.webp",
          alt: "The TrophySim rig configurator with a sample build filled in, priced part by part, and no compatibility issues",
          caption: "The configurator with a sample build.",
        },
      ],
      link: "https://trophysim.graymarshall.dev",
      linkLabel: "Open the demo",
      linkNote: "Archived demo, frozen Nov 30, 2026",
      repo: "https://github.com/GrayM8/trophysim-archive",
      seoDescription:
        "Archived sim racing rig configurator: a 429-product catalog, a 13-rule compatibility engine, and price history, frozen as a static demo in November 2026.",
    },
    {
      title: "Pintos OS Kernel",
      tagline: "Class project, built by a team: scheduling, virtual memory, and file systems",
      tech: ["C", "Operating Systems"],
      status: "Archived",
      year: "2025",
    },
    {
      title: "chArm-v3 CPU Simulator",
      tagline: "Class project: a cycle-accurate pipelined CPU and cache",
      tech: ["C", "Computer Architecture"],
      status: "Archived",
      year: "2025",
    },
    {
      title: "Dynamic Memory Allocator",
      tagline: "Class project: an explicit free list with coalescing and validation",
      tech: ["C", "Memory Management"],
      status: "Archived",
      year: "2024",
    },
    {
      title: "Command Interpreter",
      tagline: "Class project: command parsing and execution control",
      tech: ["C", "Systems"],
      status: "Archived",
      year: "2024",
    },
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
      logo: "/assets/logo-neuralink.svg",
      bullets: ["On the Implant team."],
      skills: [],
    },
    {
      title: "Autonomous Systems Lead",
      org: "Longhorn Racing (FSAE EV)",
      period: "Jul 2026 – Present",
      url: "https://www.longhornracing.org",
      location: "Austin, TX",
      logo: "/assets/logo-lhr.webp",
      bullets: [
        "Founded and lead Longhorn Racing Electric’s first autonomous driving program. Recruited, interviewed, and onboarded five engineers across perception, state estimation, planning and control, simulation, and safety, and wrote the approved roadmap to retrofit Orion, the team’s electric FSAE car, to drive itself.",
        "Architected a 22-package ROS 2 Jazzy driverless stack (32K lines of Python and C++, 38K lines of tests) and authored 82 of its first 119 merged PRs: Euclidean-clustering LiDAR cone detection with camera color classification, EKF state estimation, Delaunay track building, 20 Hz adaptive-lookahead pure pursuit, a five-state FSAE mission state machine, and a safety supervisor.",
        "Lead the Python-to-C++ port: wrote the template, the parity tests, and the safety and mission nodes, with teammates porting five more. Each is checked against its Python original on recorded data, and the C++ tests run under ASan and TSan in CI.",
        "Engineered a simulation-first pipeline with Catmull-Rom procedural tracks, FOV-limited sensor simulation, and three swappable physics backends (kinematic, Gazebo Harmonic, and a Modelica vehicle-dynamics FMU) behind one ROS 2 topic surface. In simulation, the stack passed 35 of 35 runs in automated acceptance testing, backed by a fault matrix of 12 failure cases at three speeds.",
        "Began hardware bring-up with Livox Mid-360 LiDAR acceptance tests and a Jetson AGX Orin running the car-side stack at about 11 W on replayed sensor data, supported by colcon CI on GitHub Actions, a Docker dev container, a test-gated merge queue, and the docs.lhre.org onboarding site.",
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
      period: "Mar 2026 – Present",
      url: "https://www.pitlanesystems.com",
      location: "Austin, TX",
      logo: "/assets/logo-pitlane.svg",
      bullets: [
        "Founded PitLane Systems to build broadcast software for sim racing leagues; selected as a 2026 McCombs Entrepreneur Summer Fellow at UT Austin and named Official Broadcasting Partner and Gold Tier Sponsor of Longhorn Sim Racing’s Fall 2026 Lone Star Cup.",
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
      period: "Mar 2025 – Dec 2026",
      // Without an exact day the role would read as current through Dec 31.
      end: "2026-12-20",
      url: "https://www.longhornsimracing.org",
      location: "Austin, TX",
      logo: "/assets/logo-lsr.webp",
      bullets: [
        "Co-founded Longhorn Sim Racing and led the build of its Next.js 16 and Postgres platform for 170+ members: race-condition-safe registration with SELECT FOR UPDATE locks, Stripe webhooks, and a Shopify GraphQL store.",
        "Built the system that runs the club’s competitions: race results, driver profiles, and season standings for the streamed Lone Star Cup league, plus race calendars and event waitlists.",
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
      title: "Telemetry Software Engineer",
      org: "Longhorn Racing (FSAE EV)",
      period: "Aug 2024 – Jul 2026",
      url: "https://www.longhornracing.org",
      location: "Austin, TX",
      logo: "/assets/logo-lhr.webp",
      bullets: [
        "Co-built Longhorn Racing Electric’s telemetry system: Rust daemons on a Pi CM5 sample 71 CAN packets (195 signals, up to 333 Hz) into 100 Hz protobuf snapshots, uplinked over cellular MQTT into Kafka, gRPC, PostgreSQL, and 39 Grafana dashboards.",
        "Owned the Next.js and React web tool as its top contributor: the React rebuild, auth, responsive layouts, and the first Kafka-backed live viewer, built with teammates and used by strategists and the driver.",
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
    period: "Aug 2024 – May 2028 (expected)",
    location: "Austin, TX",
    logo: "/assets/logo-texas.webp",
    coursework: [
      "Data Structures",
      "Computer Architecture",
      "Operating Systems",
      "Cloud Computing",
      "Machine Learning I",
      "Modern Web Applications",
      "iOS Mobile Computing",
    ],
  },
  skills: {
    Languages: [
      "TypeScript",
      "Python",
      "C++",
      "Rust",
      "C",
      "SQL",
      "Lua",
      "Swift",
      "Java",
      "Assembly",
    ],
    Robotics: [
      "ROS 2",
      "Gazebo",
      "LiDAR",
      "State Estimation",
      "Path Planning",
      "Control Systems",
      "Foxglove",
      "Jetson",
    ],
    Systems: [
      "Distributed Systems",
      "Real-Time",
      "WebSockets",
      "Kafka",
      "MQTT",
      "Protobuf",
      "CAN Bus",
      "Embedded Linux",
      "OBS",
    ],
    Frameworks: [
      "React",
      "Next.js",
      "Node.js",
      "Electron",
      "Tailwind",
      "Prisma",
      "Drizzle",
      "Zod",
      "Better Auth",
    ],
    Infra: [
      "PostgreSQL",
      "Supabase",
      "Neon",
      "Firebase",
      "Cloudflare Workers",
      "Durable Objects",
      "AWS",
      "Docker",
      "GitHub Actions",
      "Bazel",
      "Grafana",
      "Vercel",
      "Stripe",
    ],
    Practices: [
      "Simulation Testing",
      "CI/CD",
      "Performance Analysis",
      "Reliability Engineering",
      "SEO",
      "Technical Leadership",
      "Entrepreneurship",
    ],
  },
  notes: [
    {
      title: "A small fix to the Bevy game engine",
      date: "Nov 2026",
      tag: "open source",
      read: "2 min",
      url: "https://github.com/bevyengine/bevy/pull/26657",
      description:
        "Sprites were being drawn in the wrong place on DirectX 12 because of a shader compiler bug. My six-line workaround was merged upstream.",
    },
    {
      title: "PitLane Director AC: five releases in nine days",
      date: "Aug 2026",
      tag: "release",
      read: "5 min",
      url: "https://www.pitlanesystems.com/changelog",
      description:
        "Versions 0.2.4 to 0.2.8 shipped between Aug 10 and Aug 18: browser sign-in, a hotkey for every command, workspaces with tear-off windows, overlay packs that update themselves, and crash reports that scrub personal data before they leave the machine.",
      lead: true,
    },
    {
      title: "Longhorn Sim Racing names PitLane Systems its Official Broadcasting Partner",
      date: "May 2026",
      tag: "partnership",
      read: "3 min",
      url: "https://www.pitlanesystems.com/blog/longhorn-sim-racing-official-broadcasting-partner",
      description:
        "PitLane became Official Broadcasting Partner and Gold Tier Sponsor of the Fall 2026 Lone Star Cup, run by the club I co-founded. PitLane grew out of its broadcast booth.",
    },
    {
      title: "PitLane Systems Selected as a 2026 McCombs Entrepreneur Summer Fellow",
      date: "Apr 2026",
      tag: "milestone",
      read: "2 min",
      url: "https://www.pitlanesystems.com/blog/mccombs-entrepreneur-summer-fellow-2026",
      description:
        "The Harkey Institute at UT Austin’s McCombs School of Business backed PitLane Systems through its 2026 Entrepreneur Summer Fellowship.",
    },
    {
      title: "Announcing PitLane Systems",
      date: "Apr 2026",
      tag: "founder",
      read: "3 min",
      url: "https://www.pitlanesystems.com/blog/announcing-pitlane-systems",
      description:
        "Over a year of producing sim racing broadcasts at UT Austin, and we kept hitting the same wall: the tool we needed didn’t exist. So I built it.",
    },
  ],
};
