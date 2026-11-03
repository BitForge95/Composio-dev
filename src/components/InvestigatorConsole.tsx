'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  OAuthGuide,
  InvestigationTelemetry,
  InvestigateApiResponse
} from '@/types/oauth-guide';
import { saveCustomGuide } from '@/lib/guide-utils';
import {
  Sparkles,
  Search,
  Globe,
  Bot,
  Activity,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Terminal,
  ShieldCheck,
  Server
} from 'lucide-react';

interface QuickAppSample {
  name: string;
  url: string;
  useCase: string;
}

const SAMPLE_APPS: QuickAppSample[] = [
  {
    name: 'Airtable',
    url: 'https://airtable.com',
    useCase: 'AI data analyst that reads table records, generates SQL-like summaries, and appends rows'
  },
  {
    name: 'Notion',
    url: 'https://notion.so',
    useCase: 'Knowledge base agent that indexes engineering specs and creates task tracker pages'
  },
  {
    name: 'Calendly',
    url: 'https://calendly.com',
    useCase: 'Executive meeting scheduler that reads availability, creates booking links, and reschedules events'
  },
  {
    name: 'HubSpot',
    url: 'https://hubspot.com',
    useCase: 'Autonomous sales rep that extracts lead contact details and logs meeting transcripts to deals'
  },
  {
    name: 'PagerDuty',
    url: 'https://pagerduty.com',
    useCase: 'On-call SRE assistant that acknowledges incidents and routes escalation alerts to on-call engineers'
  }
];

export function InvestigatorConsole({
  onGuideGenerated
}: {
  onGuideGenerated?: (guide: OAuthGuide) => void;
}) {
  const router = useRouter();

  const [appName, setAppName] = useState('');
  const [appUrl, setAppUrl] = useState('');
  const [useCase, setUseCase] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [telemetry, setTelemetry] = useState<InvestigationTelemetry | null>(null);
  const [generatedGuide, setGeneratedGuide] = useState<OAuthGuide | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Stepper descriptions
  const steps = [
    { title: 'Probing .well-known Endpoints', desc: 'RFC 8414 & OIDC live discovery scan' },
    { title: 'Scraping Developer Docs', desc: 'Jina Reader & Google Search Grounding' },
    { title: 'Auditing Scope Gates & Landmines', desc: 'Sensitivity matrix & review blocker analysis' },
    { title: 'Drafting Reviewer Artifacts', desc: 'Review justification, .env, and cURL test' }
  ];

  // Animate stepper while investigating
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setCurrentStep(0);
      interval = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev < 3) return prev + 1;
          return prev;
        });
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSelectSample = (sample: QuickAppSample) => {
    setAppName(sample.name);
    setAppUrl(sample.url);
    setUseCase(sample.useCase);
    setErrorMsg(null);
  };

  const handleRunInvestigation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName.trim()) {
      setErrorMsg('Please specify an application name to investigate.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setGeneratedGuide(null);
    setTelemetry(null);

    try {
      const res = await fetch('/api/investigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appName: appName.trim(),
          appUrl: appUrl.trim() || undefined,
          intendedUseCase: useCase.trim() || undefined
        })
      });

      const data: InvestigateApiResponse = await res.json();

      if (!res.ok || !data.success || !data.guide) {
        throw new Error(data.error || 'Failed to investigate application OAuth architecture.');
      }

      setGeneratedGuide(data.guide);
      if (data.telemetry) {
        setTelemetry(data.telemetry);
      }

      // Persist custom guide to localStorage
      saveCustomGuide(data.guide);

      if (onGuideGenerated) {
        onGuideGenerated(data.guide);
      }
    } catch (err: unknown) {
      console.error(err);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to contact live probe investigator. Check network connectivity.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="investigator" className="scroll-mt-20">
      <div className="relative overflow-hidden rounded-2xl border border-brand-500/30 bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 p-6 sm:p-8 shadow-2xl shadow-brand-500/10">
        {/* Glow ambient background */}
        <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-brand-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-accent-cyan/10 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30">
                  <Activity className="w-3.5 h-3.5 animate-pulse" />
                  Live Investigation Pipeline
                </span>
                <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                  Gemini Flash + RFC 8414 Probe
                </span>
              </div>
              <h2 className="text-2xl font-bold text-slate-100 tracking-tight">
                Live Agent Investigator
              </h2>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                Submit any unfamiliar SaaS app name or developer URL. Our backend actively probes live
                OAuth endpoints, audits scope gates, drafts submission justifications, and maps the Day-2 production journey.
              </p>
            </div>
          </div>

          {/* Quick Preset Selector */}
          <div className="mb-6">
            <span className="text-xs font-medium text-slate-400 block mb-2">
              ⚡ Try 1-Click Evaluation Presets:
            </span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_APPS.map((sample) => (
                <button
                  key={sample.name}
                  type="button"
                  onClick={() => handleSelectSample(sample)}
                  className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
                    appName === sample.name
                      ? 'bg-brand-600 text-white border-brand-500 shadow-md shadow-brand-600/30'
                      : 'bg-slate-800/70 text-slate-300 border-slate-700 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {sample.name}
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleRunInvestigation} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Target App Name <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Airtable, Calendly, Notion, Zoom"
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-slate-950/80 border border-slate-700/80 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  App Website URL <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="e.g. https://airtable.com or developer.airtable.com"
                    value={appUrl}
                    onChange={(e) => setAppUrl(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-slate-950/80 border border-slate-700/80 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Your AI Agent's Intended Use Case <span className="text-slate-400 font-normal">(Customizes Review Justifications & Scope Minimalization)</span>
              </label>
              <div className="relative">
                <Bot className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
                <textarea
                  rows={2}
                  placeholder="e.g. Autonomous customer service agent that searches CRM contacts, creates support tickets, and drafts email follow-ups"
                  value={useCase}
                  onChange={(e) => setUseCase(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-950/80 border border-slate-700/80 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                />
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-xs text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <div className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Auto-executes live HTTP probes to RFC 8414 & OIDC endpoints</span>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-gradient-to-r from-brand-600 via-brand-500 to-accent-cyan text-white text-sm font-semibold shadow-lg shadow-brand-500/25 hover:opacity-95 disabled:opacity-50 transition-all cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Activity className="w-4 h-4 animate-spin" />
                    <span>Investigating Endpoints...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Launch Live Investigation</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Live Telemetry Stepper Animation */}
          {isLoading && (
            <div className="mt-8 pt-6 border-t border-slate-800">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-brand-400 animate-pulse" />
                Live Agent Telemetry Stepper
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {steps.map((st, idx) => {
                  const isDone = currentStep > idx;
                  const isCurrent = currentStep === idx;
                  return (
                    <div
                      key={st.title}
                      className={`p-3 rounded-lg border transition-all ${
                        isCurrent
                          ? 'bg-brand-950/40 border-brand-500/60 ring-1 ring-brand-500/30'
                          : isDone
                          ? 'bg-emerald-950/20 border-emerald-500/40'
                          : 'bg-slate-900/50 border-slate-800 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : isCurrent ? (
                          <Activity className="w-4 h-4 text-brand-400 animate-spin shrink-0" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-slate-600 flex items-center justify-center text-[10px] text-slate-500">
                            {idx + 1}
                          </div>
                        )}
                        <span className="text-xs font-semibold text-slate-200 line-clamp-1">
                          {st.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 pl-6">{st.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Investigation Success Banner with Live Telemetry */}
          {generatedGuide && !isLoading && (
            <div className="mt-8 pt-6 border-t border-slate-800 animate-fadeIn">
              <div className="p-5 rounded-xl bg-slate-950/90 border border-emerald-500/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <h4 className="text-base font-bold text-slate-100">
                        Investigation Complete for {generatedGuide.appName}!
                      </h4>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Synthesized OAuth 2.0 Playbook, sensitivity matrix, and tailored reviewer justifications.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => router.push(`/guides/${generatedGuide.slug}`)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/20 transition-all shrink-0 cursor-pointer"
                  >
                    <span>Open Generated Playbook</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Telemetry Details */}
                {telemetry && (
                  <div className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs font-mono">
                    <div className="flex items-center justify-between text-slate-400 mb-2 border-b border-slate-800/80 pb-2">
                      <span className="flex items-center gap-1.5 text-slate-300">
                        <Terminal className="w-3.5 h-3.5 text-accent-cyan" />
                        Live Endpoint Probe Telemetry ({telemetry.domain})
                      </span>
                      <span className="text-[11px] text-slate-500">{telemetry.timestamp}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">/.well-known/openid-configuration:</span>
                          <span
                            className={
                              telemetry.probes.openIdConfig.reachable
                                ? 'text-emerald-400'
                                : 'text-slate-400'
                            }
                          >
                            HTTP {telemetry.probes.openIdConfig.status} (
                            {telemetry.probes.openIdConfig.responseTimeMs}ms)
                          </span>
                        </div>
                        {Boolean(telemetry.probes.openIdConfig.discoveredData?.authorization_endpoint) && (
                          <div className="text-slate-500 truncate text-[10px]">
                            auth: {String(telemetry.probes.openIdConfig.discoveredData?.authorization_endpoint)}
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">/.well-known/oauth-authorization-server:</span>
                          <span
                            className={
                              telemetry.probes.oauthAuthServer.reachable
                                ? 'text-emerald-400'
                                : 'text-slate-400'
                            }
                          >
                            HTTP {telemetry.probes.oauthAuthServer.status} (
                            {telemetry.probes.oauthAuthServer.responseTimeMs}ms)
                          </span>
                        </div>
                        <div className="text-slate-500 truncate text-[10px]">
                          Grounding: {telemetry.geminiGroundingUsed ? 'Gemini Google Search Grounded' : 'RFC Discovery Engine'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
