'use client';

import React from 'react';
import { EvidenceConfidence } from '@/types/oauth-guide';
import { CheckCircle2, BookOpen, Users, Lock } from 'lucide-react';

interface ConfidenceBadgeProps {
  confidence: EvidenceConfidence;
  className?: string;
  showIcon?: boolean;
}

export function ConfidenceBadge({ confidence, className = '', showIcon = true }: ConfidenceBadgeProps) {
  let colorStyles = '';
  let Icon = CheckCircle2;

  switch (confidence) {
    case 'Verified via Live Probe':
      colorStyles = 'bg-emerald-950/70 text-emerald-400 border-emerald-500/40 ring-1 ring-emerald-500/20';
      Icon = CheckCircle2;
      break;
    case 'Backed by Official Docs':
      colorStyles = 'bg-blue-950/70 text-blue-400 border-blue-500/40 ring-1 ring-blue-500/20';
      Icon = BookOpen;
      break;
    case 'Reported by Dev Community':
      colorStyles = 'bg-amber-950/70 text-amber-400 border-amber-500/40 ring-1 ring-amber-500/20';
      Icon = Users;
      break;
    case 'Unverified / Behind Auth Wall':
      colorStyles = 'bg-slate-900/80 text-slate-400 border-slate-700/50 ring-1 ring-slate-700/30';
      Icon = Lock;
      break;
    default:
      colorStyles = 'bg-slate-800 text-slate-300 border-slate-700';
      Icon = BookOpen;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors ${colorStyles} ${className}`}
      title={`Epistemic Confidence: ${confidence}`}
    >
      {showIcon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      <span>{confidence}</span>
    </span>
  );
}

