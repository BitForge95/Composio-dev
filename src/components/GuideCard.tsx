'use client';

import React from 'react';
import Link from 'next/link';
import { OAuthGuide } from '@/types/oauth-guide';
import { DifficultyBadge } from './DifficultyBadge';
import { Clock, ArrowRight, ShieldCheck, Zap, Sparkles, ExternalLink } from 'lucide-react';

interface GuideCardProps {
  guide: OAuthGuide;
}

export function GuideCard({ guide }: GuideCardProps) {
  return (
    <div className="group relative rounded-xl border border-slate-800 bg-slate-900/60 p-6 flex flex-col justify-between hover:border-slate-700 hover:bg-slate-900/90 transition-all duration-200 hover:shadow-xl hover:shadow-brand-500/5">
      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-lg text-slate-100 group-hover:text-brand-300 transition-colors">
                {guide.appName}
              </h3>
              {guide.isLiveGenerated && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30">
                  <Sparkles className="w-2.5 h-2.5" />
                  Live Investigated
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{guide.category}</p>
          </div>
          <DifficultyBadge difficulty={guide.scorecard.difficulty} />
        </div>

        {/* Archetype pill */}
        <div className="inline-block px-2.5 py-1 rounded bg-slate-800/80 border border-slate-700/60 text-xs font-mono text-slate-300 mb-4">
          {guide.archetypeLabel}
        </div>

        {/* Time Comparison: Day 1 vs Day 2 */}
        <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 mb-4">
          <div>
            <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-400">
              <Zap className="w-3 h-3" />
              <span>Day-1 Sandbox</span>
            </div>
            <p className="font-semibold text-sm text-slate-200 mt-0.5">
              {guide.scorecard.sandboxSetupTime}
            </p>
          </div>
          <div className="border-l border-slate-800 pl-3">
            <div className="flex items-center gap-1 text-[11px] font-medium text-amber-400">
              <Clock className="w-3 h-3" />
              <span>Day-2 Production</span>
            </div>
            <p className="font-semibold text-sm text-slate-200 mt-0.5">
              {guide.scorecard.productionApprovalWait}
            </p>
          </div>
        </div>

        {/* Executive summary snippet */}
        <p className="text-xs text-slate-400 line-clamp-3 mb-4 leading-relaxed">
          {guide.executiveSummary}
        </p>

        {/* Mini capabilities */}
        <div className="flex flex-wrap gap-1.5 mb-5 text-[11px] text-slate-400 font-mono">
          <span className="px-2 py-0.5 rounded bg-slate-800/50 border border-slate-700/40">
            {guide.scorecard.selfServeDevAccount ? 'Self-Serve Portal' : 'Gated Portal'}
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800/50 border border-slate-700/40">
            {guide.scorecard.pkceRequired ? 'PKCE Enforced' : 'Standard Auth Code'}
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800/50 border border-slate-700/40">
            {guide.steps.length} Steps Playbook
          </span>
        </div>
      </div>

      {/* Footer action */}
      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
        <a
          href={guide.appWebsite}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1 transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          <span>{guide.appWebsite.replace(/^https?:\/\//, '')}</span>
          <ExternalLink className="w-3 h-3" />
        </a>

        <Link
          href={`/guides/${guide.slug}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600/90 hover:bg-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-600/20 group-hover:translate-x-0.5 transition-all"
        >
          <span>View Playbook</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

