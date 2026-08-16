import React, { useState } from 'react';
import Navbar from './components/Navbar';
import AuditInputForm from './components/AuditInputForm';
import ScoreCard from './components/ScoreCard';
import TimelineVisualizer from './components/TimelineVisualizer';
import AnomalyEvidenceList from './components/AnomalyEvidenceList';
import ComprehensionQuizModal from './components/ComprehensionQuizModal';
import ReportExportModal from './components/ReportExportModal';
import { ShieldCheck, Cpu, GitCommit, FileCheck, Layers, ArrowRight, Sparkles, CheckCircle2, Clock, FileCode2 } from 'lucide-react';

export default function App() {
  const [currentPresetId, setCurrentPresetId] = useState(null);
  const [auditData, setAuditData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Modals state
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // Quiz evaluation state
  const [isEvaluatingQuiz, setIsEvaluatingQuiz] = useState(false);
  const [quizEvaluationResult, setQuizEvaluationResult] = useState(null);

  // Perform audit request (via backend API with fallback)
  const executeAudit = async (payload) => {
    setIsLoading(true);
    setError(null);
    setQuizEvaluationResult(null);

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to complete repository audit.');
      }

      setAuditData(data);
    } catch (err) {
      console.warn('Backend audit call failed:', err.message);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = (presetId) => {
    setCurrentPresetId(presetId);
    executeAudit({ presetId });
  };

  const handleLiveAudit = (formValues) => {
    setCurrentPresetId(null);
    executeAudit(formValues);
  };

  const handleQuizSubmit = async (answers) => {
    setIsEvaluatingQuiz(true);
    try {
      const response = await fetch('/api/comprehension/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers,
          questions: auditData.comprehension.questions,
          auditScores: auditData.audit.scores
        })
      });

      const data = await response.json();
      if (data.success) {
        setQuizEvaluationResult(data.evaluation);
        
        // Update dashboard score state
        setAuditData(prev => ({
          ...prev,
          audit: {
            ...prev.audit,
            compositeScore: data.updatedScores.composite,
            verdict: data.updatedScores.verdict,
            verdictLabel: data.updatedScores.verdictLabel,
            verdictTheme: data.updatedScores.verdictTheme,
            scores: {
              ...prev.audit.scores,
              comprehension: data.updatedScores.comprehension
            }
          },
          comprehension: {
            ...prev.comprehension,
            isEvaluated: true,
            userScore: data.evaluation.comprehensionScore
          }
        }));

        return data;
      }
    } catch (e) {
      console.error('Quiz evaluation error:', e);
    } finally {
      setIsEvaluatingQuiz(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090d16] text-slate-100 selection:bg-cyan-500 selection:text-black">
      {/* Top Navbar */}
      <Navbar
        activePreset={currentPresetId}
        onSelectPreset={handleSelectPreset}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Hero Section */}
        <section className="text-center max-w-3xl mx-auto space-y-3 pt-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-800/60 text-xs font-semibold text-cyan-300">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI-Assisted Hackathon Integrity & Originality Engine</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            Verify In-Window Development & <br />
            <span className="cyber-gradient-text">Real Code Comprehension</span>
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Replacing unscalable manual git-log skims with forensic commit-timeline forensics and code-grounded interactive comprehension checks.
          </p>
        </section>

        {/* Audit Form / Demo Selector */}
        <AuditInputForm
          onAudit={handleLiveAudit}
          isLoading={isLoading}
          currentPresetId={currentPresetId}
          onSelectPreset={handleSelectPreset}
        />

        {/* Error notification banner */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-300 flex items-center justify-between">
            <span>⚠️ {error}</span>
            <button
              onClick={() => handleSelectPreset('scenario-clean')}
              className="text-cyan-400 underline ml-2"
            >
              Try Demo Scenario
            </button>
          </div>
        )}

        {/* Clean Initial State (When no repo has been audited yet) */}
        {!auditData && !isLoading && (
          <div className="glass-panel rounded-2xl p-8 border border-slate-800 shadow-xl space-y-8 animate-in fade-in duration-300">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-cyan-400 shadow-lg shadow-cyan-500/10">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Ready for Repository Audit</h3>
              <p className="text-xs text-slate-400">
                Enter any public GitHub repository URL above or click one of the demo scenarios to launch the full forensic analysis pipeline.
              </p>
            </div>

            {/* 3 Step Pipeline Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-800/60 flex items-center justify-center text-cyan-400 font-bold text-xs">
                  01
                </div>
                <h4 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span>Timeline Ingestion</span>
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Pulls commit chronology and diff stats via GitHub REST API, aligning every commit against the hackathon window.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-950/80 border border-emerald-800/60 flex items-center justify-center text-emerald-400 font-bold text-xs">
                  02
                </div>
                <h4 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <FileCode2 className="w-4 h-4 text-emerald-400" />
                  <span>Anomaly Forensics</span>
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Flags pre-event commits, out-of-window activity, and single-commit massive diff drops without iterative history.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2.5">
                <div className="w-8 h-8 rounded-lg bg-purple-950/80 border border-purple-800/60 flex items-center justify-center text-purple-400 font-bold text-xs">
                  03
                </div>
                <h4 className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>Comprehension Check</span>
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Generates repo-grounded technical questions with line citations to test authentic code understanding.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Results Section (Active when audited) */}
        {auditData && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Top Score & Metric Card */}
            <ScoreCard
              auditData={auditData}
              onOpenQuiz={() => setIsQuizOpen(true)}
              onOpenExport={() => setIsExportOpen(true)}
            />

            {/* Timeline Visualizer */}
            <TimelineVisualizer
              commits={auditData.audit.commits}
              eventWindow={auditData.eventWindow}
            />

            {/* Forensics Evidence Log */}
            <AnomalyEvidenceList
              anomalies={auditData.audit.anomalies}
            />

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#090d16] py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400 font-['Outfit']">Codeprint</span>
            <span>•</span>
            <span>Developed by Team <strong className="text-cyan-400">Syntax Error(s)</strong></span>
          </div>
          <div>
            <span>HackFusion 2026 • Chennai Institute of Technology</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ComprehensionQuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        questions={auditData?.comprehension?.questions || []}
        onSubmitQuiz={handleQuizSubmit}
        isEvaluating={isEvaluatingQuiz}
        evaluationResult={quizEvaluationResult}
      />

      <ReportExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        auditData={auditData}
      />
    </div>
  );
}
