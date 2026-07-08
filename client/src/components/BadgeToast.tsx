import { useEffect } from 'react';
import type { Badge } from '../lib/badges';

interface BadgeToastProps {
  badge: Badge | null;
  onDismiss: () => void;
}

export function BadgeToast({ badge, onDismiss }: BadgeToastProps) {
  useEffect(() => {
    if (!badge) return;
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [badge, onDismiss]);

  if (!badge) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[80]">
      <div className="bg-surface border border-orange-500/40 rounded-xl shadow-2xl p-4 flex items-center gap-3 max-w-xs">
        <span className="text-3xl">{badge.emoji}</span>
        <div>
          <p className="text-xs text-orange-400 font-medium">Yeni rozet!</p>
          <p className="font-semibold text-primary text-sm">{badge.title}</p>
          <p className="text-xs text-muted">{badge.description}</p>
        </div>
      </div>
    </div>
  );
}
