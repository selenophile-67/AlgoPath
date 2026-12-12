import { CONCEPT_GRAPH } from '../data/conceptGraph';
import {
  BeforeAfterComparison,
  PerformanceSnapshot,
  PracticeSubmission,
  SkillProfileSummary,
} from '../types/cp';

/**
 * Module F: Before-and-After Performance Measurement
 */
export function computeBeforeAfterComparison(
  baseline: PerformanceSnapshot,
  currentProfile: SkillProfileSummary,
  submissions: PracticeSubmission[],
  latestContestRating: number,
  customAfterSnapshot?: PerformanceSnapshot | null
): BeforeAfterComparison {
  const after: PerformanceSnapshot = customAfterSnapshot ?? {
    id: 'current-after',
    label: 'Current (Post-Path Progress)',
    phase: 'after',
    overallScore: currentProfile.overallScore,
    accuracyPct: currentProfile.overallAccuracyPct,
    avgSolveTimeMin: currentProfile.avgSolveTimeMin,
    avgProblemRating: currentProfile.avgProblemRating,
    avgHints: currentProfile.avgHints,
    contestRating: latestContestRating,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  const accuracyDeltaPct = Math.round((after.accuracyPct - baseline.accuracyPct) * 10) / 10;
  const solveTimeDeltaMin = Math.round((after.avgSolveTimeMin - baseline.avgSolveTimeMin) * 10) / 10;
  const ratingDelta = Math.round(after.avgProblemRating - baseline.avgProblemRating);
  const hintsDelta = Math.round((after.avgHints - baseline.avgHints) * 10) / 10;
  const overallScoreDelta = Math.round((after.overallScore - baseline.overallScore) * 10) / 10;
  const contestRatingDelta = after.contestRating - baseline.contestRating;

  const baseTopicScores = baseline.topicScores ?? {};
  const topicDeltas = CONCEPT_GRAPH.filter(
    (node) => baseTopicScores[node.id] !== undefined || (currentProfile.concepts[node.id]?.attemptedCount ?? 0) > 0
  )
    .map((node) => {
      const beforeScore = baseTopicScores[node.id] ?? Math.max(15, (currentProfile.concepts[node.id]?.masteryScore ?? 20) - 8);
      const afterScore = currentProfile.concepts[node.id]?.masteryScore ?? beforeScore;
      return {
        conceptId: node.id,
        name: node.shortName,
        beforeScore,
        afterScore,
        delta: Math.round(afterScore - beforeScore),
      };
    })
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 10);

  // Aggregate weekly practice buckets
  const weekBuckets: Record<string, PracticeSubmission[]> = {};
  for (const sub of submissions) {
    const dt = new Date(sub.submittedAt);
    if (Number.isNaN(dt.getTime())) continue;
    // Group by ISO week start (Monday)
    const day = dt.getUTCDay();
    const diff = dt.getUTCDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), diff));
    const key = monday.toISOString().slice(0, 10);
    if (!weekBuckets[key]) weekBuckets[key] = [];
    weekBuckets[key].push(sub);
  }

  const weeklyProgress = Object.entries(weekBuckets)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-8)
    .map(([weekStart, items]) => {
      const solved = items.filter((i) => i.verdict === 'AC').length;
      const accuracyPct = Math.round((solved / items.length) * 100);
      const avgRating = Math.round(items.reduce((acc, i) => acc + i.rating, 0) / items.length);
      return {
        weekLabel: weekStart.slice(5), // MM-DD
        solved,
        accuracyPct,
        avgRating,
      };
    });

  return {
    before: baseline,
    after,
    accuracyDeltaPct,
    solveTimeDeltaMin,
    ratingDelta,
    hintsDelta,
    overallScoreDelta,
    contestRatingDelta,
    topicDeltas,
    weeklyProgress,
  };
}
