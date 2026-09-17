'use client';

import React from 'react';
import { useNetwork } from '@/lib/context/NetworkContext';

export default function OfflineBanner() {
  const { isOffline, justReconnected } = useNetwork();

  if (!isOffline && !justReconnected) return null;

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[120] pointer-events-none animate-fade-in-down max-w-[92vw]">
      {isOffline && (
        <div className="flex items-center gap-2 bg-[#241c12]/95 border border-[#ffb74d]/40 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-[0_4px_20px_rgba(255,183,77,0.2)] text-[#ffb74d] text-[11px] font-extrabold font-[family-name:var(--font-geist-sans)] tracking-wider uppercase">
          <span className="w-2 h-2 rounded-full bg-[#ffb74d] animate-ping shrink-0" />
          <span>Offline Mode</span>
        </div>
      )}

      {justReconnected && !isOffline && (
        <div className="flex items-center gap-2 bg-[#141f00]/95 border border-[#a1d800]/50 backdrop-blur-md px-4 py-1.5 rounded-full shadow-[0_4px_20px_rgba(161,216,0,0.2)] text-[#a1d800] text-[11px] font-extrabold font-[family-name:var(--font-geist-sans)] tracking-wider uppercase">
          <span className="material-symbols-outlined text-[15px] text-[#a1d800] animate-spin shrink-0">sync</span>
          <span>Connection Restored • Syncing Changes</span>
        </div>
      )}
    </div>
  );
}
