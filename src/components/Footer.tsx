'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, ShieldCheck, Cpu, Terminal } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 mt-20 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-brand-400" />
              <span className="font-bold text-slate-100 text-base">OAuth Compass</span>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm max-w-md leading-relaxed">
              Eliminating the Day-2 Production Wall for AI Agent Builders. Real HTTP endpoint probing,
              ground-truth epistemic confidence separation, and auto-generated reviewer justification artifacts.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-slate-500 font-mono">
              <Terminal className="w-3.5 h-3.5 text-accent-cyan" />
              <span>Built for Lead AI Product Architect & Staff Integrations Take-Home</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Showcase Archetypes
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/guides/linear" className="hover:text-brand-400 transition-colors">
                  Linear (Frictionless Dev-First)
                </Link>
              </li>
              <li>
                <Link href="/guides/github" className="hover:text-brand-400 transition-colors">
                  GitHub (Dual Architecture & Org Gate)
                </Link>
              </li>
              <li>
                <Link href="/guides/slack" className="hover:text-brand-400 transition-colors">
                  Slack (Manifest & Directory Gate)
                </Link>
              </li>
              <li>
                <Link href="/guides/google-workspace" className="hover:text-brand-400 transition-colors">
                  Google Workspace (CASA Tier 2 Audit)
                </Link>
              </li>
              <li>
                <Link href="/guides/shopify" className="hover:text-brand-400 transition-colors">
                  Shopify (Compliance Webhooks)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Epistemic Standards
            </h4>
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-start gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Zero Hallucination Tolerance on OAuth endpoints</span>
              </div>
              <div className="flex items-start gap-1.5">
                <Cpu className="w-4 h-4 text-accent-cyan shrink-0 mt-0.5" />
                <span>RFC 8414 & OIDC live discovery probing</span>
              </div>
              <div className="flex items-start gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Explicit tagging of auth-gated unknown steps</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-900 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} OAuth Compass. Production-grade integration intelligence.</p>
          <p className="font-mono text-[11px]">Powered by Next.js 14 App Router, TypeScript & Gemini Flash Grounding</p>
        </div>
      </div>
    </footer>
  );
}

