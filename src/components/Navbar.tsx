'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, Sparkles, Radio, BookMarked } from 'lucide-react';

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-accent-cyan to-accent-emerald flex items-center justify-center shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform duration-200">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-slate-100 tracking-tight group-hover:text-white transition-colors">
                OAuth Compass
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-brand-500/15 text-brand-400 border border-brand-500/30">
                APM v1.0
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Day-1 Sandbox to Day-2 Production Playbooks
            </p>
          </div>
        </Link>

        {/* Navigation links & status */}
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-slate-300 font-mono text-[11px]">RFC 8414 Probe: Active</span>
          </div>

          <nav className="flex items-center gap-1 sm:gap-3 text-sm">
            <Link
              href="/#investigator"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
              <span>Live Investigator</span>
            </Link>
            <Link
              href="/#library"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              <BookMarked className="w-3.5 h-3.5 text-brand-400" />
              <span>Showcase</span>
            </Link>
            <Link
              href="/#methodology"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
            >
              <Radio className="w-3.5 h-3.5 text-accent-amber" />
              <span>Epistemic Framework</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

