// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import { isOfficialHost, ownership } from '../../utils/ownership';

/** Slim authorship strip under the workspace, so it never covers canvas controls. */
export function OwnershipBar() {
  const official = isOfficialHost(window.location.hostname);
  return (
    <footer className={`ff-ownership${official ? '' : ' ff-ownership-warning'}`}>
      {!official && (
        <span>
          This is not the official FlowForge site. The original is at{' '}
          <a href={ownership.siteUrl}>{ownership.siteUrl.replace('https://', '')}</a>
        </span>
      )}
      <a href={ownership.profileUrl} target="_blank" rel="noopener noreferrer">
        © {ownership.year} Built by {ownership.name} ({ownership.handle})
      </a>
    </footer>
  );
}
