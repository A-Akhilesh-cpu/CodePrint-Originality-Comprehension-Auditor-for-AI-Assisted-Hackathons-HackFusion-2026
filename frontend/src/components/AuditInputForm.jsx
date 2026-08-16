import React, { useState } from 'react';
import { GitBranch, Calendar, Play, Sparkles, Key, CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';

export default function AuditInputForm({ onAudit, isLoading, currentPresetId, onSelectPreset }) {
  const [repoUrl, setRepoUrl] = useState('');
  const [startTime, setStartTime] = useState('2026-08-28T11:00');
  const [endTime, setEndTime] = useState('2026-08-29T11:00');
  const [githubToken, setGithubToken] = useState('');
  const [showTokenInput, setShowTokenInput] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;

    onAudit({
      repoUrl: repoUrl.trim(),
      eventWindow: {
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString()
      },
      githubToken: githubToken.trim() || undefined
    });
  };

  const handlePresetClick = (presetKey) => {
    onSelectPreset(presetKey);
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
      {/* Decorative gradient glow */}
      <div className="absolute -top-24 -right-24 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-800/80">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-cyan-400" />
            <span>Repository Forensics Scanner</span>
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Audit GitHub commit history, verify in-window development, and generate repo-grounded comprehension checks.
          </p>
        </div>

        {/* Quick-Select Demo Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1">Demo Scenarios:</span>
          
          <button
            type="button"
            onClick={() => handlePresetClick('scenario-clean')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition border ${
              currentPresetId === 'scenario-clean'
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50 shadow-sm shadow-emerald-500/20'
                : 'bg-slate-900/60 text-slate-300 border-slate-800 hover:border-emerald-700/50'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Scenario A: Genuine Build</span>
          </button>

          <button
            type="button"
            onClick={() => handlePresetClick('scenario-prebuilt-dump')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition border ${
              currentPresetId === 'scenario-prebuilt-dump'
                ? 'bg-rose-950/80 text-rose-300 border-rose-500/50 shadow-sm shadow-rose-500/20'
                : 'bg-slate-900/60 text-slate-300 border-slate-800 hover:border-rose-700/50'
            }`}
          >
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
            <span>Scenario B: Pre-built Dump</span>
          </button>

          <button
            type="button"
            onClick={() => handlePresetClick('scenario-outofwindow')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition border ${
              currentPresetId === 'scenario-outofwindow'
                ? 'bg-amber-950/80 text-amber-300 border-amber-500/50 shadow-sm shadow-amber-500/20'
                : 'bg-slate-900/60 text-slate-300 border-slate-800 hover:border-amber-700/50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Scenario C: Out-of-Window</span>
          </button>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* GitHub Repo Input */}
          <div className="md:col-span-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Public GitHub Repository URL
            </label>
            <div className="relative">
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="e.g., https://github.com/facebook/react or owner/repo"
                className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition font-mono"
              />
            </div>
          </div>

          {/* Event Start Time */}
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Hackathon Start Time
            </label>
            <div className="relative">
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition"
              />
            </div>
          </div>

          {/* Event End Time */}
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Hackathon End Time
            </label>
            <div className="relative">
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition"
              />
            </div>
          </div>
        </div>

        {/* Optional GitHub Token Toggle */}
        <div className="pt-1 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowTokenInput(!showTokenInput)}
            className="text-xs text-slate-400 hover:text-cyan-400 flex items-center gap-1.5 transition"
          >
            <Key className="w-3.5 h-3.5" />
            <span>{showTokenInput ? 'Hide GitHub Token' : 'Add GitHub PAT (Optional, for higher rate limits)'}</span>
          </button>

          <button
            type="submit"
            disabled={isLoading || !repoUrl.trim()}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition shadow-lg ${
              isLoading || !repoUrl.trim()
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 hover:opacity-95 shadow-cyan-500/25 active:scale-[0.98]'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Auditing Commits...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Run Live Audit</span>
              </>
            )}
          </button>
        </div>

        {showTokenInput && (
          <div className="p-3 bg-slate-900/50 border border-slate-800 rounded-xl">
            <input
              type="password"
              value={githubToken}
              onChange={(e) => setGithubToken(e.target.value)}
              placeholder="github_pat_xxxx (Personal Access Token)"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Used only in-memory to query the GitHub REST API without rate limits. Never stored or logged.
            </p>
          </div>
        )}
      </form>
    </div>
  );
}
