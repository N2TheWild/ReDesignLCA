import { cn } from '@/lib/utils';
import { TOX_BADGE, TOX_NOTE, type ToxLevel } from '@/lib/toxicity';

/** A relative toxicity level (Low / Medium / High); the word carries the meaning, not just the colour. */
export function ToxBadge({ level, className }: { level: ToxLevel | null; className?: string }) {
  if (!level) return <span className="text-muted-foreground">—</span>;
  return (
    <span title={TOX_NOTE} className={cn('inline-flex rounded px-1.5 py-0.5 text-xs font-semibold', TOX_BADGE[level], className)}>
      {level}
    </span>
  );
}
