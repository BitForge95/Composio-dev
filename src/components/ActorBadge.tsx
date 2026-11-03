'use client';

import React from 'react';
import { ActorResponsibility } from '@/types/oauth-guide';
import { Bot, User, Cpu } from 'lucide-react';

interface ActorBadgeProps {
  actor: ActorResponsibility;
  className?: string;
}

export function ActorBadge({ actor, className = '' }: ActorBadgeProps) {
  let colorStyles = '';
  let Icon = Bot;

  switch (actor) {
    case 'Agent Prepared':
      colorStyles = 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40 ring-1 ring-cyan-500/20';
      Icon = Bot;
      break;
    case 'Human Required':
      colorStyles = 'bg-violet-950/60 text-violet-300 border-violet-500/40 ring-1 ring-violet-500/20';
      Icon = User;
      break;
    case 'Automated Probe':
      colorStyles = 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40 ring-1 ring-emerald-500/20';
      Icon = Cpu;
      break;
    default:
      colorStyles = 'bg-slate-800 text-slate-300 border-slate-700';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border ${colorStyles} ${className}`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{actor}</span>
    </span>
  );
}

