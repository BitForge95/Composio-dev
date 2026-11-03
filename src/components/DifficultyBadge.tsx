'use client';

import React from 'react';
import { DifficultyLevel } from '@/types/oauth-guide';
import { Zap, Clock, ShieldAlert } from 'lucide-react';

interface DifficultyBadgeProps {
  difficulty: DifficultyLevel;
  className?: string;
  showIcon?: boolean;
}

export function DifficultyBadge({ difficulty, className = '', showIcon = true }: DifficultyBadgeProps) {
  let colorStyles = '';
  let Icon = Zap;

  switch (difficulty) {
    case 'Easy (Instant)':
      colorStyles = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      Icon = Zap;
      break;
    case 'Moderate (Manual Review)':
      colorStyles = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      Icon = Clock;
      break;
    case 'Hard (Security Audit / Gated)':
      colorStyles = 'bg-rose-500/15 text-rose-300 border-rose-500/30';
      Icon = ShieldAlert;
      break;
    default:
      colorStyles = 'bg-slate-800 text-slate-300 border-slate-700';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${colorStyles} ${className}`}
    >
      {showIcon && <Icon className="w-3.5 h-3.5 shrink-0" />}
      <span>{difficulty}</span>
    </span>
  );
}

