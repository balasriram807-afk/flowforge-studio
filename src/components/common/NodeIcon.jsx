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
