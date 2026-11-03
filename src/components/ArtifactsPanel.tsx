'use client';

import React, { useState } from 'react';
import { AgentGeneratedArtifacts } from '@/types/oauth-guide';
import { Copy, Check, FileCode, Shield, Key, Terminal, FileText } from 'lucide-react';

interface ArtifactsPanelProps {
  artifacts: AgentGeneratedArtifacts;
  appName: string;
}

export function ArtifactsPanel({ artifacts, appName }: ArtifactsPanelProps) {
  const [activeTab, setActiveTab] = useState<'justification' | 'privacy' | 'env' | 'endpoints' | 'curl'>('justification');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey(null);
    }, 2000);
  };

  const tabs = [
    {
      id: 'justification',
      label: 'Reviewer Submission Justification',
      icon: FileText,
      description: 'Prose drafted for third-party App Store / OAuth review forms to explain scope necessity and prevent reviewer rejection.',
      content: artifacts.appReviewJustificationDraft,
      language: 'markdown'
    },
    {
      id: 'privacy',
      label: 'Privacy Policy Clause',
      icon: Shield,
      description: 'Compliance language for your privacy policy declaring limited use, no model training on user data, and encryption at rest.',
      content: artifacts.privacyPolicyClauseDraft,
      language: 'markdown'
    },
    {
      id: 'env',
      label: '.env.example Template',
      icon: Key,
      description: 'Ready-to-paste environment variable definitions for your AI agent repository.',
      content: artifacts.envTemplate,
      language: 'bash'
    },
    {
      id: 'endpoints',
      label: 'OAuth Endpoints JSON',
      icon: FileCode,
      description: 'Machine-readable endpoints configuration for standard OAuth client libraries or LangChain/LlamaIndex tools.',
      content: artifacts.oauthEndpointsConfig,
      language: 'json'
    },
    {
      id: 'curl',
      label: 'cURL Token Exchange Test',
      icon: Terminal,
      description: 'Terminal command to execute manual token exchange testing with live credentials.',
      content: artifacts.curlTokenExchangeTest,
      language: 'bash'
    }
  ] as const;

  const currentArtifact = tabs.find((t) => t.id === activeTab) || tabs[0];

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden shadow-xl">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent-cyan animate-pulse" />
            <h3 className="font-bold text-base text-slate-100">
              Ready-to-Use Agent Artifacts ({appName})
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Pre-generated reviewer forms, compliance clauses, and client configs. 100% prepared by the agent.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleCopy(currentArtifact.id, currentArtifact.content)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all shrink-0 cursor-pointer"
        >
          {copiedKey === currentArtifact.id ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied to Clipboard</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy Current Artifact</span>
            </>
          )}
        </button>
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-slate-800 overflow-x-auto bg-slate-950/40 no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-brand-500 text-brand-300 bg-slate-900/60'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-brand-400' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content area */}
      <div className="p-4 sm:p-6">
        <div className="mb-3">
          <p className="text-xs text-slate-400">{currentArtifact.description}</p>
        </div>

        <div className="relative rounded-lg bg-slate-950 border border-slate-800/90 overflow-hidden">
          <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/80 border-b border-slate-800/70 text-[11px] text-slate-400 font-mono">
            <span>{currentArtifact.language.toUpperCase()}</span>
            <button
              onClick={() => handleCopy(currentArtifact.id, currentArtifact.content)}
              className="text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              {copiedKey === currentArtifact.id ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Copied
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Copy className="w-3 h-3" /> Copy
                </span>
              )}
            </button>
          </div>

          <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed max-h-96">
            <code>{currentArtifact.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}

