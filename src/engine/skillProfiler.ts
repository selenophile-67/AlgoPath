import { CONCEPT_GRAPH } from '../data/conceptGraph';
import {
  ConceptSkillMetrics,
  MasteryTier,
  PracticeSubmission,
  RoadmapProgressRecord,
  SkillProfileSummary,
  Verdict,
} from '../types/cp';

export function getTierFromScore(score: number): MasteryTier {
  if (score >= 95) return 'Grandmaster';
  if (score >= 85) return 'Legend';
  if (score >= 70) return 'Master';
  if (score >= 55) return 'Expert';
  if (score >= 40) return 'Advanced';
  if (score >= 25) return 'Intermediate';
  return 'Beginner';
}

export function getTierColorClasses(tier: MasteryTier): {
  bar: string;
  text: string;
  accent: string;
  hex: string;
  lightHex: string;
} {
  switch (tier) {
    case 'Grandmaster':
      return { bar: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400', accent: 'border-rose-500/40', hex: '#F43F5E', lightHex: '#E11D48' };
    case 'Legend':
      return { bar: 'bg-amber-500 dark:bg-amber-400', text: 'text-amber-600 dark:text-amber-300', accent: 'border-amber-500/40', hex: '#FBBF24', lightHex: '#D97706' };
    case 'Master':
      return { bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', accent: 'border-emerald-500/40', hex: '#10B981', lightHex: '#059669' };
    case 'Expert':
      return { bar: 'bg-blue-500', text: 'text-blue-600 dark:text-blue-400', accent: 'border-blue-500/40', hex: '#3B82F6', lightHex: '#2563EB' };
    case 'Advanced':
      return { bar: 'bg-cyan-500 dark:bg-cyan-400', text: 'text-cyan-700 dark:text-cyan-300', accent: 'border-cyan-500/40', hex: '#22D3EE', lightHex: '#0E7490' };
    case 'Intermediate':
      return { bar: 'bg-indigo-500 dark:bg-indigo-400', text: 'text-indigo-600 dark:text-indigo-300', accent: 'border-indigo-500/40', hex: '#818CF8', lightHex: '#4F46E5' };
    case 'Beginner':
    default:
      return { bar: 'bg-slate-400 dark:bg-slate-500', text: 'text-slate-600 dark:text-slate-400', accent: 'border-slate-400/40', hex: '#64748B', lightHex: '#475569' };
  }
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function computeSkillProfile(
  submissions: PracticeSubmission[],
  targetRating: number,
  roadmapProgress: Record<string, RoadmapProgressRecord> = {}
): SkillProfileSummary {
  const byConcept: Record<string, PracticeSubmission[]> = {};
  for (const node of CONCEPT_GRAPH) {
    byConcept[node.id] = [];
  }
  for (const s of submissions) {
    if (byConcept[s.conceptId]) {
      byConcept[s.conceptId].push(s);
    }
  }

  // First pass: compute raw metrics per concept
  const rawConcepts: Record<string, ConceptSkillMetrics> = {};
  const todayMs = new Date('2026-12-12').getTime();
  const fourteenDaysMs = 14 * 24 * 3600 * 1000;

  for (const node of CONCEPT_GRAPH) {
    const list = byConcept[node.id] || [];
    const progress = roadmapProgress[node.id];
    const attemptedCount = list.length;
    const solvedSubs = list.filter((s) => s.verdict === 'AC');
    const solvedCount = solvedSubs.length;

    const verdicts: Record<Verdict, number> = { AC: 0, WA: 0, TLE: 0, RE: 0, MLE: 0 };
    let totalAttempts = 0;
    let totalTime = 0;
    let totalHints = 0;
    let totalRating = 0;
    let hasRecentActivity = false;

    for (const item of list) {
      verdicts[item.verdict] = (verdicts[item.verdict] || 0) + 1;
      totalAttempts += item.attempts;
      totalTime += item.solveTimeMin;
      totalHints += item.hintsUsed;
      totalRating += item.rating;
      const dt = new Date(item.submittedAt).getTime();
      if (!Number.isNaN(dt) && Math.abs(todayMs - dt) <= fourteenDaysMs) {
        hasRecentActivity = true;
      }
    }

    const successRatePct = attemptedCount > 0 ? Math.round((solvedCount / attemptedCount) * 1000) / 10 : 0;
    const avgAttempts = attemptedCount > 0 ? Math.round((totalAttempts / attemptedCount) * 10) / 10 : 0;
    const avgSolveTimeMin = attemptedCount > 0 ? Math.round(totalTime / attemptedCount) : 0;
    const avgHints = attemptedCount > 0 ? Math.round((totalHints / attemptedCount) * 10) / 10 : 0;
    const avgRating =
      solvedCount > 0
        ? Math.round(solvedSubs.reduce((acc, s) => acc + s.rating, 0) / solvedCount)
        : attemptedCount > 0
          ? Math.round(totalRating / attemptedCount)
          : node.difficultyRating;

    // Algorithmic mastery score:
    // Combines accuracy (50%), attempt efficiency (20%), difficulty coverage vs node rating (20%), solve speed & independence (10%)
    let masteryScore = 0;
    if (attemptedCount === 0) {
      // Unpracticed topics get a low baseline estimate based on roadmap status
      masteryScore = progress?.status === 'mastered' ? 78 : progress?.status === 'in_progress' ? 35 : 18;
    } else {
      const accuracyComponent = (solvedCount / attemptedCount) * 52;
      const attemptEfficiency = clamp(1 - (avgAttempts - 1) / 4.2, 0, 1) * 20;
      const difficultyRatio = clamp(avgRating / Math.max(900, Math.min(targetRating, node.difficultyRating + 150)), 0.5, 1.15);
      const difficultyComponent = clamp((difficultyRatio - 0.45) / 0.7, 0, 1) * 18;
      const independenceComponent = clamp(1 - avgHints / 3.5, 0, 1) * 10;
      const sampleDamping = attemptedCount === 1 ? 0.85 : attemptedCount === 2 ? 0.93 : 1;

      masteryScore = Math.round(
        clamp((accuracyComponent + attemptEfficiency + difficultyComponent + independenceComponent) * sampleDamping, 8, 99)
      );
    }

    // Apply roadmap mastery bonus if user completed the recommended problems + passed assessment
    if (progress) {
      const completedBonus = Math.min(progress.completedProblems.length * 4, 12);
      const assessmentBonus = progress.assessmentScore >= 80 ? 10 : progress.assessmentScore >= 50 ? 4 : 0;
      masteryScore = clamp(Math.round(masteryScore + completedBonus + assessmentBonus), 8, 99);
    }

    const confidencePct = clamp(Math.round((attemptedCount / 5) * 100), 15, 100);
    const isProvisional = attemptedCount < 3;

    // Determine primary failure pattern
    let primaryFailurePattern = 'Consistent execution';
    const failCount = attemptedCount - solvedCount;
    if (attemptedCount === 0) {
      primaryFailurePattern = 'No recorded practice yet';
    } else if (failCount > 0 || avgAttempts >= 2.3) {
      const { TLE, WA, RE, MLE } = verdicts;
      if (TLE >= WA && TLE >= RE && TLE > 0) {
        primaryFailurePattern = node.failureSignals.TLE;
      } else if (RE >= WA && RE > 0) {
        primaryFailurePattern =
          node.failureSignals.RE ?? 'Runtime error / out-of-bounds state indexing';
      } else if (MLE > 0) {
        primaryFailurePattern =
          node.failureSignals.MLE ?? 'Memory limit exceeded from unrolled state tables';
      } else if (WA > 0) {
        primaryFailurePattern = node.failureSignals.WA;
      } else {
        primaryFailurePattern = `High retry rate (${avgAttempts} attempts/problem) before AC`;
      }
    }

    rawConcepts[node.id] = {
      conceptId: node.id,
      name: node.name,
      category: node.category,
      masteryScore,
      tier: getTierFromScore(masteryScore),
      confidencePct,
      isProvisional,
      hasRecentActivity,
      solvedCount,
      attemptedCount,
      successRatePct,
      avgRating,
      avgAttempts,
      avgSolveTimeMin,
      avgHints,
      verdictBreakdown: verdicts,
      primaryFailurePattern,
      unlockedByPrereqs: true,
    };
  }

  // Second pass: check prerequisite readiness
  for (const node of CONCEPT_GRAPH) {
    const prereqsMet = node.prerequisites.every((pid) => (rawConcepts[pid]?.masteryScore ?? 0) >= 58);
    rawConcepts[node.id].unlockedByPrereqs = prereqsMet;
  }

  const allMetrics = Object.values(rawConcepts);
  const practiced = allMetrics.filter((m) => m.attemptedCount > 0);

  // Overall score: weighted average favoring core + practiced topics
  const overallScore =
    practiced.length > 0
      ? Math.round(
          (practiced.reduce((acc, m) => acc + m.masteryScore, 0) / practiced.length) * 10
        ) / 10
      : 20;

  const totalAttempts = submissions.length;
  const totalSolved = submissions.filter((s) => s.verdict === 'AC').length;
  const overallAccuracyPct =
    totalAttempts > 0 ? Math.round((totalSolved / totalAttempts) * 1000) / 10 : 0;
  const avgSolveTimeMin =
    totalAttempts > 0
      ? Math.round((submissions.reduce((a, s) => a + s.solveTimeMin, 0) / totalAttempts) * 10) / 10
      : 0;
  const avgProblemRating =
    totalAttempts > 0
      ? Math.round(submissions.reduce((a, s) => a + s.rating, 0) / totalAttempts)
      : 1000;
  const avgHints =
    totalAttempts > 0
      ? Math.round((submissions.reduce((a, s) => a + s.hintsUsed, 0) / totalAttempts) * 10) / 10
      : 0;

  // Calculate active days & consistency streak
  const uniqueDates = Array.from(new Set(submissions.map((s) => s.submittedAt))).sort();
  const activeDaysLast14 = uniqueDates.filter((d) => {
    const dt = new Date(d).getTime();
    return !Number.isNaN(dt) && Math.abs(todayMs - dt) <= fourteenDaysMs;
  }).length;

  const consistencyStreakDays = Math.min(uniqueDates.length, Math.max(activeDaysLast14, 1));

  const rankedWeaknesses = [...allMetrics]
    .filter((m) => m.attemptedCount > 0 || !m.unlockedByPrereqs)
    .sort((a, b) => a.masteryScore - b.masteryScore);

  const rankedStrengths = [...allMetrics]
    .filter((m) => m.attemptedCount > 0)
    .sort((a, b) => b.masteryScore - a.masteryScore);

  return {
    overallScore,
    overallTier: getTierFromScore(overallScore),
    overallAccuracyPct,
    avgSolveTimeMin,
    avgProblemRating,
    avgHints,
    totalSolved,
    totalAttempts,
    consistencyStreakDays,
    activeDaysLast14,
    concepts: rawConcepts,
    rankedWeaknesses,
    rankedStrengths,
  };
}
