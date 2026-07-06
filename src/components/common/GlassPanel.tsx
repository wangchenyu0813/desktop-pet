import type { ReactNode } from 'react';

type GlassPanelProps = {
  children: ReactNode;
  className?: string;
};

export function GlassPanel({ children, className = '' }: GlassPanelProps) {
  return <section className={`rounded-2xl border border-white/70 bg-white/72 p-5 shadow-glass backdrop-blur-xl ${className}`}>{children}</section>;
}
