import React from 'react';
import { MatchResult } from '../types';
import { CheckCircle2, Info } from 'lucide-react';

interface MatchScoreBarProps {
  match: MatchResult;
  compact?: boolean;
}

export const MatchScoreBar: React.FC<MatchScoreBarProps> = ({ match, compact = false }) => {
  const barColor =
    match.totalScore >= 80
      ? 'bg-emerald-600'
      : match.totalScore >= 60
      ? 'bg-blue-700'
      : 'bg-amber-600';

  const textColor =
    match.totalScore >= 80
      ? 'text-emerald-700'
      : match.totalScore >= 60
      ? 'text-blue-800'
      : 'text-amber-700';

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`font-mono-tabular text-sm font-bold ${textColor}`}>
            {match.totalScore}%
          </span>
          <span className="text-xs font-semibold text-slate-700">· {match.tier}</span>
        </div>
        {!compact && (
          <span className="text-xs text-slate-500 font-mono-tabular">
            Weighted Formula (50/25/15/10)
          </span>
        )}
      </div>

      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${barColor} rounded-full transition-all duration-300`}
          style={{ width: `${Math.min(100, Math.max(0, match.totalScore))}%` }}
        />
      </div>

      {!compact && (
        <div className="pt-1 space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5">
              <div className="text-slate-500">Skill (50%)</div>
              <div className="font-mono-tabular font-semibold text-slate-900">
                {match.breakdown.skillScore}%
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5">
              <div className="text-slate-500">Location (25%)</div>
              <div className="font-mono-tabular font-semibold text-slate-900">
                {match.breakdown.locationScore}%
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5">
              <div className="text-slate-500">Experience (15%)</div>
              <div className="font-mono-tabular font-semibold text-slate-900">
                {match.breakdown.experienceScore}%
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5">
              <div className="text-slate-500">Availability (10%)</div>
              <div className="font-mono-tabular font-semibold text-slate-900">
                {match.breakdown.availabilityScore}%
              </div>
            </div>
          </div>

          <ul className="space-y-1 text-xs text-slate-600">
            {match.reasons.map((reason, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                {idx === 0 ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                )}
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
