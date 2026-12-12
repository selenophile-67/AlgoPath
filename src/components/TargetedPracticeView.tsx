import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lightbulb,
  Play,
  Square,
  Target,
} from 'lucide-react';
import { CONCEPT_GRAPH, CONCEPT_MAP } from '../data/conceptGraph';
import { getTierColorClasses } from '../engine/skillProfiler';
import {
  ConceptSkillMetrics,
  PracticeProblem,
  PracticeSubmission,
  RootCauseDiagnostic,
  SkillProfileSummary,
  Verdict,
} from '../types/cp';

interface TargetedPracticeViewProps {
  targetRating: number;
  skillSummary: SkillProfileSummary;
  diagnostics: RootCauseDiagnostic[];
  onSubmitDrill: (sub: Omit<PracticeSubmission, 'id'>) => void;
  onJumpToRoadmap: (conceptId: string) => void;
}

type LagFilter = 'all' | 'root_causes' | 'high_failures' | 'unpracticed';

interface LaggingTopicItem {
  metrics: ConceptSkillMetrics;
  reasonTag: string;
  isRootCause: boolean;
  hasHighFailure: boolean;
  isUnpracticed: boolean;
  urgencyScore: number;
}

export const TargetedPracticeView: React.FC<TargetedPracticeViewProps> = ({
  targetRating,
  skillSummary,
  diagnostics,
  onSubmitDrill,
  onJumpToRoadmap,
}) => {
  const [filterMode, setFilterMode] = useState<LagFilter>('all');

  const rootCauseIds = useMemo(
    () => new Set(diagnostics.map((d) => d.rootPrerequisite.conceptId)),
    [diagnostics]
  );

  // Filter strictly to topics where the programmer is struggling or lagging behind
  const laggingTopics = useMemo<LaggingTopicItem[]>(() => {
    const items: LaggingTopicItem[] = [];

    for (const node of CONCEPT_GRAPH) {
      const m = skillSummary.concepts[node.id];
      if (!m) continue;

      // Skip topics too far above the user's current target rating if never attempted
      if (m.attemptedCount === 0 && node.difficultyRating > targetRating + 150) {
        continue;
      }

      const isRootCause = rootCauseIds.has(node.id);
      const hasHighFailure =
        m.attemptedCount > 0 && (m.successRatePct < 65 || m.avgAttempts >= 2.2);
      const isLaggingScore = m.masteryScore < 68;
      const isUnpracticed = m.attemptedCount === 0 && node.difficultyRating <= targetRating;

      if (!isRootCause && !hasHighFailure && !isLaggingScore && !isUnpracticed) {
        continue;
      }

      let reasonTag = `Mastery ${m.masteryScore}% (below 68% target)`;
      if (isRootCause) {
        reasonTag = `Root bottleneck · ${m.masteryScore}% mastery`;
      } else if (hasHighFailure) {
        reasonTag = `${m.successRatePct}% accuracy · avg ${m.avgAttempts} attempts`;
      } else if (isUnpracticed) {
        reasonTag = `Lagging coverage · 0 practiced`;
      }

      const urgencyScore =
        (isRootCause ? 45 : 0) +
        (hasHighFailure ? 25 : 0) +
        Math.max(0, 75 - m.masteryScore) +
        (isUnpracticed ? 10 : 0);

      items.push({
        metrics: m,
        reasonTag,
        isRootCause,
        hasHighFailure,
        isUnpracticed,
        urgencyScore,
      });
    }

    return items.sort((a, b) => b.urgencyScore - a.urgencyScore);
  }, [skillSummary.concepts, rootCauseIds, targetRating]);

  const filteredTopics = useMemo(() => {
    return laggingTopics.filter((item) => {
      if (filterMode === 'root_causes') return item.isRootCause;
      if (filterMode === 'high_failures') return item.hasHighFailure;
      if (filterMode === 'unpracticed') return item.isUnpracticed;
      return true;
    });
  }, [laggingTopics, filterMode]);

  const [selectedConceptId, setSelectedConceptId] = useState<string>(
    filteredTopics[0]?.metrics.conceptId ?? ''
  );

  useEffect(() => {
    if (
      filteredTopics.length > 0 &&
      !filteredTopics.some((t) => t.metrics.conceptId === selectedConceptId)
    ) {
      setSelectedConceptId(filteredTopics[0].metrics.conceptId);
    }
  }, [filteredTopics, selectedConceptId]);

  const activeItem =
    filteredTopics.find((t) => t.metrics.conceptId === selectedConceptId) ?? filteredTopics[0];

  // Interactive Timed Drill State
  const [activeProblem, setActiveProblem] = useState<PracticeProblem | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [drillAttempts, setDrillAttempts] = useState(1);
  const [drillVerdict, setDrillVerdict] = useState<Verdict>('AC');

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  function startDrill(problem: PracticeProblem) {
    setActiveProblem(problem);
    setElapsedSec(0);
    setTimerRunning(true);
    setHintsRevealed(0);
    setDrillAttempts(1);
    setDrillVerdict('AC');
  }

  function handleCompleteDrill(e: React.FormEvent) {
    e.preventDefault();
    if (!activeProblem || !activeItem) return;

    const mins = Math.max(1, Math.round(elapsedSec / 60) || activeProblem.expectedTimeMin);
    onSubmitDrill({
      problemId: activeProblem.id,
      problemTitle: activeProblem.title,
      conceptId: activeItem.metrics.conceptId,
      rating: activeProblem.rating,
      verdict: drillVerdict,
      attempts: drillAttempts,
      solveTimeMin: mins,
      hintsUsed: hintsRevealed,
      submittedAt: new Date().toISOString().slice(0, 10),
    });

    setTimerRunning(false);
    setActiveProblem(null);
    setElapsedSec(0);
  }

  function formatTimer(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  const activeNode = activeItem ? CONCEPT_MAP[activeItem.metrics.conceptId] : null;
  const activeTierStyle = activeItem ? getTierColorClasses(activeItem.metrics.tier) : null;
  const matchingDiag = activeItem
    ? diagnostics.find(
        (d) =>
          d.rootPrerequisite.conceptId === activeItem.metrics.conceptId ||
          d.targetConcept.conceptId === activeItem.metrics.conceptId
      )
    : undefined;

  return (
    <div className="space-y-6">
      {/* Header & Strict Focus Controls */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Personalized Weak-Topic Practice
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Filtered strictly to {laggingTopics.length} concepts where you have low accuracy, bottlenecked prerequisites, or lagging mastery — mastered topics are hidden
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto max-w-full">
          {(
            [
              { id: 'all', label: `All Lagging (${laggingTopics.length})` },
              {
                id: 'root_causes',
                label: `Root Bottlenecks (${laggingTopics.filter((t) => t.isRootCause).length})`,
              },
              {
                id: 'high_failures',
                label: `Low Accuracy (${laggingTopics.filter((t) => t.hasHighFailure).length})`,
              },
              {
                id: 'unpracticed',
                label: `Unpracticed (${laggingTopics.filter((t) => t.isUnpracticed).length})`,
              },
            ] as Array<{ id: LagFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filterMode === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty / Graduated State */}
      {filteredTopics.length === 0 ? (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            No Lagging Topics in This Filter
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {filterMode === 'all'
              ? 'You have brought every topic within your target rating band above the proficiency threshold.'
              : 'Switch to "All Lagging" to inspect remaining topics that still need targeted practice.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Queue: Weak & Lagging Topics Only */}
          <div className="lg:col-span-4 space-y-2.5">
            {filteredTopics.map((item) => {
              const m = item.metrics;
              const isSelected = m.conceptId === activeItem?.metrics.conceptId;
              const st = getTierColorClasses(m.tier);

              return (
                <button
                  key={m.conceptId}
                  type="button"
                  onClick={() => {
                    setSelectedConceptId(m.conceptId);
                    setActiveProblem(null);
                    setTimerRunning(false);
                  }}
                  className={`w-full text-left rounded-xl p-4 border transition-colors ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-[#1D1B3A] border-indigo-500 dark:border-indigo-500/80'
                      : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {m.name}
                    </span>
                    <span className={`text-xs font-mono-num font-bold shrink-0 ${st.text}`}>
                      {m.masteryScore}%
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-400 mb-2.5">
                    {item.reasonTag}
                  </div>

                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${st.bar}`}
                      style={{ width: `${m.masteryScore}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Workspace: Targeted Drill Arena */}
          {activeItem && activeNode && activeTierStyle && (
            <div className="lg:col-span-8 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
              {/* Topic Diagnostic Summary */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{activeItem.reasonTag}</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {activeNode.name} Drill Session
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Focus Guardrail: {activeItem.metrics.primaryFailurePattern}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className={`text-2xl font-bold font-mono-num ${activeTierStyle.text}`}>
                      {activeItem.metrics.masteryScore}%
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Graduate at 70%+
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToRoadmap(activeNode.id)}
                    className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-[#0B101B] border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 text-slate-700 dark:text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Full Lesson
                  </button>
                </div>
              </div>

              {/* Upstream Prerequisite Warning (if applicable) */}
              {matchingDiag &&
                matchingDiag.rootPrerequisite.conceptId !== activeNode.id && (
                  <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="text-amber-900 dark:text-amber-200">
                      <span className="font-semibold">Prerequisite Alert: </span>
                      Your difficulty here is linked to{' '}
                      <span className="font-semibold">{matchingDiag.rootPrerequisite.name}</span> (
                      {matchingDiag.rootPrerequisite.masteryScore}%). Practicing that first will accelerate progress.
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedConceptId(matchingDiag.rootPrerequisite.conceptId)}
                      className="px-3 py-1.5 text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      Switch to {matchingDiag.rootPrerequisite.name}
                    </button>
                  </div>
                )}

              {/* Active Timed Drill Console */}
              {activeProblem && (
                <form
                  onSubmit={handleCompleteDrill}
                  className="p-5 rounded-xl bg-indigo-50/70 dark:bg-[#0B101B] border border-indigo-300 dark:border-indigo-500/50 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono-num text-indigo-600 dark:text-indigo-300">
                        Active Timed Drill · {activeProblem.id} · Rating {activeProblem.rating}
                      </div>
                      <div className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                        {activeProblem.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        Target skill: {activeProblem.focusSkill}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 font-mono-num text-sm font-bold text-slate-900 dark:text-white">
                        <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        {formatTimer(elapsedSec)}
                      </div>
                      <button
                        type="button"
                        onClick={() => setTimerRunning((r) => !r)}
                        className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-lg flex items-center gap-1"
                      >
                        <Square className="w-3 h-3" />
                        {timerRunning ? 'Pause' : 'Resume'}
                      </button>
                    </div>
                  </div>

                  {/* Progressive Hint System */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        Guided Hints Used: <span className="font-mono-num">{hintsRevealed}/2</span>
                      </span>
                      {hintsRevealed < 2 && (
                        <button
                          type="button"
                          onClick={() => setHintsRevealed((h) => Math.min(2, h + 1))}
                          className="text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 font-medium"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          Reveal Hint {hintsRevealed + 1}
                        </button>
                      )}
                    </div>

                    {hintsRevealed >= 1 && (
                      <div className="p-2.5 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-amber-600 dark:text-amber-400">Hint 1 (Focus): </span>
                        {activeProblem.focusSkill}. Verify complexity stays well within 10^8 operations before coding.
                      </div>
                    )}
                    {hintsRevealed >= 2 && (
                      <div className="p-2.5 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-amber-600 dark:text-amber-400">Hint 2 (Guardrail): </span>
                        Double-check against your common pitfall: {activeItem.metrics.primaryFailurePattern}
                      </div>
                    )}
                  </div>

                  {/* Log Outcome Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-indigo-200 dark:border-slate-800 items-end">
                    <div>
                      <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                        Outcome Verdict
                      </label>
                      <select
                        value={drillVerdict}
                        onChange={(e) => setDrillVerdict(e.target.value as Verdict)}
                        className="w-full bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                      >
                        <option value="AC">AC — Solved</option>
                        <option value="WA">WA — Wrong Answer</option>
                        <option value="TLE">TLE — Time Limit</option>
                        <option value="RE">RE — Runtime Error</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                        Attempts Made
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={drillAttempts}
                        onChange={(e) => setDrillAttempts(Number(e.target.value))}
                        className="w-full bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono-num text-slate-900 dark:text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2 px-4 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Submit & Update Mastery
                    </button>
                  </div>
                </form>
              )}

              {/* Recommended Weak-Topic Problem Queue */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Targeted Drill Problems for {activeNode.shortName}
                  </div>
                  <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                    {activeNode.recommendedProblems.length} curated drills
                  </span>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-[#0B101B]">
                  {activeNode.recommendedProblems.map((prob) => {
                    const isDrilling = activeProblem?.id === prob.id;
                    return (
                      <div
                        key={prob.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
                            <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                              {prob.id}
                            </span>
                            <span className="truncate">{prob.title}</span>
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            {prob.platform} · Rating {prob.rating} · {prob.focusSkill} · Est. {prob.expectedTimeMin}m
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={prob.url}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 rounded-md transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
                          >
                            Problem
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          <button
                            type="button"
                            onClick={() => startDrill(prob)}
                            disabled={isDrilling}
                            className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                          >
                            <Play className="w-3 h-3" />
                            {isDrilling ? 'In Progress' : 'Start Timed Drill'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
