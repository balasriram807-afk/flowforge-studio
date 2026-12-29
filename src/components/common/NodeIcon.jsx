// flowforge-studio (c) 2026 BALA SRI RAM S. (balasriram807-afk). All rights reserved. https://github.com/balasriram807-afk/flowforge-studio
import {
  Play,
  Database,
  Wand2,
  Filter,
  GitBranch,
  Clock,
  TerminalSquare,
  Box,
} from 'lucide-react';

const ICON_MAP = {
  Play,
  Database,
  Wand2,
  Filter,
  GitBranch,
  Clock,
  TerminalSquare,
};

export function NodeIcon({ name, size = 15, className = '' }) {
  const Icon = ICON_MAP[name] || Box;
  return <Icon size={size} className={className} />;
}
