import type { ImageMetadata } from 'astro';

import autoSlug from '../assets/projects/auto-slug.png';
import mcp from '../assets/projects/mcp.png';
import a11yShot from '../assets/projects/a11y.png';
import galleryShot from '../assets/projects/gallery.png';
import kutlassShot from '../assets/projects/kutlass.png';
import melofyShot from '../assets/projects/melofy.png';

export interface Shot {
  src: ImageMetadata;
  alt: string;
  label: string;
  caption: string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  tagline: string;
  year: string;
  role: string;
  status: string;
  summary: string;
  shots?: Shot[];
  /** What the thing actually is. */
  overview: string[];
  /** The reason it exists. */
  why: string[];
  /** Technical calls worth explaining to another engineer. */
  decisions: { title: string; description: string }[];
  /** What actually cost time. */
  hard: { title: string; description: string }[];
  /** Honest current state, including what it is not. */
  honest: string[];
  tech: string[];
  links: { label: string; href: string; external?: boolean }[];
  deprecated?: boolean;
  deprecationNote?: string[];
}

export const projects: Project[] = [
  {
    slug: 'melofy',
    title: 'Melofy',
    category: 'AI · Web Platform',
    tagline:
      'Lyrics in your language, moving in time with the song. A web app, a browser extension, and a harness to check whether the translations are any good.',
    year: '2025',
    role: 'Creator',
    status: 'Live',
    summary: `Melofy syncs translated lyrics to whatever's playing on Spotify, YouTube Music, or Apple Music. Line by line, against the playhead, in your language. Translation runs through Gemini in two passes for accuracy. Ten free translations to start, then bring your own API key.`,
    shots: [
      {
        src: melofyShot,
        alt: 'The Melofy home screen, with a language picker and buttons to connect Spotify, YouTube Music, and Apple Music.',
        label: 'melofy.temi.codes',
        caption:
          'The entry screen. Pick a target language, connect a service, and the lyrics follow whatever is playing.',
      },
    ],
    overview: [
      'Melofy watches what you are playing and shows the lyrics in a language you read, one line at a time, against the playhead. Timed lyrics come from LRCLIB. The translation goes through Gemini.',
      'It is three things in one repository: a Next.js web app, an MV3 browser extension that puts a lyrics panel inside YouTube Music, and a separate harness that scores translation quality against reference translations.',
    ],
    why: [
      'I listen to a lot of music in languages I do not read. The translations that exist are static blocks of prose sitting under the original, and by the time you have found the right line the song has moved on.',
      'I wanted the line to arrive when the line arrives. That is the whole idea, and nothing I could find actually did it.',
      'The second reason was that I wanted to build an LLM feature and be able to say something concrete about whether the output was good. That turned out to be the harder half of the project.',
    ],
    decisions: [
      {
        title: 'Two passes, because one pass translates badly',
        description:
          'A line-at-a-time translation with no context flattens slang and idiom into nonsense. So the first pass writes a brief for the song, covering theme and a small glossary, and the second pass translates each line against that brief. Lines stream back as NDJSON so they appear as they finish instead of after the whole song.',
      },
      {
        title: 'Four cache layers, keyed on the song',
        description:
          'IndexedDB in the browser, then Redis, then MongoDB, then LRCLIB and the model. The key is a normalized hash of artist, title, and target language. A popular song is translated once for everybody, which is the only reason the free tier is affordable at all.',
      },
      {
        title: 'One policy module for both clients',
        description:
          'The web app and the extension both go through a single translation service on the server. Cache lookups, the free limit, key handling, and error shapes live there. Two clients reimplementing the same rules would have drifted within a month.',
      },
      {
        title: 'An eval harness that imports nothing from the product',
        description:
          'It talks to a running instance over HTTP. Because it shares no code, it measures what is actually deployed rather than a convenient internal function. A second model scores fidelity, fluency, and idiom handling against references, and Langfuse traces let me walk a bad score back to the exact call.',
      },
    ],
    hard: [
      {
        title: 'YouTube Music will not tell you what is playing',
        description:
          'There is no API for it, so the extension reads the player out of the page. That is a scraper against a UI I do not control and cannot pin, and it will break when Google reshuffles a class name.',
      },
      {
        title: 'Paying for other people to use it',
        description:
          'Every translation costs money. There is a daily limit per address, stored hashed, and past that you supply your own key. Keys are encrypted in transit and never written to the database, because I did not want to run a service that accumulates other people API keys.',
      },
      {
        title: 'Deciding whether a translation is actually good',
        description:
          'There is no clean metric for "kept the meaning". Scoring with a second model works well enough to catch regressions between model versions, but it agrees with me less often than I would like, and I do not treat the number as ground truth.',
      },
    ],
    honest: [
      'This is a side project with a free tier I pay for. Ten translations, then bring your own key.',
      'The extension supports YouTube Music only. Spotify and Apple Music connect on the web, and the extension has no equivalent for them.',
      'Translation quality is uneven across languages. It is good for the ones I can check and unverified for the ones I cannot.',
      'The eval harness measures fidelity, fluency, and idiom. It does not measure whether the timing feels right, which is the thing people actually notice.',
      'There is no mobile app, and the web app on a phone is usable rather than good.',
    ],
    tech: [
      'Next.js',
      'TypeScript',
      'Gemini',
      'MongoDB',
      'Redis',
      'WXT',
      'Turborepo',
      'Langfuse',
    ],
    links: [
      { label: 'Live demo', href: 'https://melofy.temi.codes', external: true },
      {
        label: 'GitHub',
        href: 'https://github.com/iamTMTY/melofy',
        external: true,
      },
    ],
  },
  {
    slug: 'kutlass',
    title: 'Kutlass',
    category: 'React · Developer Tooling',
    tagline:
      'A drop-in React component that puts a full video editor inside your app. Published on npm, runs entirely in the browser.',
    year: '2025',
    role: 'Creator',
    status: 'Live',
    summary: `Install it from npm and mount one component to get a full video editor in a React app: trim, crop, filter, annotate and export, none of it touching a server. WebCodecs handles decode/encode wherever the browser supports it, FFmpeg compiled to WASM picks up the rest. The source file never leaves the user's machine.`,
    shots: [
      {
        src: kutlassShot,
        alt: 'The Kutlass landing page, with the editor mounted below the headline showing a tool rail of Trim, Crop, Finetune, Filter, Speed, and Audio.',
        label: 'kutlass.vercel.app',
        caption:
          'The demo page mounts the real component. The tool rail on the left is the whole editor surface.',
      },
    ],
    overview: [
      'Kutlass is an embeddable video editor for React apps. One component gives you trim, crop, speed, per-clip audio, filters, annotations, text and stickers, and export, with no backend behind it.',
      'Export presets do the choosing for you. Reel, Story, Square, YouTube, X, and WebM each set format, resolution, frame rate, and crop together, so the common case is one click instead of six correct decisions.',
    ],
    why: [
      'WebCodecs shipped and I wanted to find out how far it went. The question was how much of a real editing pipeline the browser could carry on its own.',
      'The thing that kept me going was that the alternative for a small edit is genuinely bad. Trimming ten seconds off a clip should not require a desktop install or an upload to somebody else server, and for a React product there was no drop-in that avoided both.',
      'Keeping the footage on the device was a nice property rather than the goal. It falls out of the architecture for free once you decide there is no backend.',
    ],
    decisions: [
      {
        title: 'Edits are a list of operations, not pixels',
        description:
          'Every cut, crop, filter, and annotation is an ordered operation. Preview replays the list, and only export materializes it. That is also why undo and redo across the full history are close to free rather than a snapshot problem.',
      },
      {
        title: 'WebCodecs first, FFmpeg WASM behind it',
        description:
          'WebCodecs gets hardware decode and encode where the browser supports the codec. Anything it will not do falls to FFmpeg in a Web Worker, so a slow filter never blocks the interface. The editor probes what is available at runtime rather than sniffing the user agent.',
      },
      {
        title: 'Frames stream in chunks',
        description:
          'The editor never holds a fully decoded file in memory. Frames move through the pipeline in groups, which is the only reason longer clips and multi-clip exports work at all in a tab.',
      },
    ],
    hard: [
      {
        title: 'The codec support matrix',
        description:
          'WebCodecs support varies by browser and by codec, and the failure mode is silence rather than an error. Runtime probing plus a WASM fallback covers it, but testing that matrix honestly is tedious and I have not covered all of it.',
      },
      {
        title: 'Keeping the WASM payload sane',
        description:
          'A full FFmpeg build is enormous. This one is trimmed to the formats and filters the editor actually uses and loaded lazily, so mounting the component does not pull it. It is still the largest thing in the bundle by a wide margin.',
      },
      {
        title: 'Audio drifting away from video',
        description:
          'Seek, trim, speed from 0.25x to 4x, and export each give timestamps a chance to slip. Most of the debugging time on this project went into sync, and it is the part I would rewrite first.',
      },
    ],
    honest: [
      'It is built for short clips. Long files and 4K will push a tab harder than is comfortable, and memory is the first thing to give.',
      'It is not a replacement for a real editor. There is no multi-track timeline, no keyframing, and no colour grading.',
      'Export speed depends entirely on whether WebCodecs will take your codec. On the WASM path it is a lot slower.',
    ],
    tech: [
      'React',
      'WebCodecs',
      'FFmpeg WASM',
      'Web Workers',
      'Canvas',
      'TypeScript',
    ],
    links: [
      {
        label: 'Live demo',
        href: 'https://kutlass.vercel.app/',
        external: true,
      },
      {
        label: 'npm',
        href: 'https://www.npmjs.com/package/kutlass',
        external: true,
      },
    ],
  },
  {
    slug: 'a11y-auditor',
    title: 'A11y Auditor',
    category: 'Accessibility · Dev Tooling',
    tagline:
      'Point it at a URL or paste a snippet, and get WCAG failures with the rule, the level, and the numbers behind them.',
    year: '2025',
    role: 'Creator',
    status: 'Live',
    summary: `A11y Auditor renders pages in real Chromium, then runs them through axe-core to surface accessibility violations, each one tagged with its WCAG rule and conformance level, filterable by severity and category, with the exact contrast ratio measured against the threshold it missed.`,
    shots: [
      {
        src: a11yShot,
        alt: 'A11y Auditor showing sixteen errors found in a pasted HTML snippet, each card naming a WCAG rule such as color-contrast, image-alt, and heading-order.',
        label: 'a11y-auditor.vercel.app',
        caption:
          'A real scan of a deliberately broken snippet. Each finding carries its WCAG rule, level, and for contrast the measured ratio against the threshold.',
      },
    ],
    overview: [
      'A11y Auditor takes a URL or an HTML snippet, loads it in headless Chromium, and runs axe-core against the rendered page. Because it is a real browser, CSS, web fonts, and client-rendered markup are all in scope.',
      'The output is organised around the WCAG rule rather than the axe rule id, with a score, counts by severity, and filters for category. Contrast failures show the measured ratio, the required ratio, and the font size that decides which threshold applies.',
    ],
    why: [
      'I was running axe in devtools on every project and re-reading the same wall of JSON each time. I wanted the same information in a form I could look at without parsing it in my head.',
      'The second reason is that most quick checkers read raw HTML, which misses anything that only exists after JavaScript runs. That covers most of what I actually build, so a checker that does not render the page was not useful to me.',
      'I also wanted output that named the WCAG criterion directly. Most checkers report their own rule ids and assume you already know what maps to what, which is the part that makes accessibility work feel gatekept.',
    ],
    decisions: [
      {
        title: 'axe-core does the rules, I do the presentation',
        description:
          'Reimplementing WCAG checks would be a mistake. axe-core is maintained and trusted, so the work here is mapping its tags onto the success criteria and levels people are actually audited against, and making the result readable.',
      },
      {
        title: 'Real Chromium, one engine for both inputs',
        description:
          'Playwright loads the page and runs its JavaScript before axe sees the DOM. Pasted snippets render into the same headless page, so the URL path and the snippet path share one code path rather than drifting apart.',
      },
      {
        title: 'A remote browser in production',
        description:
          'Serverless runtimes do not ship a browser. In production a configured remote CDP endpoint is tried first, because waiting for a local launch that is guaranteed to fail wastes seconds on every scan. In development the local install wins.',
      },
    ],
    hard: [
      {
        title: 'Automated checks find a minority of real problems',
        description:
          'Roughly a third of WCAG is machine-checkable, and the rest needs a person. axe also ships best-practice rules that are not WCAG requirements. Presenting a score without being clear about both is how these tools mislead people, and it is the part I am least satisfied with.',
      },
      {
        title: 'Scans are slow and that is structural',
        description:
          'Booting a browser and rendering a page takes tens of seconds. The scan in the screenshot took about 48 seconds end to end. Caching helps on repeats, but the first scan is always going to feel slow.',
      },
      {
        title: 'Repeated failures still read as separate problems',
        description:
          'One bad colour pair used in twenty places currently shows up as twenty findings. Collapsing those into a single decision is the next thing worth building and the change that would make the tool genuinely good.',
      },
    ],
    honest: [
      'The rule engine is axe-core, not mine. This adds real browser rendering, the mapping onto WCAG criteria and levels, and the presentation.',
      'A clean report does not mean an accessible page. It means the automated subset passed.',
      'Findings are not yet deduplicated, so the issue count reads higher than the number of actual fixes.',
      'The hosted version runs on a free tier and depends on a remote browser, so a scan can time out on a heavy page.',
    ],
    tech: ['Next.js', 'TypeScript', 'axe-core', 'Playwright', 'Tailwind CSS'],
    links: [
      {
        label: 'Live demo',
        href: 'https://a11y-auditor.vercel.app/',
        external: true,
      },
      {
        label: 'GitHub',
        href: 'https://github.com/iamTMTY/accessibility-audit',
        external: true,
      },
    ],
  },
  {
    slug: 'auto-slug',
    title: 'Auto Slug',
    category: 'Strapi · Developer Tooling',
    tagline:
      'A Strapi v5 custom field that writes the slug as you type and keeps it unique.',
    year: '2025',
    role: 'Creator & Maintainer',
    status: 'Open Source',
    summary:
      'Auto Slug is a Strapi plugin that generates slugs automatically from any source field you pick in the Content-Type Builder. Duplicates get a numeric suffix, accents normalize, regeneration rules are configurable per field and the same logic runs server-side for entries created through the API, not just the admin panel.',
    shots: [
      {
        src: autoSlug,
        alt: 'The Strapi Content-Type Builder dialog for adding an Auto Slug field, on the Advanced Settings tab, showing four auto-generation checkboxes and a required-field toggle.',
        label: 'Content-Type Builder · Advanced settings',
        caption:
          'The rules that decide when not to regenerate. Auto-generate on creation, stop after a manual edit, preserve on edit, and backfill empty slugs are all per field, because a blog post and a landing page want different answers.',
      },
    ],
    overview: [
      'Auto Slug adds a custom field type to Strapi v5. The field knows which text field it derives from, generates in the admin panel as you type, and enforces uniqueness on write.',
      'The interesting part is not turning a title into a slug. That is twenty lines. The interesting part is deciding when to stop doing it, which is why five of the settings are about when not to regenerate.',
    ],
    why: [
      'I wrote the same lifecycle hook for the third time, slightly differently each time, and decided to package it instead of writing it a fourth.',
      'The specific thing that pushed me over was the split between the admin panel and the API. A hook written for the admin does not run when an entry arrives over REST, so slugs go quietly missing, and I had been patching that per project.',
    ],
    decisions: [
      {
        title: 'A custom field rather than a lifecycle hook',
        description:
          'A custom field travels with the content type and is configured in the Content-Type Builder. A hook sits in project code where the next developer has to know it exists. This was the whole reason to build it as a plugin rather than paste a snippet.',
      },
      {
        title: 'Five settings, all about when not to regenerate',
        description:
          'Generate on creation, stop after a manual edit, preserve on edit, backfill empty slugs, and require a value. A blog post and a landing page want different answers, so these are per field rather than per project.',
      },
      {
        title: 'The same slugifier on both sides',
        description:
          'Normalize Unicode and strip diacritics, lowercase, spaces and underscores to hyphens, drop everything else, collapse repeats, trim the ends. Admin and server run identical rules, and tests cover them, because two implementations of this will disagree eventually.',
      },
    ],
    hard: [
      {
        title: 'Knowing when the editor has taken over',
        description:
          'Once somebody hand-edits a slug, regenerating from the title silently destroys their work. Tracking that handover per entry, and getting it to survive a page reload, was more fiddly than the slug logic itself.',
      },
      {
        title: 'An existing entry is not a new entry',
        description:
          'A published entry must keep its slug, because links depend on it. An entry with an empty slug should behave like a new one. Most of the admin-side code is separating those two cases.',
      },
    ],
    honest: [
      'It is a small plugin that does one thing. In the Content Manager it looks like an ordinary text field that fills itself in, which is the point.',
      'It targets Strapi v5 only. I have no plans to support v4.',
      'Uniqueness is checked with a query and then a write, so a genuinely concurrent create could still collide. In a CMS admin that has not happened to me, but it is not airtight.',
      'I maintain it because I use it. Issues get looked at when I have time, not on any schedule.',
    ],
    tech: ['Strapi v5', 'React', 'Node.js', 'Strapi Design System', 'Jest'],
    links: [
      {
        label: 'npm',
        href: 'https://www.npmjs.com/package/strapi-auto-slug',
        external: true,
      },
      {
        label: 'GitHub',
        href: 'https://github.com/iamTMTY/strapi-auto-slug',
        external: true,
      },
    ],
  },
  {
    slug: 'gallery',
    title: 'Gallery',
    category: 'Vue · Frontend',
    tagline:
      'An Unsplash browser built to learn Vue 3, aimed at one problem: an image grid that does not jump.',
    year: '2024',
    role: 'Creator',
    status: 'Live',
    summary:
      'Search Unsplash, scroll for more, open a photo full size. Skeleton placeholders occupy the grid slots their images will take, so the layout stays still while pages load.',
    shots: [
      {
        src: galleryShot,
        alt: 'The Gallery app showing a search field above a grid of Unsplash photographs at varying heights.',
        label: 'masonry-unsplash.netlify.app',
        caption:
          'Cards vary in height from CSS grid row spans. No layout library, and no JavaScript measuring anything.',
      },
    ],
    overview: [
      'Gallery reads the Unsplash API and presents it as a stacked grid with keyword search, infinite scroll, and a lightbox. It is built on Vue 3 with the Composition API and TypeScript.',
      'The whole app is arranged around one goal: the layout must not move while content arrives. Everything else follows from that.',
    ],
    why: [
      'I wanted to learn the Vue 3 Composition API properly rather than read about it, so I needed a small project with a real problem in it.',
      'I picked an image grid because layout shift is the one genuinely interesting thing in an otherwise simple app. A grid that reflows every time a photo decodes is the difference between an app feeling fast and feeling broken, and getting that right is more subtle than it looks.',
      'It is a small app built to learn a framework, and the layout-shift work in it is the part worth reading.',
    ],
    decisions: [
      {
        title: 'Skeletons are real list items',
        description:
          'The list holds either a photo or a skeleton marker. Placeholders take the exact grid slots their photos will take, so an arriving image replaces one in place and nothing below it moves. This is the whole trick, and it is why the grid holds still.',
      },
      {
        title: 'Masonry from CSS grid, nothing else',
        description:
          'Fine auto-rows plus alternating row spans give the staggered look. No layout library and no JavaScript measuring element heights, which also means no second reflow after measurement.',
      },
      {
        title: 'Pagination guarded on three conditions',
        description:
          'A throttled scroll watcher fires the next page at the bottom, but only when no request is open, no error is showing, and the last page has not been reached. Infinite scroll without those guards hammers the API past the end of the results.',
      },
    ],
    hard: [
      {
        title: 'Failing without stranding the user',
        description:
          'When a page request fails, the list truncates back to the last complete page so the skeletons do not sit there forever, and a retry re-requests exactly that page. Getting the rollback right took longer than the happy path.',
      },
      {
        title: 'One list serving two modes',
        description:
          'Browse and search hit different endpoints, return different shapes, and disagree about whether a total page count exists. Normalising on the way in keeps the view identical for both, but the pagination guard has to treat an unknown total as open-ended without looping.',
      },
    ],
    honest: [
      'Built in 2024 as my first project on Vue 3.',
      'The Unsplash access key is bundled into the client, which is fine for a public demo and wrong for anything real.',
      'There is no backend, no caching, and no error reporting beyond a retry button.',
    ],
    tech: ['Vue 3', 'TypeScript', 'Vite', 'VueUse', 'Axios', 'Unsplash API'],
    links: [
      {
        label: 'Live demo',
        href: 'https://masonry-unsplash.netlify.app',
        external: true,
      },
      {
        label: 'GitHub',
        href: 'https://github.com/iamTMTY/cowry-unsplash',
        external: true,
      },
    ],
  },
  {
    slug: 'strapi-mcp-server',
    title: 'MCP Server',
    category: 'MCP · Developer Tooling',
    deprecated: true,
    tagline:
      'It exposed a Strapi v5 instance to AI agents over the Model Context Protocol, under the permissions the instance already had.',
    year: '2025',
    role: 'Creator & Maintainer',
    status: 'Deprecated',
    summary: `Expose a Strapi v5 instance as a Model Context Protocol (MCP) server. AI clients (Claude Code, Claude web, Cursor, Codex, opencode, Continue, etc.) authenticate via OAuth 2.1 + PKCE and then call tools to browse content-types, read entries, create/update drafts, list media, and upload files, all governed by Strapi's existing role-based permissions.`,
    shots: [
      {
        src: mcp,
        alt: 'The MCP Server plugin Overview page inside the Strapi admin, with a sidebar of Overview, Clients, Tools, Audit Log and Settings, a status card, a session count, and an empty recent tool calls table.',
        label: 'Strapi admin · MCP Server overview',
        caption:
          'The plugin ran as its own section of the admin. State, resource URL, OAuth mode and whether dynamic client registration is on, then live sessions and an audit trail of every tool call.',
      },
    ],
    deprecationNote: [
      'Strapi ships its own MCP server now. A third-party bridge that exists to expose the same content API stops being worth maintaining the moment the platform does it, and a first-party integration will track internal changes more closely than an outside package can.',
      'The security model was a genuine difference, not a vanity feature. Strapi authenticates with a static admin token: no expiry, no rotation, no per-session identity. This ran every call as a specific user with short-lived rotating tokens, reuse detection, an audit trail, and drafts-only writes. What killed it was not that the gap was imaginary, it was that one unmaintained person cannot responsibly own an OAuth server in other people’s dependency trees, and token scoping is an obvious thing for Strapi to add themselves.',
      'It cannot come back as a plugin either. Strapi’s MCP server lets a plugin register tools through strapi.ai.mcp, but authentication is core and there is no seam for wrapping a different token model around it. Upstream is the only route that work survives.',
      'Use the official server. This page stays up because the design is still worth reading, particularly the PKCE flow and the decision to inherit the permission model rather than invent one.',
    ],
    overview: [
      'The package turned a Strapi instance into an MCP server, so agents like Claude Code and Cursor could work with CMS content directly instead of being told about it.',
      'It read the content types and fields of the running instance at connection time and exposed them as tools, so the tool surface always matched the actual site rather than a schema compiled in at build time.',
    ],
    why: [
      'I was copying content between a Strapi admin and a coding agent by hand, which is slow and exactly the kind of thing that should not be manual.',
      'MCP had just landed and I wanted to build something real against it while the spec was still fresh. Learning a protocol properly means implementing it, not reading about it.',
    ],
    decisions: [
      {
        title: 'PKCE instead of a long-lived token',
        description:
          'An agent is a public client with nowhere safe to keep a secret. PKCE protects the code exchange, tokens expire, and a refresh token carries long sessions. Handing an agent a permanent API token would have been easier and considerably worse.',
      },
      {
        title: 'Inherit Strapi permissions, do not rebuild them',
        description:
          'Every call ran as the authenticated user, so an agent could do exactly what that role could do. A parallel permission system would have needed to stay in sync with the real one forever, and would have been wrong the first time they diverged.',
      },
      {
        title: 'Drafts as the only write path',
        description:
          'Writes created or updated drafts and never published. Given how confidently an agent will produce plausible nonsense, keeping a human between it and live content was not a hard call.',
      },
    ],
    hard: [
      {
        title: 'Errors that mean nothing to a model',
        description:
          'A bare 403 gives an agent nothing to act on, so errors were rewritten into plain explanations like "your role cannot update this content type". Getting an agent to self-correct rather than retry the same call was most of that work.',
      },
      {
        title: 'Schemas competing for the context window',
        description:
          'A large Strapi instance has a lot of content types, and every tool schema shares space with everything else the agent is holding. Keeping the surface lean enough to be usable on a big site was a constant trim.',
      },
    ],
    honest: [
      'Deprecated. Strapi ships this natively now and you should use theirs.',
      'It had a small user base, mine included, before Strapi shipped their own.',
      'The per-user OAuth model is still something Strapi’s native server does not do. I think that gap is worth closing upstream rather than in a competing package.',
    ],
    tech: ['TypeScript', 'MCP SDK', 'Strapi v5', 'OAuth 2.1 + PKCE', 'Node.js'],
    links: [
      {
        label: 'npm',
        href: 'https://www.npmjs.com/package/strapi-mcp-server',
        external: true,
      },
      { label: 'GitHub', href: 'https://github.com/iamTMTY', external: true },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
