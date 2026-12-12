import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  GitBranch,
  Loader2,
  Search,
  TrendingUp,
} from 'lucide-react';
import { CONCEPT_GRAPH, CONCEPT_MAP } from '../data/conceptGraph';
import { getTierColorClasses } from '../engine/skillProfiler';
import {
  ConceptSkillMetrics,
  MasteryTier,
  ProgrammerProfile,
  RootCauseDiagnostic,
  SkillProfileSummary,
} from '../types/cp';

interface AIExplanation {
  rootCauseSummary: string;
  concreteMentalModel: string;
  debuggingChecklist: string[];
  nextPracticeAdvice: string;
}

interface MasteryOverviewProps {
  profile: ProgrammerProfile;
  skillSummary: SkillProfileSummary;
  diagnostics: RootCauseDiagnostic[];
  onInspectInGraph: (conceptId: string) => void;
  onJumpToRoadmap: (conceptId: string) => void;
}

const TIER_LEGEND: Array<{ tier: MasteryTier; range: string }> = [
  { tier: 'Grandmaster', range: '95–100%' },
  { tier: 'Legend', range: '85–94%' },
  { tier: 'Master', range: '70–84%' },
  { tier: 'Expert', range: '55–69%' },
  { tier: 'Advanced', range: '40–54%' },
  { tier: 'Intermediate', range: '25–39%' },
  { tier: 'Beginner', range: '0–24%' },
];

export const MasteryOverview: React.FC<MasteryOverviewProps> = ({
  profile,
  skillSummary,
  diagnostics,
  onInspectInGraph,
  onJumpToRoadmap,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [selectedConceptId, setSelectedConceptId] = useState<string>(() => {
    return diagnostics[0]?.targetConcept.conceptId ?? CONCEPT_GRAPH[0].id;
  });

  const [aiCache, setAiCache] = useState<Record<string, AIExplanation>>({});
  const [aiLoadingId, setAiLoadingId] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(CONCEPT_GRAPH.map((c) => c.category)))],
    []
  );

  const filteredConcepts = useMemo(() => {
    return Object.values(skillSummary.concepts)
      .filter((m) => {
        if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => b.masteryScore - a.masteryScore);
  }, [skillSummary.concepts, categoryFilter, searchQuery]);

  const selectedMetrics: ConceptSkillMetrics =
    skillSummary.concepts[selectedConceptId] ?? Object.values(skillSummary.concepts)[0];
  const selectedNode = CONCEPT_MAP[selectedMetrics.conceptId];
  const selectedTierStyle = getTierColorClasses(selectedMetrics.tier);

  async function requestAiDiagnosis(diag: RootCauseDiagnostic) {
    setAiError(null);
    if (aiCache[diag.id]) return;
    setAiLoadingId(diag.id);
    try {
      const res = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programmerName: profile.displayName,
          currentRating: profile.currentRating,
          targetRating: profile.targetRating,
          targetConcept: diag.targetConcept,
          rootPrerequisite: diag.rootPrerequisite,
          dependencyChain: diag.dependencyChain.map((c) => c.name),
          evidence: diag.primaryEvidence,
          verdicts: diag.targetConcept.verdictBreakdown,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI explanation request failed.');
      }
      setAiCache((prev) => ({ ...prev, [diag.id]: data }));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI diagnosis.');
    } finally {
      setAiLoadingId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Top 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Overall Skill Score</span>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-3xl font-bold font-mono-num text-slate-900 dark:text-white">
              {skillSummary.overallScore}%
            </span>
            <span className={`text-xs font-semibold ${getTierColorClasses(skillSummary.overallTier).text}`}>
              {skillSummary.overallTier}
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Rating {profile.currentRating} · Target {profile.targetRating}
          </span>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Overall Solve Accuracy</span>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-3xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
              {skillSummary.overallAccuracyPct}%
            </span>
            <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
              {skillSummary.totalSolved}/{skillSummary.totalAttempts} AC
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Avg difficulty {skillSummary.avgProblemRating} · Avg {skillSummary.avgHints} hints
          </span>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Mean Solve Time</span>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-3xl font-bold font-mono-num text-sky-600 dark:text-sky-400">
              {skillSummary.avgSolveTimeMin}m
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">per problem</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            14-day cadence · {skillSummary.activeDaysLast14} active days
          </span>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Detected Bottlenecks</span>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-3xl font-bold font-mono-num text-amber-600 dark:text-amber-400">
              {diagnostics.length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">prerequisite gaps</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {diagnostics[0]
              ? `Top root: ${diagnostics[0].rootPrerequisite.name}`
              : 'All prerequisites nominal'}
          </span>
        </div>
      </section>

      {/* Problem Tag Mastery Grid + Deep-Dive Analysis Panel */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Problem Concept Mastery
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              {CONCEPT_GRAPH.length} core concepts analyzed · Click any concept tile to inspect failure patterns and metrics
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter concepts..."
                aria-label="Filter concepts"
                className="bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 w-48"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto max-w-full">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === cat
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tag Grid */}
        {filteredConcepts.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No concepts match "{searchQuery}". Clear your search filter to inspect all {CONCEPT_GRAPH.length} concepts.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {filteredConcepts.map((m) => {
              const isSelected = m.conceptId === selectedMetrics.conceptId;
              const style = getTierColorClasses(m.tier);
              return (
                <button
                  key={m.conceptId}
                  type="button"
                  onClick={() => setSelectedConceptId(m.conceptId)}
                  className={`text-left rounded-lg p-3.5 transition-colors border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-[#1D1B3A] border-indigo-500 dark:border-indigo-500/80'
                      : 'bg-slate-50 dark:bg-[#0D1424] border-slate-200 dark:border-slate-800/90 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100/80 dark:hover:bg-[#131C31]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {CONCEPT_MAP[m.conceptId]?.shortName ?? m.name}
                    </span>
                    <span className={`text-[11px] font-medium shrink-0 ${style.text}`}>
                      {m.tier}
                    </span>
                  </div>

                  <div className="text-xs font-mono-num text-slate-600 dark:text-slate-400 mb-3 flex items-center justify-between gap-2">
                    <span>
                      {m.solvedCount} solved · {m.masteryScore}%
                    </span>
                    {m.isProvisional && (
                      <span className="text-[11px] text-slate-500">Prov.</span>
                    )}
                  </div>

                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${style.bar} transition-all duration-300`}
                      style={{ width: `${m.masteryScore}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Selected Concept Deep-Dive Panel */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {selectedMetrics.name} Analysis
                </h3>
                <span className={`text-xs font-semibold ${selectedTierStyle.text}`}>
                  {selectedMetrics.tier}
                </span>
                {selectedMetrics.hasRecentActivity && (
                  <span className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Recent activity
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {selectedNode?.description}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onInspectInGraph(selectedMetrics.conceptId)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#0B101B] border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <GitBranch className="w-3.5 h-3.5" />
                View in Graph
              </button>
              <button
                type="button"
                onClick={() => onJumpToRoadmap(selectedMetrics.conceptId)}
                className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                Open Study Path
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-4 border-y border-slate-200 dark:border-slate-800/80">
            <div>
              <div className={`text-2xl font-bold font-mono-num ${selectedTierStyle.text}`}>
                {selectedMetrics.masteryScore}%
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Topic Mastery Score</div>
            </div>
            <div>
              <div className={`text-2xl font-bold font-mono-num ${selectedTierStyle.text}`}>
                {selectedMetrics.tier}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Mastery Tier</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono-num text-sky-600 dark:text-sky-400">
                {selectedMetrics.confidencePct}%
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Sample Confidence</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono-num text-amber-600 dark:text-amber-300">
                {selectedMetrics.avgRating}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Avg Problem Rating</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
                {selectedMetrics.solvedCount}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Problems Solved</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono-num text-cyan-700 dark:text-cyan-300">
                {selectedMetrics.solvedCount} / {selectedMetrics.attemptedCount}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Solved / Attempted</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono-num text-amber-600 dark:text-amber-400">
                {selectedMetrics.successRatePct}%
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Success Rate</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono-num text-indigo-600 dark:text-indigo-300">
                {selectedMetrics.avgAttempts}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Avg Attempts</div>
            </div>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="text-slate-700 dark:text-slate-300">
              <span className="text-slate-500 dark:text-slate-400">Observed Pattern: </span>
              <span>{selectedMetrics.primaryFailurePattern}</span>
            </div>
            <div className="font-mono-num text-slate-500 dark:text-slate-400 shrink-0">
              AC {selectedMetrics.verdictBreakdown.AC} · WA {selectedMetrics.verdictBreakdown.WA} · TLE {selectedMetrics.verdictBreakdown.TLE} · RE {selectedMetrics.verdictBreakdown.RE}
            </div>
          </div>
        </div>

        {/* Clean Mastery Tier Legend */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
          {TIER_LEGEND.map((item) => {
            const st = getTierColorClasses(item.tier);
            return (
              <div key={item.tier} className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-sm ${st.bar}`} aria-hidden="true" />
                <span className="text-slate-800 dark:text-slate-200 font-medium">{item.tier}</span>
                <span className="font-mono-num text-slate-500">{item.range}</span>
              </div>
            );
          })}
          <span className="text-slate-500">· Prov. (&lt;3 attempted problems)</span>
        </div>
      </section>

      {/* Module C & E: Missing Prerequisite Detection & AI Mentor Diagnosis */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Missing Prerequisite & Root-Cause Diagnostics
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Graph traversal traces struggling topics back to the earliest weak prerequisite causing failures
            </p>
          </div>
        </div>

        {aiError && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-200">
            {aiError}
          </div>
        )}

        {diagnostics.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">
              No critical prerequisite bottlenecks detected
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All practiced concepts have met their foundational prerequisites. Continue advancing on the Learning Roadmap.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {diagnostics.map((diag) => {
              const aiResult = aiCache[diag.id];
              const isLoadingAi = aiLoadingId === diag.id;
              const isUpstream =
                diag.rootPrerequisite.conceptId !== diag.targetConcept.conceptId;

              return (
                <div key={diag.id} className="py-5 first:pt-0 last:pb-0 space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5 text-sm">
                        <AlertTriangle
                          className={`w-4 h-4 shrink-0 ${
                            diag.severity === 'Critical'
                              ? 'text-rose-600 dark:text-rose-400'
                              : diag.severity === 'High'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-sky-600 dark:text-sky-400'
                          }`}
                        />
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {diag.severity} Gap: {diag.targetConcept.name}
                        </span>
                        <span className="text-slate-400 dark:text-slate-500">·</span>
                        <span className="text-xs font-mono-num text-slate-600 dark:text-slate-300">
                          {isUpstream
                            ? `Root cause: ${diag.rootPrerequisite.name} (${diag.rootPrerequisite.masteryScore}%)`
                            : `Direct gap (${diag.targetConcept.masteryScore}%)`}
                        </span>
                      </div>

                      {/* Dependency Chain */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                        {diag.dependencyChain.map((node, i) => (
                          <React.Fragment key={node.conceptId}>
                            <span
                              className={
                                i === 0
                                  ? 'text-amber-600 dark:text-amber-300 font-semibold'
                                  : i === diag.dependencyChain.length - 1
                                    ? 'text-rose-600 dark:text-rose-300 font-semibold'
                                    : 'text-slate-700 dark:text-slate-300'
                              }
                            >
                              {node.name} ({node.masteryScore}%)
                            </span>
                            {i < diag.dependencyChain.length - 1 && (
                              <span className="text-slate-400 dark:text-slate-600">→</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>

                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
                        {diag.primaryEvidence}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        <span className="text-slate-800 dark:text-slate-300 font-medium">Diagnosis: </span>
                        {diag.failureMechanism}
                      </p>
                      <p className="text-xs text-indigo-600 dark:text-indigo-300">
                        <span className="font-medium">Action: </span>
                        {diag.recommendedAction}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => requestAiDiagnosis(diag)}
                        disabled={isLoadingAi}
                        className="px-3.5 py-2 text-xs font-medium bg-slate-50 dark:bg-[#0B101B] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60"
                      >
                        {isLoadingAi ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Brain className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        )}
                        {aiResult ? 'AI Mentor Analysis Ready' : 'AI Mentor Deep Dive'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onJumpToRoadmap(diag.rootPrerequisite.conceptId)}
                        className="px-3.5 py-2 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Fix Prerequisite
                      </button>
                    </div>
                  </div>

                  {aiResult && (
                    <div className="mt-3 p-4 rounded-lg bg-indigo-50/60 dark:bg-[#0B101B] border border-indigo-200 dark:border-indigo-500/30 space-y-3 text-xs">
                      <div className="flex items-center justify-between text-indigo-700 dark:text-indigo-300 font-semibold">
                        <span>AI Mentor Evidence Breakdown</span>
                        <span className="font-mono-num text-slate-500 dark:text-slate-400">
                          Grounded in {diag.targetConcept.attemptedCount} target submissions
                        </span>
                      </div>
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                        {aiResult.rootCauseSummary}
                      </p>
                      <div>
                        <span className="text-slate-600 dark:text-slate-400 font-medium">Missing Mental Model: </span>
                        <span className="text-slate-800 dark:text-slate-200">{aiResult.concreteMentalModel}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 dark:text-slate-400 font-medium block mb-1">
                          Pre-Submission Verification Checklist:
                        </span>
                        <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc list-inside">
                          {aiResult.debuggingChecklist.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="text-emerald-700 dark:text-emerald-300">
                        <span className="font-medium">Next Practice Prescription: </span>
                        {aiResult.nextPracticeAdvice}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
