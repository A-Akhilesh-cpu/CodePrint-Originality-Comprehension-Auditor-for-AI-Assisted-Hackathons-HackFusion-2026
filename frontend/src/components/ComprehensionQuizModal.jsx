import React, { useState } from 'react';
import { X, HelpCircle, CheckCircle2, XCircle, Code2, Sparkles, Send, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ComprehensionQuizModal({
  isOpen,
  onClose,
  questions = [],
  onSubmitQuiz,
  isEvaluating,
  evaluationResult
}) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleOptionSelect = (questionId, optionIndex) => {
    if (submitted) return;
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      alert("Please select an answer for all questions before submitting.");
      return;
    }

    setSubmitted(true);
    const result = await onSubmitQuiz(answers);
    
    if (result && result.evaluation?.passed) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    }
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#0f172a] border border-slate-700 w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
              <HelpCircle className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Live Code Comprehension Verification</h3>
              <p className="text-xs text-slate-400">Questions grounded directly in repository source files</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content / Questions */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {questions.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              No code comprehension questions could be extracted for this repository.
            </div>
          ) : (
            questions.map((q, qIndex) => {
              const isSelected = answers[q.id] !== undefined;
              const evalInfo = evaluationResult?.results?.find(r => r.questionId === q.id);

              return (
                <div
                  key={q.id || qIndex}
                  className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3"
                >
                  {/* File Reference Header */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
                      <Code2 className="w-3.5 h-3.5" />
                      <span>{q.filePath}</span>
                      {q.lines && <span className="text-slate-400">({q.lines})</span>}
                    </span>
                    <span className="text-slate-400 font-semibold">Question {qIndex + 1} of {questions.length}</span>
                  </div>

                  {/* Code Snippet Box */}
                  {q.snippet && (
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 font-mono text-xs text-slate-300 overflow-x-auto whitespace-pre">
                      {q.snippet}
                    </div>
                  )}

                  {/* Question Text */}
                  <p className="text-sm font-semibold text-white leading-relaxed">
                    {q.question}
                  </p>

                  {/* Multiple Choice Options */}
                  <div className="space-y-2 pt-1">
                    {q.options.map((option, optIdx) => {
                      const isChosen = answers[q.id] === optIdx;
                      let optionStyle = "bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700";

                      if (submitted && evalInfo) {
                        if (optIdx === q.correctIndex) {
                          optionStyle = "bg-emerald-950/80 border-emerald-500/80 text-emerald-200 font-medium";
                        } else if (isChosen && !evalInfo.isCorrect) {
                          optionStyle = "bg-rose-950/80 border-rose-500/80 text-rose-200";
                        }
                      } else if (isChosen) {
                        optionStyle = "bg-cyan-950/80 border-cyan-500 text-cyan-200 shadow-sm shadow-cyan-500/20";
                      }

                      return (
                        <label
                          key={optIdx}
                          onClick={() => handleOptionSelect(q.id, optIdx)}
                          className={`flex items-start gap-3 p-3 rounded-lg border text-xs cursor-pointer transition ${optionStyle}`}
                        >
                          <input
                            type="radio"
                            name={`question-${q.id}`}
                            checked={isChosen}
                            onChange={() => {}}
                            disabled={submitted}
                            className="mt-0.5 text-cyan-500 focus:ring-cyan-400 bg-slate-900 border-slate-700"
                          />
                          <span className="leading-relaxed flex-1">{option}</span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Post-submission explanation */}
                  {submitted && evalInfo && (
                    <div className={`p-3 rounded-lg text-xs leading-relaxed ${
                      evalInfo.isCorrect ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/40' : 'bg-rose-950/40 text-rose-300 border border-rose-800/40'
                    }`}>
                      <strong>{evalInfo.isCorrect ? '✅ Correct:' : '❌ Explanation:'}</strong> {evalInfo.explanation}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            {submitted && evaluationResult ? (
              <span className="font-semibold text-white">
                Score: {evaluationResult.comprehensionScore}% ({evaluationResult.correctCount}/{evaluationResult.totalQuestions} correct)
              </span>
            ) : (
              <span>Select answers and submit to verify comprehension</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {submitted ? (
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Quiz</span>
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isEvaluating}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs hover:opacity-95 shadow-md shadow-cyan-500/20 transition"
              >
                {isEvaluating ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Evaluating...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5 fill-current" />
                    <span>Submit & Recalculate Confidence</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
