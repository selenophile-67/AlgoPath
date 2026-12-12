import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Lock,
  Play,
  Target,
} from 'lucide-react';
import { getTierColorClasses } from '../engine/skillProfiler';
import {
  PracticeProblem,
  RoadmapProgressRecord,
  RoadmapStep,
} from '../types/cp';

interface LearningRoadmapViewProps {
  steps: RoadmapStep[];
  focusedConceptId?: string | null;
  onLogPracticeProblem: (problem: PracticeProblem, conceptId: string) => void;
  onSaveProgress: (record: RoadmapProgressRecord) => void;
}

export const LearningRoadmapView: React.FC<LearningRoadmapViewProps> = ({
  steps,
  focusedConceptId,
  onLogPracticeProblem,
  onSaveProgress,
}) => {
  const [activeConceptId, setActiveConceptId] = useState<string>(
    focusedConceptId || steps[0]?.concept.id || ''
  );

  useEffect(() => {
    if (focusedConceptId && steps.some((s) => s.concept.id === focusedConceptId)) {
      setActiveConceptId(focusedConceptId);
    }
  }, [focusedConceptId, steps]);

  const activeStep = steps.find((s) => s.concept.id === activeConceptId) ?? steps[0];

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedQuizFor, setSubmittedQuizFor] = useState<Record<string, boolean>>({});
  const [notesDraft, setNotesDraft] = useState<string>('');

  useEffect(() => {
    if (activeStep) {
      setNotesDraft(activeStep.notes || '');
    }
  }, [activeStep?.concept.id]);

  if (!activeStep) {
    return (
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">All Roadmap Milestones Mastered</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Every concept within your target rating band is currently mastered. Raise your target rating in Profile Settings to unlock higher-tier topics.
        </p>
      </div>
    );
  }

  const tierStyle = getTierColorClasses(activeStep.metrics.tier);
  const questions = activeStep.concept.assessmentQuestions;

  function handleToggleProblem(prob: PracticeProblem) {
    const alreadyDone = activeStep.completedProblemIds.includes(prob.id);
    const updatedList = alreadyDone
      ? activeStep.completedProblemIds.filter((id) => id !== prob.id)
      : [...activeStep.completedProblemIds, prob.id];

    const newStatus: RoadmapProgressRecord['status'] =
      updatedList.length >= activeStep.concept.recommendedProblems.length &&
      activeStep.assessmentScore >= 80
        ? 'mastered'
        : updatedList.length > 0
          ? 'in_progress'
          : 'pending';

    onSaveProgress({
      conceptId: activeStep.concept.id,
      status: newStatus,
      completedProblems: updatedList,
      assessmentScore: activeStep.assessmentScore,
      notes: notesDraft,
    });

    if (!alreadyDone) {
      onLogPracticeProblem(prob, activeStep.concept.id);
    }
  }

  function handleSubmitAssessment() {
    if (questions.length === 0) return;
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) correct += 1;
    }
    const score = Math.round((correct / questions.length) * 100);
    setSubmittedQuizFor((prev) => ({ ...prev, [activeStep.concept.id]: true }));

    const allProbsDone =
      activeStep.completedProblemIds.length >= activeStep.concept.recommendedProblems.length;
    const newStatus: RoadmapProgressRecord['status'] =
      score >= 80 && allProbsDone ? 'mastered' : 'in_progress';

    onSaveProgress({
      conceptId: activeStep.concept.id,
      status: newStatus,
      completedProblems: activeStep.completedProblemIds,
      assessmentScore: score,
      notes: notesDraft,
    });
  }

  function handleSaveNotes() {
    onSaveProgress({
      conceptId: activeStep.concept.id,
      status: activeStep.status,
      completedProblems: activeStep.completedProblemIds,
      assessmentScore: activeStep.assessmentScore,
      notes: notesDraft,
    });
  }

  const quizSubmitted = !!submittedQuizFor[activeStep.concept.id];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Adaptive Learning Roadmap</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Topologically ordered path prioritizing weak prerequisites first and skipping mastered concepts
          </p>
        </div>
        <div className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
          {steps.filter((s) => s.status === 'mastered').length} of {steps.length} active milestones mastered
        </div>
      </div>

      {/* Main Split: Ordered Steps List + Active Module Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Ordered Roadmap Queue */}
        <div className="lg:col-span-4 space-y-2.5">
          {steps.map((step) => {
            const isSelected = step.concept.id === activeStep.concept.id;
            const st = getTierColorClasses(step.metrics.tier);
            return (
              <button
                key={step.concept.id}
                type="button"
                onClick={() => setActiveConceptId(step.concept.id)}
                className={`w-full text-left rounded-xl p-4 border transition-colors ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-[#1D1B3A] border-indigo-500 dark:border-indigo-500/80'
                    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <span className="font-mono-num">
                    Step {String(step.order).padStart(2, '0')} · {step.concept.difficultyRating}
                  </span>
                  <span
                    className={`font-medium ${
                      step.status === 'mastered'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : step.status === 'in_progress'
                          ? 'text-indigo-600 dark:text-indigo-300'
                          : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {step.status === 'mastered'
                      ? 'Mastered'
                      : step.status === 'in_progress'
                        ? 'In Progress'
                        : 'Queued'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {step.concept.name}
                  </span>
                  <span className={`text-xs font-mono-num font-semibold ${st.text}`}>
                    {step.metrics.masteryScore}%
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    {step.completedProblemIds.length}/{step.concept.recommendedProblems.length} problems
                  </span>
                  {step.isBlockedByPrereq && (
                    <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Prereq needed
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: 7-Part Structured Learning Module */}
        <div className="lg:col-span-8 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          {/* 1. Concept Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <div className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                Step {String(activeStep.order).padStart(2, '0')} · {activeStep.concept.category} · Target Rating {activeStep.concept.difficultyRating}
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">{activeStep.concept.name}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">{activeStep.concept.description}</p>
            </div>
            <div className="text-right shrink-0">
              <div className={`text-2xl font-bold font-mono-num ${tierStyle.text}`}>
                {activeStep.metrics.masteryScore}%
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{activeStep.metrics.tier} Mastery</div>
            </div>
          </div>

          {/* 2 & 3. Why Important + Evidence-Backed Explanation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Why This Concept Matters
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{activeStep.whyItMatters}</p>
              {activeStep.unlockedDownstreamNames.length > 0 && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400">
                  Unlocks: {activeStep.unlockedDownstreamNames.join(', ')}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Play className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                Why Recommended For You (Evidence)
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeStep.evidenceExplanation}
              </p>
            </div>
          </div>

          {/* 4. Prerequisites & Completion Criteria */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 border-y border-slate-200 dark:border-slate-800">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Prerequisites</div>
              {activeStep.concept.prerequisites.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">None — foundational entry concept.</p>
              ) : (
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {activeStep.isBlockedByPrereq
                    ? `Recommended to repair first: ${activeStep.blockingPrereqNames.join(', ')}`
                    : `All prerequisites satisfied (${activeStep.concept.prerequisites.length} verified)`}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">Expected Completion Criteria</div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{activeStep.concept.completionCriteria}</p>
            </div>
          </div>

          {/* 5. Learning Resources */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              Recommended Learning Resources
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeStep.concept.learningResources.map((res) => (
                <a
                  key={res.title}
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/60 transition-colors"
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">{res.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {res.source} · {res.durationMin} min
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {/* 6. Practice Problems */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Progressive Practice Problems (Click Solve to update live skill profile)
              </span>
              <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                {activeStep.completedProblemIds.length}/{activeStep.concept.recommendedProblems.length} completed
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-[#0B101B]">
              {activeStep.concept.recommendedProblems.map((prob) => {
                const isDone = activeStep.completedProblemIds.includes(prob.id);
                return (
                  <div
                    key={prob.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
                        <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">{prob.id}</span>
                        <span className="truncate">{prob.title}</span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {prob.platform} · Rating {prob.rating} · {prob.focusSkill} · ~{prob.expectedTimeMin}m
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={prob.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 rounded-md transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
                      >
                        Open
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleToggleProblem(prob)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          isDone
                            ? 'bg-emerald-50 dark:bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                      >
                        {isDone ? 'Solved ✓' : 'Mark Solved & Log'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 7. Interactive Mastery Assessment */}
          <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <ClipboardCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Mastery Assessment Check
              </div>
              <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                Current Assessment Score: {activeStep.assessmentScore}%
              </span>
            </div>

            <div className="space-y-4">
              {questions.map((q, qIdx) => (
                <div key={q.id} className="p-4 rounded-lg bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                    {qIdx + 1}. {q.prompt}
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {q.options.map((opt, optIdx) => {
                      const chosen = answers[q.id] === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      let btnStyle =
                        'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600';
                      if (quizSubmitted) {
                        if (isCorrect) {
                          btnStyle = 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200';
                        } else if (chosen && !isCorrect) {
                          btnStyle = 'border-rose-500/60 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200';
                        }
                      } else if (chosen) {
                        btnStyle = 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-white';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`text-left px-3 py-2 text-xs rounded-md border transition-colors ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                      <span className="text-slate-900 dark:text-slate-200 font-medium">Explanation: </span>
                      {q.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSubmitAssessment}
                className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Verify Mastery Assessment
              </button>

              <div className="flex items-center gap-2 flex-1 max-w-md">
                <input
                  type="text"
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add personal invariant or mistake note..."
                  className="flex-1 bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  className="px-3 py-1.5 text-xs font-medium bg-slate-50 dark:bg-[#0B101B] border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 text-slate-700 dark:text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
