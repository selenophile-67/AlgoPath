export type Verdict = 'AC' | 'WA' | 'TLE' | 'RE' | 'MLE';

export type MasteryTier =
  | 'Grandmaster'
  | 'Legend'
  | 'Master'
  | 'Expert'
  | 'Advanced'
  | 'Intermediate'
  | 'Beginner';

export type PlatformType = 'codeforces' | 'leetcode' | 'atcoder' | 'custom';

export interface LearningResource {
  title: string;
  source: string;
  type: 'guide' | 'article' | 'reference';
  durationMin: number;
  url: string;
}

export interface PracticeProblem {
  id: string;
  title: string;
  platform: 'Codeforces' | 'CSES' | 'AtCoder' | 'USACO';
  rating: number;
  focusSkill: string;
  expectedTimeMin: number;
  url: string;
}

export interface DiagnosticQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ConceptNode {
  id: string;
  name: string;
  shortName: string;
  category:
    | 'Foundations'
    | 'Search & Greedy'
    | 'Dynamic Programming'
    | 'Graphs & Trees'
    | 'Data Structures'
    | 'Math & Strings';
  difficultyRating: number;
  prerequisites: string[];
  relatedConcepts: string[];
  layer: number;
  row: number;
  description: string;
  whyImportant: string;
  completionCriteria: string;
  failureSignals: {
    TLE: string;
    WA: string;
    RE?: string;
    MLE?: string;
  };
  learningResources: LearningResource[];
  recommendedProblems: PracticeProblem[];
  assessmentQuestions: DiagnosticQuestion[];
}

export interface PracticeSubmission {
  id: string;
  problemId: string;
  problemTitle: string;
  conceptId: string;
  rating: number;
  verdict: Verdict;
  attempts: number;
  solveTimeMin: number;
  hintsUsed: number;
  submittedAt: string; // ISO date YYYY-MM-DD
  contestId?: string;
}

export interface ContestRecord {
  contestId: string;
  contestName: string;
  date: string;
  oldRating: number;
  newRating: number;
  rank: number;
  solvedCount: number;
  totalProblems: number;
}

export interface PerformanceSnapshot {
  id: string;
  label: string;
  phase: 'before' | 'after';
  overallScore: number;
  accuracyPct: number;
  avgSolveTimeMin: number;
  avgProblemRating: number;
  avgHints: number;
  contestRating: number;
  topicScores?: Record<string, number>;
  createdAt: string;
}

export interface ProgrammerProfile {
  id: string;
  displayName: string;
  handle: string;
  platform: PlatformType;
  currentRating: number;
  targetRating: number;
  weeklyGoalProblems: number;
  bio: string;
  submissions: PracticeSubmission[];
  contests: ContestRecord[];
  baselineSnapshot: PerformanceSnapshot;
}

export interface ConceptSkillMetrics {
  conceptId: string;
  name: string;
  category: ConceptNode['category'];
  masteryScore: number; // 0-100
  tier: MasteryTier;
  confidencePct: number; // 0-100
  isProvisional: boolean;
  hasRecentActivity: boolean;
  solvedCount: number;
  attemptedCount: number;
  successRatePct: number;
  avgRating: number;
  avgAttempts: number;
  avgSolveTimeMin: number;
  avgHints: number;
  verdictBreakdown: Record<Verdict, number>;
  primaryFailurePattern: string;
  unlockedByPrereqs: boolean;
}

export interface SkillProfileSummary {
  overallScore: number;
  overallTier: MasteryTier;
  overallAccuracyPct: number;
  avgSolveTimeMin: number;
  avgProblemRating: number;
  avgHints: number;
  totalSolved: number;
  totalAttempts: number;
  consistencyStreakDays: number;
  activeDaysLast14: number;
  concepts: Record<string, ConceptSkillMetrics>;
  rankedWeaknesses: ConceptSkillMetrics[];
  rankedStrengths: ConceptSkillMetrics[];
}

export interface RootCauseDiagnostic {
  id: string;
  targetConcept: ConceptSkillMetrics;
  rootPrerequisite: ConceptSkillMetrics;
  dependencyChain: ConceptSkillMetrics[];
  severity: 'Critical' | 'High' | 'Moderate';
  confidencePct: number;
  primaryEvidence: string;
  failureMechanism: string;
  recommendedAction: string;
}

export interface RoadmapStep {
  order: number;
  concept: ConceptNode;
  metrics: ConceptSkillMetrics;
  priorityScore: number;
  status: 'pending' | 'in_progress' | 'mastered';
  isBlockedByPrereq: boolean;
  blockingPrereqNames: string[];
  unlockedDownstreamNames: string[];
  whyItMatters: string;
  evidenceExplanation: string;
  completedProblemIds: string[];
  assessmentScore: number;
  notes: string;
}

export interface RoadmapProgressRecord {
  conceptId: string;
  status: 'pending' | 'in_progress' | 'mastered';
  completedProblems: string[];
  assessmentScore: number;
  notes: string;
}

export interface BeforeAfterComparison {
  before: PerformanceSnapshot;
  after: PerformanceSnapshot;
  accuracyDeltaPct: number;
  solveTimeDeltaMin: number;
  ratingDelta: number;
  hintsDelta: number;
  overallScoreDelta: number;
  contestRatingDelta: number;
  topicDeltas: Array<{
    conceptId: string;
    name: string;
    beforeScore: number;
    afterScore: number;
    delta: number;
  }>;
  weeklyProgress: Array<{
    weekLabel: string;
    solved: number;
    accuracyPct: number;
    avgRating: number;
  }>;
}
