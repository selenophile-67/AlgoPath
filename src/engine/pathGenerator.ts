import { CONCEPT_GRAPH, CONCEPT_MAP } from '../data/conceptGraph';
import {
  RoadmapProgressRecord,
  RoadmapStep,
  RootCauseDiagnostic,
  SkillProfileSummary,
} from '../types/cp';

/**
 * Module D & E: Adaptive Learning Path Generator & Explainable Recommendation Engine
 * Sequences unmastered concepts respecting prerequisite topology, prioritizing
 * foundational root causes and high-leverage unlocks while skipping mastered topics.
 */
export function generateAdaptiveLearningPath(
  profile: SkillProfileSummary,
  diagnostics: RootCauseDiagnostic[],
  targetRating: number,
  progressMap: Record<string, RoadmapProgressRecord> = {}
): RoadmapStep[] {
  const rootCauseIds = new Set(diagnostics.map((d) => d.rootPrerequisite.conceptId));

  // Compute downstream unlock count for every concept
  const downstreamCount: Record<string, string[]> = {};
  for (const node of CONCEPT_GRAPH) {
    downstreamCount[node.id] = [];
  }
  for (const node of CONCEPT_GRAPH) {
    for (const prereq of node.prerequisites) {
      if (downstreamCount[prereq]) {
        downstreamCount[prereq].push(node.name);
      }
    }
  }

  // Filter out concepts already mastered (>= 80% AND not flagged as a root cause)
  // Also skip ultra-advanced concepts far beyond user's targetRating (+250 buffer) unless practiced
  const candidates = CONCEPT_GRAPH.filter((node) => {
    const metrics = profile.concepts[node.id];
    const progress = progressMap[node.id];
    if (!metrics) return false;
    if (progress?.status === 'mastered' && metrics.masteryScore >= 80) return false;
    if (metrics.masteryScore >= 80 && !rootCauseIds.has(node.id)) return false;
    if (node.difficultyRating > targetRating + 250 && metrics.attemptedCount === 0) return false;
    return true;
  });

  // Topological ordering weighted by root-cause priority and downstream impact
  const selectedIds = new Set(candidates.map((c) => c.id));
  const inDegree: Record<string, number> = {};
  for (const node of candidates) {
    inDegree[node.id] = node.prerequisites.filter((p) => selectedIds.has(p)).length;
  }

  const scoreCandidate = (id: string): number => {
    const node = CONCEPT_MAP[id];
    const metrics = profile.concepts[id];
    const isRootCause = rootCauseIds.has(id) ? 35 : 0;
    const weaknessGap = Math.max(0, 75 - metrics.masteryScore) * 0.7;
    const unlockImpact = (downstreamCount[id]?.length ?? 0) * 10;
    const layerBonus = (5 - node.layer) * 8;
    const practicedBonus = metrics.attemptedCount > 0 ? 12 : 0;
    return Math.round(isRootCause + weaknessGap + unlockImpact + layerBonus + practicedBonus);
  };

  const ordered: typeof candidates = [];
  const remaining = new Set(candidates.map((c) => c.id));

  while (remaining.size > 0) {
    const ready = Array.from(remaining)
      .filter((id) => inDegree[id] === 0)
      .sort((a, b) => scoreCandidate(b) - scoreCandidate(a));

    const nextId =
      ready.length > 0
        ? ready[0]
        : Array.from(remaining).sort((a, b) => scoreCandidate(b) - scoreCandidate(a))[0];

    remaining.delete(nextId);
    ordered.push(CONCEPT_MAP[nextId]);

    for (const node of candidates) {
      if (remaining.has(node.id) && node.prerequisites.includes(nextId)) {
        inDegree[node.id] = Math.max(0, inDegree[node.id] - 1);
      }
    }
  }

  return ordered.slice(0, 8).map((node, idx) => {
    const metrics = profile.concepts[node.id];
    const progress = progressMap[node.id];
    const blockingPrereqs = node.prerequisites
      .filter((pid) => (profile.concepts[pid]?.masteryScore ?? 0) < 58)
      .map((pid) => CONCEPT_MAP[pid]?.name ?? pid);

    const relatedDiagnostic = diagnostics.find(
      (d) => d.rootPrerequisite.conceptId === node.id || d.targetConcept.conceptId === node.id
    );

    let evidenceExplanation: string;
    if (relatedDiagnostic && relatedDiagnostic.rootPrerequisite.conceptId === node.id) {
      evidenceExplanation = `${node.name} is prioritized because ${relatedDiagnostic.primaryEvidence} Fixing this unlocks ${downstreamCount[node.id]?.join(', ') || 'downstream algorithms'}.`;
    } else if (metrics.attemptedCount > 0) {
      evidenceExplanation = `${node.name} is recommended because your accuracy is ${metrics.successRatePct}% across ${metrics.attemptedCount} problems (avg ${metrics.avgAttempts} attempts, ${metrics.avgSolveTimeMin} min), and error logs indicate: ${metrics.primaryFailurePattern}`;
    } else {
      evidenceExplanation = `${node.name} is the next sequential milestone toward your ${targetRating} rating goal—prerequisites are satisfied and it unlocks ${downstreamCount[node.id]?.join(', ') || 'higher-tier problem patterns'}.`;
    }

    const status: RoadmapStep['status'] =
      progress?.status ??
      (metrics.masteryScore >= 78
        ? 'mastered'
        : (progress?.completedProblems?.length ?? 0) > 0 || idx === 0
          ? 'in_progress'
          : 'pending');

    return {
      order: idx + 1,
      concept: node,
      metrics,
      priorityScore: scoreCandidate(node.id),
      status,
      isBlockedByPrereq: blockingPrereqs.length > 0,
      blockingPrereqNames: blockingPrereqs,
      unlockedDownstreamNames: downstreamCount[node.id] || [],
      whyItMatters: node.whyImportant,
      evidenceExplanation,
      completedProblemIds: progress?.completedProblems ?? [],
      assessmentScore: progress?.assessmentScore ?? 0,
      notes: progress?.notes ?? '',
    };
  });
}
