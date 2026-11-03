'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { OAuthGuide, ScopeTier, SetupStep, ActorResponsibility } from '@/types/oauth-guide';
import { findGuideBySlug, generateShareableUrl, exportGuideToMarkdown } from '@/lib/guide-utils';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ConfidenceBadge } from '@/components/ConfidenceBadge';
import { DifficultyBadge } from '@/components/DifficultyBadge';
import { ActorBadge } from '@/components/ActorBadge';
import { ArtifactsPanel } from '@/components/ArtifactsPanel';
import {
  ArrowLeft,
  Share2,
  Download,
  Check,
  ExternalLink,
  Zap,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Lock,
  Layers,
  FileText,
  ChevronRight,
  Sparkles,
  BookOpen,
  Info,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';

export default function GuideDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const slug = params?.slug as string;
  const encodedData = searchParams.get('data');

  const [guide, setGuide] = useState<OAuthGuide | null>(null);
  const [selectedScopeTierIndex, setSelectedScopeTierIndex] = useState<number>(1); // Default to Tier 2 (Standard Agent)
  const [stepFilter, setStepFilter] = useState<'All' | ActorResponsibility>('All');
  const [copiedLink, setCopiedLink] = useState(false);
  const [exportedMarkdown, setExportedMarkdown] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const found = findGuideBySlug(slug, encodedData);
    if (found) {
      setGuide(found);
    }
  }, [slug, encodedData]);

  const handleCopyShareLink = () => {
    if (!guide) return;
    const url = generateShareableUrl(guide);
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleExportMarkdown = () => {
    if (!guide) return;
    const md = exportGuideToMarkdown(guide);

    // Create a blob and download
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${guide.slug}-oauth-playbook.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setExportedMarkdown(true);
    setTimeout(() => setExportedMarkdown(false), 2000);
  };

  const filteredSteps = useMemo(() => {
    if (!guide) return [];
    if (stepFilter === 'All') return guide.steps;
    return guide.steps.filter((s) => s.actor === stepFilter);
  }, [guide, stepFilter]);

  if (!guide) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
        <Navbar />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-24 text-center">
          <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/60 max-w-md mx-auto">
            <HelpCircle className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Playbook Not Found</h2>
            <p className="text-xs text-slate-400 mb-6">
              We couldn't locate an integration guide for slug "{slug}". It may have expired or was generated in another browser session.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-xs font-semibold text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Directory</span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const selectedTier: ScopeTier =
    guide.scopeSensitivityMatrix[selectedScopeTierIndex] || guide.scopeSensitivityMatrix[0];

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-brand-500/30">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 space-y-10">
        {/* TOP BAR / BREADCRUMB & EXPORTS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
            <Link href="/" className="hover:text-slate-200 flex items-center gap-1 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Compass Library</span>
            </Link>
            <ChevronRight className="w-3 h-3 text-slate-600" />
            <span className="text-slate-200 font-medium">{guide.appName}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-200 font-medium transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Link Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Share Playbook</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-200 font-medium transition-colors cursor-pointer"
            >
              {exportedMarkdown ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Downloaded .md!</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-slate-400" />
                  <span>Export Markdown (.md)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* GUIDE HERO BANNER */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {guide.appName}
            </h1>
            <DifficultyBadge difficulty={guide.scorecard.difficulty} />
            <div className="px-2.5 py-1 rounded bg-slate-800/80 border border-slate-700/60 text-xs font-mono text-slate-300">
              {guide.archetypeLabel}
            </div>
            {guide.isLiveGenerated && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30">
                <Sparkles className="w-3 h-3" />
                Live Generated Guide
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span>Category: <strong className="text-slate-200">{guide.category}</strong></span>
            <span>•</span>
            <a
              href={guide.appWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-400 hover:text-brand-300 inline-flex items-center gap-1 transition-colors"
            >
              <span>{guide.appWebsite}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span>•</span>
            <span>Audited: {new Date(guide.generatedAt).toLocaleDateString()}</span>
          </div>

          <p className="text-sm sm:text-base text-slate-300 max-w-4xl leading-relaxed">
            {guide.executiveSummary}
          </p>
        </div>

        {/* AT-A-GLANCE SCORECARD BANNER */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="w-4 h-4 text-brand-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              At-a-Glance Integration Scorecard
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Metric 1 */}
            <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 mb-1">
                <Zap className="w-3.5 h-3.5" />
                <span>Day-1 Sandbox Setup</span>
              </div>
              <div className="text-lg font-bold text-slate-100">
                {guide.scorecard.sandboxSetupTime}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {guide.scorecard.selfServeDevAccount ? 'Self-serve developer console' : 'Requires sales contact'}
              </p>
            </div>

            {/* Metric 2 */}
            <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-medium text-amber-400 mb-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Production Approval Wait</span>
              </div>
              <div className="text-lg font-bold text-slate-100">
                {guide.scorecard.productionApprovalWait}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                App Store or security audit turnaround
              </p>
            </div>

            {/* Metric 3 */}
            <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-medium text-accent-cyan mb-1">
                <Lock className="w-3.5 h-3.5" />
                <span>PKCE Requirement</span>
              </div>
              <div className="text-lg font-bold text-slate-100">
                {guide.scorecard.pkceRequired ? 'Mandatory (RFC 7636)' : 'Optional / Standard'}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Code challenge S256 hashing
              </p>
            </div>

            {/* Metric 4 */}
            <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-medium text-accent-violet mb-1">
                <Info className="w-3.5 h-3.5" />
                <span>Token Refresh Behavior</span>
              </div>
              <div className="text-xs font-semibold text-slate-200 line-clamp-2 mt-0.5">
                {guide.scorecard.refreshTokenBehavior}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Background agent persistence rule
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
            <strong className="text-slate-300">Account Prerequisites:</strong> {guide.scorecard.accountRequirementNote}
          </div>
        </section>

        {/* INTERACTIVE SCOPE SENSITIVITY MATRIX */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand-400" />
                <h2 className="text-base font-bold text-slate-100">
                  Interactive Scope Sensitivity Matrix
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Select a permission tier to observe how requesting broader scopes dynamically escalates approval wait times and audit gates.
              </p>
            </div>
            <span className="text-xs text-slate-500 font-mono">
              Dynamic Gate Escalation
            </span>
          </div>

          {/* Tier Selection Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {guide.scopeSensitivityMatrix.map((tier, idx) => {
              const isSelected = idx === selectedScopeTierIndex;
              return (
                <button
                  key={tier.tierName}
                  type="button"
                  onClick={() => setSelectedScopeTierIndex(idx)}
                  className={`p-4 rounded-lg text-left border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-brand-950/60 border-brand-500 ring-1 ring-brand-500/50 shadow-lg shadow-brand-500/10'
                      : 'bg-slate-950/50 border-slate-800 hover:bg-slate-950/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-200">{tier.tierName}</span>
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                        idx === 0
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : idx === 1
                          ? 'bg-brand-500/15 text-brand-400'
                          : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      {tier.estimatedWaitTime}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 line-clamp-2">
                    {tier.approvalImpact}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Tier Breakdown Card */}
          <div className="p-5 rounded-lg bg-slate-950 border border-slate-800 mt-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
              <div>
                <span className="text-xs text-slate-400 font-mono">Selected Scope Tier:</span>
                <h3 className="text-base font-bold text-brand-300">{selectedTier.tierName}</h3>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400 font-medium">Estimated Review Gate:</span>
                <span className="font-bold text-amber-400 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 font-mono">
                  {selectedTier.estimatedWaitTime}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <h4 className="font-semibold text-slate-300 mb-2">Example Scopes Requested:</h4>
                <div className="flex flex-wrap gap-1.5 font-mono">
                  {selectedTier.exampleScopes.map((scope) => (
                    <span
                      key={scope}
                      className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700/80 text-accent-cyan text-xs"
                    >
                      {scope}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-300 mb-2">Review Impact & Scrutiny:</h4>
                <p className="text-slate-400 leading-relaxed">{selectedTier.approvalImpact}</p>
              </div>
            </div>

            {selectedTier.extraRequirements && selectedTier.extraRequirements.length > 0 && (
              <div className="pt-3 border-t border-slate-800/80 text-xs">
                <h4 className="font-semibold text-slate-300 mb-2">Mandatory Review Requirements:</h4>
                <ul className="space-y-1.5 text-slate-400">
                  {selectedTier.extraRequirements.map((req, rIdx) => (
                    <li key={rIdx} className="flex items-start gap-2">
                      <span className="text-accent-cyan shrink-0 mt-0.5">•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* READY-TO-USE AGENT ARTIFACTS PANEL */}
        <ArtifactsPanel artifacts={guide.agentArtifacts} appName={guide.appName} />

        {/* AGENT VS. HUMAN EXECUTION PLAYBOOK */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-400" />
                <h2 className="text-lg font-bold text-slate-100">
                  Step-by-Step Execution Playbook
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Clearly divides what the Agent prepares upfront vs where the Human engineer must click and authorize.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setStepFilter('All')}
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                  stepFilter === 'All'
                    ? 'bg-slate-800 text-white font-medium'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All Steps ({guide.steps.length})
              </button>
              <button
                type="button"
                onClick={() => setStepFilter('Agent Prepared')}
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                  stepFilter === 'Agent Prepared'
                    ? 'bg-cyan-950/80 text-cyan-300 font-medium border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Agent Prepared
              </button>
              <button
                type="button"
                onClick={() => setStepFilter('Human Required')}
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                  stepFilter === 'Human Required'
                    ? 'bg-violet-950/80 text-violet-300 font-medium border border-violet-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Human Required
              </button>
            </div>
          </div>

          {/* Steps Timeline List */}
          <div className="space-y-4">
            {filteredSteps.map((step) => (
              <div
                key={step.stepNumber}
                className="p-5 rounded-xl bg-slate-950/70 border border-slate-800/90 hover:border-slate-700 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-mono font-bold text-slate-200">
                      {step.stepNumber}
                    </span>
                    <div>
                      <h3 className="font-bold text-sm text-slate-100">{step.title}</h3>
                      <span className="text-[11px] text-slate-500 font-mono">{step.phase}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <ActorBadge actor={step.actor} />
                    <ConfidenceBadge confidence={step.confidence} />
                    <span className="text-xs text-slate-500 font-mono">
                      ~{step.estimatedMinutes}m
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pl-10">
                  {step.instructions}
                </p>

                {step.watchOutFor && (
                  <div className="ml-10 p-3 rounded-lg bg-amber-950/30 border border-amber-500/30 flex items-start gap-2 text-xs text-amber-300/90">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-semibold text-amber-300">Watch Out:</strong>{' '}
                      {step.watchOutFor}
                    </div>
                  </div>
                )}

                {step.portalDeepLink && (
                  <div className="pl-10 pt-1">
                    <a
                      href={step.portalDeepLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 transition-colors font-medium"
                    >
                      <span>Open Developer Console Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* BLOCKERS & REJECTION LANDMINES */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <h2 className="text-base font-bold text-slate-100">
              Blockers & Common Rejection Landmines
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Specific gotchas discovered during live testing and developer community reports that cause unexpected rejection or agent disconnects.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {guide.blockersAndLandmines.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        item.severity === 'Critical Blocker'
                          ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                          : item.severity === 'Common Rejection Reason'
                          ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                          : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                      }`}
                    >
                      {item.severity}
                    </span>
                    <ConfidenceBadge confidence={item.confidence} showIcon={false} className="text-[10px]" />
                  </div>

                  <h3 className="font-bold text-xs text-slate-200">{item.title}</h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    <strong className="text-slate-300">Mitigation:</strong> {item.mitigation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* GROUND-TRUTH VERIFICATION & EPISTEMIC AUDIT */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                <h2 className="text-base font-bold text-slate-100">
                  Ground-Truth Verification & Epistemic Audit
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Exact log of what we attempted, what documentation verified, and where discrepancies were corrected.
              </p>
            </div>
            <span className="text-xs text-slate-500 font-mono">
              Tested: {guide.verificationAudit.testedDate}
            </span>
          </div>

          <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-xs">
            <h4 className="font-semibold text-slate-200 mb-1">What We Attempted in Console Testing:</h4>
            <p className="text-slate-400 leading-relaxed">
              {guide.verificationAudit.whatWeAttempted}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* What Docs Got Right */}
            <div className="p-4 rounded-lg bg-slate-950/70 border border-emerald-500/30 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>What Official Docs Got Right</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {guide.verificationAudit.whatDocsGotRight.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                    <span className="text-emerald-400 shrink-0 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* What We Corrected or Discovered */}
            <div className="p-4 rounded-lg bg-slate-950/70 border border-brand-500/30 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-brand-400">
                <Zap className="w-4 h-4" />
                <span>What We Discovered / Corrected</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {guide.verificationAudit.whatWeCorrectedOrLearned.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                    <span className="text-brand-400 shrink-0 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* What Remains Uncertain */}
            <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-700/60 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                <HelpCircle className="w-4 h-4 text-slate-400" />
                <span>What Remains Uncertain (Auth Wall)</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-400">
                {guide.verificationAudit.whatRemainsUncertain.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                    <span className="text-slate-500 shrink-0 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Evidence Citations */}
          {guide.evidenceLog && guide.evidenceLog.length > 0 && (
            <div className="pt-4 border-t border-slate-800/80">
              <h4 className="text-xs font-semibold text-slate-300 mb-3">
                Evidence Citations & Source Verification Log:
              </h4>
              <div className="space-y-2">
                {guide.evidenceLog.map((claim, cIdx) => (
                  <div
                    key={cIdx}
                    className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-200">{claim.claim}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{claim.verificationNote}</p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <ConfidenceBadge confidence={claim.confidence} />
                      {claim.sourceUrl && (
                        <a
                          href={claim.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-400 hover:text-brand-300 text-xs flex items-center gap-1 font-mono"
                        >
                          <span>Source</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

