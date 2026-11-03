'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { OAuthGuide, DifficultyLevel } from '@/types/oauth-guide';
import { getAllGuides } from '@/lib/guide-utils';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { GuideCard } from '@/components/GuideCard';
import { InvestigatorConsole } from '@/components/InvestigatorConsole';
import {
  Compass,
  Search,
  Filter,
  ShieldCheck,
  Zap,
  Clock,
  Sparkles,
  Bot,
  Terminal,
  Layers,
  HelpCircle,
  FileText
} from 'lucide-react';

export default function HomePage() {
  const [guides, setGuides] = useState<OAuthGuide[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedArchetype, setSelectedArchetype] = useState<string>('All');

  // Load guides from seed and localStorage
  useEffect(() => {
    setGuides(getAllGuides());
  }, []);

  const handleGuideGenerated = (newGuide: OAuthGuide) => {
    setGuides((prev) => {
      const idx = prev.findIndex((g) => g.slug === newGuide.slug);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = newGuide;
        return copy;
      }
      return [newGuide, ...prev];
    });
  };

  // Unique archetype labels
  const archetypes = useMemo(() => {
    const list = Array.from(new Set(guides.map((g) => g.archetypeLabel)));
    return ['All', ...list];
  }, [guides]);

  // Filtered guides
  const filteredGuides = useMemo(() => {
    return guides.filter((guide) => {
      // Search
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        q === '' ||
        guide.appName.toLowerCase().includes(q) ||
        guide.category.toLowerCase().includes(q) ||
        guide.archetypeLabel.toLowerCase().includes(q) ||
        guide.executiveSummary.toLowerCase().includes(q) ||
        guide.steps.some((s) => s.title.toLowerCase().includes(q));

      // Difficulty
      const matchesDifficulty =
        selectedDifficulty === 'All' || guide.scorecard.difficulty === selectedDifficulty;

      // Archetype
      const matchesArchetype =
        selectedArchetype === 'All' || guide.archetypeLabel === selectedArchetype;

      return matchesSearch && matchesDifficulty && matchesArchetype;
    });
  }, [guides, searchQuery, selectedDifficulty, selectedArchetype]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-brand-500/30">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-16">
        {/* HERO SECTION */}
        <section className="relative pt-6 sm:pt-12 pb-8 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Integrations Intelligence for AI Agent Engineers</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
                Demolish the <span className="bg-gradient-to-r from-brand-400 via-accent-cyan to-accent-emerald bg-clip-text text-transparent">Day-2 Production Wall</span> in OAuth.
              </h1>
              <p className="text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed">
                When AI agent builders connect a 3rd-party SaaS app, creating a sandbox client takes{' '}
                <strong className="text-emerald-400 font-semibold">5 minutes</strong>. But production approval takes{' '}
                <strong className="text-amber-400 font-semibold">hours or weeks</strong> of unexpected security audits,
                scope rejections, and opaque review gates.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                  <ShieldCheck className="w-4 h-4 text-accent-cyan" />
                  Live RFC 8414 Probing
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                  <Bot className="w-4 h-4 text-accent-violet" />
                  Auto-Drafted Review Justifications
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  Zero Hallucination Tolerance
                </span>
              </div>
            </div>

            {/* Quick Contrast Visual Card */}
            <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-slate-900/80 p-5 shadow-2xl">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
                <span>The Integrator's Dilemma</span>
                <Compass className="w-4 h-4 text-brand-400" />
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30">
                  <div className="flex items-center justify-between font-semibold text-emerald-400 mb-1">
                    <span>Day-1 Sandbox Setup</span>
                    <span>~5 Minutes</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Create client ID, paste localhost callback, get test access token. Everything feels fast.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/30">
                  <div className="flex items-center justify-between font-semibold text-rose-400 mb-1">
                    <span>Day-2 Production Gate</span>
                    <span>3 to 8 Weeks</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    CASA Tier 2 audits, YouTube screencast rejections, GDPR mandatory webhooks, and enterprise org admin blocks.
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 text-center font-mono">
                OAuth Compass prepares the production submission upfront.
              </div>
            </div>
          </div>
        </section>

        {/* LIVE AGENT INVESTIGATOR CONSOLE */}
        <InvestigatorConsole onGuideGenerated={handleGuideGenerated} />

        {/* PRE-VERIFIED SHOWCASE LIBRARY */}
        <section id="library" className="scroll-mt-20 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-500" />
                <h2 className="text-2xl font-bold text-slate-100 tracking-tight">
                  Pre-Verified Showcase Library
                </h2>
              </div>
              <p className="text-sm text-slate-400">
                Deeply researched, battle-tested integration playbooks representing distinct SaaS OAuth challenges.
              </p>
            </div>

            <div className="text-xs text-slate-400 font-mono">
              Showing {filteredGuides.length} of {guides.length} playbooks
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by app name, scope, category, or blocker..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-brand-500"
              >
                <option value="All">All Difficulty Levels</option>
                <option value="Easy (Instant)">Easy (Instant)</option>
                <option value="Moderate (Manual Review)">Moderate (Manual Review)</option>
                <option value="Hard (Security Audit / Gated)">Hard (Security Audit / Gated)</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedArchetype}
                onChange={(e) => setSelectedArchetype(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-brand-500"
              >
                {archetypes.map((arch) => (
                  <option key={arch} value={arch}>
                    {arch === 'All' ? 'All Archetypes' : arch}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Guide Cards Grid */}
          {filteredGuides.length === 0 ? (
            <div className="p-12 text-center rounded-xl border border-slate-800 bg-slate-900/40">
              <HelpCircle className="w-8 h-8 text-slate-500 mx-auto mb-3" />
              <p className="text-slate-300 font-medium text-sm">No integration playbooks matched your filter.</p>
              <p className="text-slate-500 text-xs mt-1">Try resetting filters or use the Live Investigator to generate a new playbook.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDifficulty('All');
                  setSelectedArchetype('All');
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGuides.map((guide) => (
                <GuideCard key={guide.slug} guide={guide} />
              ))}
            </div>
          )}
        </section>

        {/* METHODOLOGY & EPISTEMIC FRAMEWORK */}
        <section id="methodology" className="scroll-mt-20 pt-8 border-t border-slate-800/80">
          <div className="mb-8">
            <span className="text-xs font-semibold text-brand-400 uppercase tracking-wider">
              Product Architecture & Epistemic Standards
            </span>
            <h2 className="text-2xl font-bold text-slate-100 mt-1">
              Why OAuth Compass is Built Differently
            </h2>
            <p className="text-sm text-slate-400 max-w-3xl mt-2 leading-relaxed">
              Most developer documentation lists static steps that fail in practice when AI agents request broad
              background access. OAuth Compass replaces optimistic tutorials with an honest, ground-truth framework.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-brand-400">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-200">
                1. Scope Sensitivity Matrix
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Approval wait time is not a property of the SaaS provider—it is a function of requested scopes.
                Requesting basic read scopes takes 0 days; requesting write or offline mailbox scopes triggers CASA Tier 2 audits.
                We model this escalatory impact dynamically.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-accent-cyan/15 border border-accent-cyan/30 flex items-center justify-center text-accent-cyan">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-200">
                2. Epistemic Confidence Badges
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Hallucinated OAuth instructions destroy developer trust. We rigorously label every claim:
                <code className="text-emerald-400 block my-1 font-mono text-[11px]">Verified via Live Probe</code>
                <code className="text-blue-400 block my-1 font-mono text-[11px]">Backed by Official Docs</code>
                <code className="text-slate-400 block font-mono text-[11px]">Unverified / Behind Auth Wall</code>
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-accent-emerald/15 border border-accent-emerald/30 flex items-center justify-center text-accent-emerald">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-200">
                3. Advisor → Preparer Shift
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Instead of giving developers generic advice, the agent drafts the exact text required to pass review:
                reviewer submission justifications, minimal scope explanations, privacy policy clauses, and .env templates.
                Humans only intervene for 2FA and auth gates.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

