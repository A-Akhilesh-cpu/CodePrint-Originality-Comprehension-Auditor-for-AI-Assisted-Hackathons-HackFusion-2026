import React from 'react';
import { ShieldCheck, AlertTriangle, XCircle, CheckCircle2, Award, FileText, HelpCircle, ArrowUpRight } from 'lucide-react';

export default function ScoreCard({ auditData, onOpenQuiz, onOpenExport }) {
  if (!auditData) return null;

  const { audit, repo, comprehension } = auditData;
  const compositeScore = audit.compositeScore;
  const verdict = audit.verdict;
  const verdictTheme = audit.verdictTheme;

  // SVG Gauge calculations
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (compositeScore / 100) * circumference;

  // Theme color mapping
  const colorMap = {
    emerald: {
      text: 'text-emerald-400',
      bg: 'bg-emerald-950/40',
      border: 'border-emerald-500/30',
      stroke: '#10b981',
      badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
      glow: 'shadow-emerald-500/20'
    },
    amber: {
      text: 'text-amber-400',
      bg: 'bg-amber-950/40',
      border: 'border-amber-500/30',
      stroke: '#f59e0b',
      badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
      glow: 'shadow-amber-500/20'
    },
    rose: {
      text: 'text-rose-400',
      bg: 'bg-rose-950/40',
      border: 'border-rose-500/30',
      stroke: '#f43f5e',
      badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
      glow: 'shadow-rose-500/20'
    }
  };

  const theme = colorMap[verdictTheme] || colorMap.emerald;

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Audited Repository:</span>
            <span className="font-mono text-xs text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
              {repo.name}
            </span>
          </div>
          <h3 className="text-lg font-bold text-white mt-1">
            Team: <span className="text-cyan-300">{repo.teamName || 'Syntax Error(s)'}</span>
          </h3>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenQuiz}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-semibold transition"
          >
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span>{comprehension?.isEvaluated ? 'Retake Quiz' : 'Run Comprehension Quiz'}</span>
          </button>

          <button
            onClick={onOpenExport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition"
          >
            <FileText className="w-4 h-4 text-slate-300" />
            <span>Judge Report Card</span>
          </button>
        </div>
      </div>

      {/* Main Score & Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-center">
        {/* Circular Gauge Card */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-5 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
              {/* Background circle */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                className="stroke-slate-800"
                strokeWidth="12"
                fill="transparent"
              />
              {/* Foreground animated progress */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke={theme.stroke}
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
              />
            </svg>

            {/* Centered Score */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className={`text-4xl font-extrabold font-['Outfit'] ${theme.text}`}>
                {compositeScore}
              </span>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Confidence / 100
              </span>
            </div>
          </div>

          {/* Verdict Banner */}
          <div className={`mt-4 px-3.5 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 ${theme.badge}`}>
            {verdict === 'GENUINE_BUILD' && <CheckCircle2 className="w-4 h-4" />}
            {verdict === 'MANUAL_REVIEW_ADVISED' && <AlertTriangle className="w-4 h-4" />}
            {verdict === 'HIGH_RISK_DETECTED' && <XCircle className="w-4 h-4" />}
            <span>{audit.verdictLabel}</span>
          </div>
        </div>

        {/* Sub-Score Breakdown */}
        <div className="lg:col-span-7 space-y-4">
          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <span className="text-slate-300">Timeline Forensics (40% weight)</span>
              <span className="font-mono text-cyan-400 font-semibold">{audit.scores.timeline}/100</span>
            </div>
            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-full transition-all duration-700"
                style={{ width: `${audit.scores.timeline}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              {audit.metrics.insideWindowAdditionPct}% of code written strictly within 24h event boundaries ({audit.metrics.preWindowCommits} pre-event commits).
            </p>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <span className="text-slate-300">Diff Structure & Velocity (30% weight)</span>
              <span className="font-mono text-emerald-400 font-semibold">{audit.scores.diffDistribution}/100</span>
            </div>
            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all duration-700"
                style={{ width: `${audit.scores.diffDistribution}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Evaluates commit distribution across {audit.metrics.totalCommits} commits to detect sudden bulk-code drops.
            </p>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <span className="text-slate-300">Repo Comprehension Layer (30% weight)</span>
              <span className="font-mono text-purple-400 font-semibold">{audit.scores.comprehension}/100</span>
            </div>
            <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-purple-600 to-purple-400 rounded-full transition-all duration-700"
                style={{ width: `${audit.scores.comprehension}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              {comprehension?.isEvaluated
                ? `Quiz completed: ${comprehension.userScore}% accurate on repo-grounded technical questions.`
                : 'Baseline heuristics active. Click "Run Comprehension Quiz" to test live understanding!'}
            </p>
          </div>
        </div>
      </div>

      {/* Advisory Legal Disclaimer */}
      <div className="mt-5 p-3 rounded-xl bg-slate-900/40 border border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
        <span>
          ⚖️ <strong className="text-slate-300">Advisory Decision Support:</strong> Codeprint never auto-disqualifies. Output is an evidence-backed confidence score for judges to make the final determination.
        </span>
        <span className="text-[10px] font-mono text-cyan-400 ml-2 whitespace-nowrap">Rulebook Compliant</span>
      </div>
    </div>
  );
}
