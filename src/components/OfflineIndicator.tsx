import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="shrink-0 px-4 py-2 bg-amber-50 dark:bg-amber-950/70 border-b border-amber-200 dark:border-amber-900/70 text-amber-950 dark:text-amber-100 text-xs font-medium flex items-center justify-center gap-2 text-center"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
      <span>
        Modo offline — suas conversas e memórias salvas continuam disponíveis localmente.
      </span>
    </div>
  );
}
