import { AlertTriangle, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { ThreatLevel, ThreatType } from '../types/copilot';

interface ThreatIndicatorProps {
  level: ThreatLevel;
  threatType?: ThreatType;
  compact?: boolean;
}

export function ThreatIndicator({
  level,
  threatType,
  compact = false,
}: ThreatIndicatorProps) {
  const config =
    level === 'Danger'
      ? {
          icon: ShieldAlert,
          textClass: 'text-red-700',
          label: 'Danger',
        }
      : level === 'Caution'
        ? {
            icon: AlertTriangle,
            textClass: 'text-amber-700',
            label: 'Caution',
          }
        : {
            icon: ShieldCheck,
            textClass: 'text-emerald-700',
            label: 'Safe',
          };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap shrink-0 ${
        compact ? 'text-xs' : 'text-sm'
      } ${config.textClass}`}
    >
      <Icon className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden="true" />
      <span>{config.label}</span>
      {threatType && threatType !== 'None' && (
        <>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-700">{threatType}</span>
        </>
      )}
    </span>
  );
}
