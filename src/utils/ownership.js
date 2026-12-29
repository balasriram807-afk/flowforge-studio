// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
/** Single source of truth for authorship details shown on the site. */
export const ownership = {
  name: 'BALA SRI RAM S.',
  handle: 'balasriram807-afk',
  profileUrl: 'https://github.com/balasriram807-afk',
  repoUrl: 'https://github.com/balasriram807-afk/flowforge-studio',
  siteUrl: 'https://flowforge-studio-ten.vercel.app',
  year: 2026,
};

/** Hosts allowed to run without the "not the official site" notice. Add custom domains here. */
const OFFICIAL_HOSTS = ['flowforge-studio-ten.vercel.app', 'localhost', '127.0.0.1'];

/** This project's own Vercel preview and branch URLs. */
const OWN_VERCEL_HOST = /^flowforge-studio-([a-z0-9-]+-)?no-name-b1cd\.vercel\.app$/;

export function isOfficialHost(hostname) {
  return OFFICIAL_HOSTS.includes(hostname) || OWN_VERCEL_HOST.test(hostname);
}

export function logOwnership() {
  console.info(
    `FlowForge\n© ${ownership.year} ${ownership.name} (${ownership.handle}). All rights reserved.\n${ownership.siteUrl}`
  );
}
