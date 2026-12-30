export interface Item {
  id: string;
  kind: 'job' | 'project' | 'email';
  title: string;
  meta: string;
  text: string;
  links: { label: string; href: string }[];
}

/** In spiral order, from the middle outwards. Project ids match their old page addresses. */
export const items: Item[] = [
  {
    id: 'spinel',
    kind: 'job',
    title: 'Spinel',
    meta: 'Frontend Engineer, 2021 to 2024',
    text: 'Built React and TypeScript apps for consulting clients.',
    links: [],
  },
  {
    id: 'lifebank',
    kind: 'job',
    title: 'LifeBank',
    meta: 'Web & Mobile Engineer, 2023 to 2024',
    text: 'Built React Native apps for ordering and tracking critical medical supplies, plus internal web tools.',
    links: [],
  },
  {
    id: 'gallery',
    kind: 'project',
    title: 'Gallery',
    meta: 'Project, 2024',
    text: 'A Vue 3 Unsplash browser with a photo grid that has no layout shift.',
    links: [
      { label: 'Live demo', href: 'https://masonry-unsplash.netlify.app' },
      { label: 'GitHub', href: 'https://github.com/iamTMTY/cowry-unsplash' },
    ],
  },
  {
    id: 'peerless',
    kind: 'job',
    title: 'Peerless',
    meta: 'Senior Frontend Engineer, 2024 to 2025',
    text: 'Frontend team lead on SEABaaS, Sterling Bank’s core banking platform, which handles over 2 billion transactions a year.',
    links: [],
  },
  {
    id: 'shortpoint',
    kind: 'job',
    title: 'ShortPoint',
    meta: 'Web Engineer, 2024 to Present',
    text: `Own ShortPoint's web platform end to end. Led its move from Webflow to Astro and Strapi with a 200% performance gain.`,
    links: [],
  },
  {
    id: 'auto-slug',
    kind: 'project',
    title: 'Auto Slug',
    meta: 'Project, 2026',
    text: 'A Strapi v5 plugin that turns any field into a clean, unique slug as you type.',
    links: [
      { label: 'npm', href: 'https://www.npmjs.com/package/strapi-auto-slug' },
      { label: 'GitHub', href: 'https://github.com/iamTMTY/strapi-auto-slug' },
    ],
  },
  {
    id: 'a11y-auditor',
    kind: 'project',
    title: 'A11y Auditor',
    meta: 'Project, 2026',
    text: 'A webapp that scans a URL or HTML snippet for WCAG failures and names the rule behind each one.',
    links: [
      { label: 'Live demo', href: 'https://a11y-auditor.vercel.app/' },
      {
        label: 'GitHub',
        href: 'https://github.com/iamTMTY/accessibility-audit',
      },
    ],
  },
  {
    id: 'kutlass',
    kind: 'project',
    title: 'Kutlass',
    meta: 'Project, 2026',
    text: 'A full video editor for react apps in one component. All processing happens without a server.',
    links: [
      { label: 'Live demo', href: 'https://kutlass.vercel.app/' },
      { label: 'npm', href: 'https://www.npmjs.com/package/kutlass' },
    ],
  },
  {
    id: 'melofy',
    kind: 'project',
    title: 'Melofy',
    meta: 'Project, 2026',
    text: 'AI lyrics translation that perfectly syncs with streaming platforms: Spotify, YouTube Music and Apple Music.',
    links: [
      { label: 'Live demo', href: 'https://melofy.temi.codes' },
      { label: 'GitHub', href: 'https://github.com/iamTMTY/melofy' },
    ],
  },
  {
    id: 'strapi-mcp-server',
    kind: 'project',
    title: 'Strapi MCP Server',
    meta: 'Project, 2026',
    text: 'A plugin that turns your Strapi v5 instance into an MCP Server.',
    links: [
      { label: 'npm', href: 'https://www.npmjs.com/package/strapi-mcp-server' },
      { label: 'GitHub', href: 'https://github.com/iamTMTY/strapi-mcp-server' },
    ],
  },
  {
    id: 'email',
    kind: 'email',
    title: 'Email me',
    meta: 'salaudeen.t@gmail.com',
    text: 'You can also find me on GitHub and LinkedIn.',
    links: [
      { label: 'Send an email', href: 'mailto:salaudeen.t@gmail.com' },
      { label: 'GitHub', href: 'https://github.com/iamTMTY' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tmtys' },
    ],
  },
];
