import React, { useState } from 'react';
import { X, Download, Copy, Check, Printer, FileText, ShieldCheck } from 'lucide-react';

export default function ReportExportModal({ isOpen, onClose, auditData }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !auditData) return null;

  const { audit, repo, eventWindow } = auditData;

  const generateMarkdownReport = () => {
    return `# CODEPRINT AUDIT REPORT — HACKFUSION 2026
**Repository:** ${repo.name} (${repo.url})
**Team:** ${repo.teamName || 'Syntax Error(s)'}
**Event Window:** ${new Date(eventWindow.startTime).toLocaleString()} — ${new Date(eventWindow.endTime).toLocaleString()}
**Overall Confidence Score:** ${audit.compositeScore}/100 (${audit.verdictLabel})

---

### Score Breakdown
- **Timeline Forensics:** ${audit.scores.timeline}/100 (${audit.metrics.insideWindowAdditionPct}% code inside window, ${audit.metrics.preWindowCommits} pre-event commits)
- **Diff Structure & Velocity:** ${audit.scores.diffDistribution}/100 (${audit.metrics.totalCommits} commits, ${audit.metrics.totalAdditions} lines added)
- **Code Comprehension:** ${audit.scores.comprehension}/100

---

### Flagged Forensic Anomalies
${audit.anomalies.map(a => `- **[${a.severity}] ${a.title}:** ${a.description} (${a.impact > 0 ? '+' : ''}${a.impact} pts)`).join('\n')}

---
*Notice: Codeprint is an advisory tool for hackathon judges. Human evaluation remains final.*
`;
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(generateMarkdownReport());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `codeprint_audit_${repo.name.replace(/[^a-zA-Z0-9]/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0f172a] border border-slate-700 w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-base font-bold text-white">Judge Audit Report Card</h3>
              <p className="text-xs text-slate-400">Exportable evaluation evidence for prize committee records</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Card Preview */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-300">
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 font-mono space-y-4">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-cyan-400 font-bold text-sm">CODEPRINT AUDIT SUMMARY</span>
                <p className="text-[11px] text-slate-400 mt-0.5">Chennai Institute of Technology • HackFusion 2026</p>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-white">{audit.compositeScore}/100</span>
                <p className="text-[10px] text-slate-400 uppercase">{audit.verdictLabel}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div>
                <span className="text-slate-500">Repository:</span> {repo.name}
              </div>
              <div>
                <span className="text-slate-500">Team:</span> {repo.teamName || 'Syntax Error(s)'}
              </div>
              <div>
                <span className="text-slate-500">Timeline Score:</span> {audit.scores.timeline}/100
              </div>
              <div>
                <span className="text-slate-500">Diff Structure:</span> {audit.scores.diffDistribution}/100
              </div>
            </div>

            <div className="border-t border-slate-800 pt-3">
              <span className="text-slate-400 font-semibold uppercase text-[10px]">Evidence Trail:</span>
              <ul className="list-disc list-inside space-y-1 mt-1 text-slate-300">
                {audit.anomalies.map((a, i) => (
                  <li key={i}>
                    <strong>[{a.severity}]</strong> {a.title} ({a.impact > 0 ? '+' : ''}{a.impact} pts)
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Modal Footer / Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <button
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Markdown!' : 'Copy Markdown'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Sheet</span>
            </button>

            <button
              onClick={handleDownloadJson}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs shadow-md transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download JSON</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
