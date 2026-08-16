import React from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2, Info, ChevronDown, FileCode2 } from 'lucide-react';

export default function AnomalyEvidenceList({ anomalies = [] }) {
  if (!anomalies || anomalies.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 text-center text-slate-400">
        No anomalies detected.
      </div>
    );
  }

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'CRITICAL':
        return {
          icon: <AlertOctagon className="w-4 h-4 text-rose-400" />,
          bg: 'bg-rose-950/60 text-rose-300 border-rose-800/60',
          impactBg: 'text-rose-400'
        };
      case 'WARNING':
        return {
          icon: <AlertTriangle className="w-4 h-4 text-amber-400" />,
          bg: 'bg-amber-950/60 text-amber-300 border-amber-800/60',
          impactBg: 'text-amber-400'
        };
      case 'POSITIVE':
        return {
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
          bg: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60',
          impactBg: 'text-emerald-400'
        };
      default:
        return {
          icon: <Info className="w-4 h-4 text-cyan-400" />,
          bg: 'bg-slate-900 text-slate-300 border-slate-700',
          impactBg: 'text-slate-400'
        };
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
      <div className="pb-3 border-b border-slate-800/80">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <AlertOctagon className="w-5 h-5 text-cyan-400" />
          <span>Forensic Evidence & Anomaly Trail</span>
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Individual rule violations and positive indicators evaluated by the Codeprint rules engine.
        </p>
      </div>

      <div className="space-y-3">
        {anomalies.map((item, idx) => {
          const badge = getSeverityBadge(item.severity);

          return (
            <div
              key={item.id || idx}
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{badge.icon}</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-white">{item.title}</h4>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase font-medium ${badge.bg}`}>
                        {item.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Impact Badge */}
                {item.impact && (
                  <div className={`font-mono text-xs font-bold px-2 py-1 rounded bg-slate-950 border border-slate-800 whitespace-nowrap ${badge.impactBg}`}>
                    {item.impact > 0 ? `+${item.impact}` : item.impact} pts
                  </div>
                )}
              </div>

              {/* Expandable Evidence list if available */}
              {item.evidence && item.evidence.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-slate-800/60">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                    <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Flagged Commit Evidence:</span>
                  </div>
                  <div className="space-y-1">
                    {item.evidence.map((ev, i) => (
                      <div key={i} className="flex items-center justify-between text-xs font-mono bg-slate-950/80 px-3 py-1.5 rounded border border-slate-800">
                        <span className="text-cyan-400 font-semibold">{ev.sha}</span>
                        <span className="text-slate-300 font-sans truncate max-w-sm mx-2">{ev.message}</span>
                        <span className="text-slate-400">{new Date(ev.date).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
