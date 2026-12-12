import React from 'react';

export const CHATREALS_AVATAR_URL =
  '/assets/aistudio/_Upload-from-mobile-1796893271_IMG-20261210-WA0000_6a01591b.jpg';

export function NeonHeartIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={`chatreals-heart-glow shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M16 27.2C15.5 27.2 15 27 14.6 26.7C9.4 22.4 4.2 17.7 4.2 11.4C4.2 7.5 7.2 4.6 10.9 4.6C13.1 4.6 15 5.7 16 7.3C17 5.7 18.9 4.6 21.1 4.6C24.8 4.6 27.8 7.5 27.8 11.4C27.8 17.7 22.6 22.4 17.4 26.7C17 27 16.5 27.2 16 27.2Z"
        stroke="#FF008A"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RainbowProfileAvatar({
  userName,
  sizeClass = 'w-10 h-10',
}: {
  userName?: string;
  sizeClass?: string;
}) {
  const initial = userName?.trim()?.[0]?.toUpperCase();
  return (
    <span
      className={`chatreals-rainbow-ring inline-flex items-center justify-center rounded-full p-[2.5px] shrink-0 ${sizeClass}`}
    >
      <span className="w-full h-full rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center overflow-hidden border-2 border-white dark:border-zinc-950">
        {initial && initial !== 'V' ? (
          <span className="text-xs font-bold text-slate-700 dark:text-zinc-200">
            {initial}
          </span>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 text-slate-400 dark:text-zinc-400"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 12c2.485 0 4.5-2.015 4.5-4.5S14.485 3 12 3 7.5 5.015 7.5 7.5 9.515 12 12 12Zm0 2.25c-3.038 0-9 1.522-9 4.5V21h18v-2.25c0-2.978-5.962-4.5-9-4.5Z" />
          </svg>
        )}
      </span>
    </span>
  );
}

export function LiveWaveformIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="10" width="2.4" height="5" rx="1.2" fill="#FF008A" />
      <rect x="7.5" y="6" width="2.4" height="12" rx="1.2" fill="#FF008A" />
      <rect x="12" y="8.5" width="2.4" height="8" rx="1.2" fill="#FF008A" />
      <path
        d="M18.5 3.5L19.3 5.7L21.5 6.5L19.3 7.3L18.5 9.5L17.7 7.3L15.5 6.5L17.7 5.7L18.5 3.5Z"
        fill="#FF008A"
      />
    </svg>
  );
}
