import React from 'react';
import { ArrowDownRight, ArrowUpRight, BookmarkCheck, Sparkles } from 'lucide-react';
import { BeforeAfterComparison, ContestRecord } from '../types/cp';

interface BeforeAfterAnalyticsViewProps {
  comparison: BeforeAfterComparison;
  contests: ContestRecord[];
  theme: 'light' | 'dark';
  onRecordCheckpoint: () => void;
  onSimulateGuidedPractice: () => void;
}

export const BeforeAfterAnalyticsView: React.FC<BeforeAfterAnalyticsViewProps> = ({
  comparison,
  contests,
  theme,
  onRecordCheckpoint,
  onSimulateGuidedPractice,
}) => {
  const isDark = theme === 'dark';
  const { before, after } = comparison;

  const kpis = [
    {
      label: 'Solve Accuracy',
      before: `${before.accuracyPct}%`,
      after: `${after.accuracyPct}%`,
      delta: `${comparison.accuracyDeltaPct >= 0 ? '+' : ''}${comparison.accuracyDeltaPct}%`,
      positive: comparison.accuracyDeltaPct >= 0,
    },
    {
      label: 'Avg Solve Time',
      before: `${before.avgSolveTimeMin}m`,
      after: `${after.avgSolveTimeMin}m`,
      delta: `${comparison.solveTimeDeltaMin > 0 ? '+' : ''}${comparison.solveTimeDeltaMin}m`,
      positive: comparison.solveTimeDeltaMin <= 0,
    },
    {
      label: 'Avg Problem Rating',
      before: `${before.avgProblemRating}`,
      after: `${after.avgProblemRating}`,
      delta: `${comparison.ratingDelta >= 0 ? '+' : ''}${comparison.ratingDelta}`,
      positive: comparison.ratingDelta >= 0,
    },
    {
      label: 'Hints Per Problem',
      before: `${before.avgHints}`,
      after: `${after.avgHints}`,
      delta: `${comparison.hintsDelta > 0 ? '+' : ''}${comparison.hintsDelta}`,
      positive: comparison.hintsDelta <= 0,
    },
    {
      label: 'Overall Skill Score',
      before: `${before.overallScore}%`,
      after: `${after.overallScore}%`,
      delta: `${comparison.overallScoreDelta >= 0 ? '+' : ''}${comparison.overallScoreDelta}%`,
      positive: comparison.overallScoreDelta >= 0,
    },
    {
      label: 'Contest Rating',
      before: `${before.contestRating}`,
      after: `${after.contestRating}`,
      delta: `${comparison.contestRatingDelta >= 0 ? '+' : ''}${comparison.contestRatingDelta}`,
      positive: comparison.contestRatingDelta >= 0,
    },
  ];

  // Contest Rating SVG Line Chart Geometry
  const chartW = 540;
  const chartH = 210;
  const padX = 44;
  const padY = 24;
  const ratingValues = contests.length > 0 ? contests.map((c) => c.newRating) : [before.contestRating, after.contestRating];
  const minR = Math.min(...ratingValues) - 60;
  const maxR = Math.max(...ratingValues) + 60;
  const rRange = Math.max(100, maxR - minR);

  const ratingPoints = contests.map((c, idx) => {
    const x =
      contests.length === 1
        ? chartW / 2
        : padX + (idx / (contests.length - 1)) * (chartW - padX * 2);
    const y = padY + (1 - (c.newRating - minR) / rRange) * (chartH - padY * 2);
    return { x, y, contest: c };
  });

  const linePath = ratingPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-6">
      {/* Header + Actions */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Before & After Performance Analytics</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Measuring accuracy, solving speed, difficulty progression, and rating lift after following adaptive recommendations
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onSimulateGuidedPractice}
            className="px-3.5 py-2 text-xs font-medium bg-slate-50 dark:bg-[#0B101B] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            Simulate Guided Week Practice
          </button>
          <button
            type="button"
            onClick={onRecordCheckpoint}
            className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            Record Snapshot
          </button>
        </div>
      </div>

      {/* 6-Card Delta Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((item) => (
          <div
            key={item.label}
            className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-2"
          >
            <span className="text-xs text-slate-500 dark:text-slate-400">{item.label}</span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xl font-bold font-mono-num text-slate-900 dark:text-white">{item.after}</span>
              <span
                className={`text-xs font-mono-num font-semibold flex items-center gap-0.5 ${
                  item.positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {item.positive ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                )}
                {item.delta}
              </span>
            </div>
            <span className="text-[11px] font-mono-num text-slate-500">
              Before: {item.before}
            </span>
          </div>
        ))}
      </section>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Topic-Wise Mastery Before vs After */}
        <section className="xl:col-span-7 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Topic-Wise Mastery Delta</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Baseline proficiency vs current mastery across key concepts
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 shrink-0">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-400 dark:bg-slate-600 inline-block" /> Before
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" /> After
              </span>
            </div>
          </div>

          <div className="space-y-3.5">
            {comparison.topicDeltas.map((t) => (
              <div key={t.conceptId} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-800 dark:text-slate-200 font-medium">{t.name}</span>
                  <div className="font-mono-num flex items-center gap-2">
                    <span className="text-slate-500 dark:text-slate-400">{t.beforeScore}%</span>
                    <span className="text-slate-400 dark:text-slate-600">→</span>
                    <span className="text-slate-900 dark:text-white font-semibold">{t.afterScore}%</span>
                    <span
                      className={
                        t.delta >= 0
                          ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                          : 'text-rose-600 dark:text-rose-400 font-semibold'
                      }
                    >
                      ({t.delta >= 0 ? `+${t.delta}` : t.delta}%)
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-[#0B101B] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-400 dark:bg-slate-600 rounded-full"
                      style={{ width: `${t.beforeScore}%` }}
                    />
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-[#0B101B] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                      style={{ width: `${t.afterScore}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contest Rating & Weekly Cadence */}
        <div className="xl:col-span-5 space-y-6">
          {/* Contest Rating Progression */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Contest Rating Progression</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Official rated round trajectory
              </p>
            </div>

            {contests.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
                No rated contests recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto">
                  {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                    const y = padY + t * (chartH - padY * 2);
                    const val = Math.round(maxR - t * rRange);
                    return (
                      <g key={t}>
                        <line
                          x1={padX}
                          y1={y}
                          x2={chartW - padX}
                          y2={y}
                          stroke={isDark ? '#1E293B' : '#E2E8F0'}
                          strokeDasharray="3 3"
                        />
                        <text
                          x={padX - 8}
                          y={y + 4}
                          textAnchor="end"
                          fill={isDark ? '#64748B' : '#64748B'}
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  <path
                    d={linePath}
                    fill="none"
                    stroke={isDark ? '#6366F1' : '#4F46E5'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {ratingPoints.map((pt) => (
                    <g key={pt.contest.contestId}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={4.5}
                        fill={isDark ? '#0B101B' : '#FFFFFF'}
                        stroke={isDark ? '#818CF8' : '#4F46E5'}
                        strokeWidth={2.5}
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 10}
                        textAnchor="middle"
                        fill={isDark ? '#E2E8F0' : '#0F172A'}
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {pt.contest.newRating}
                      </text>
                      <text
                        x={pt.x}
                        y={chartH - 4}
                        textAnchor="middle"
                        fill="#64748B"
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {pt.contest.date.slice(5)}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            )}
          </section>

          {/* Weekly Progress Tracker */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">Weekly Practice Tracker</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Problems solved and weekly solve accuracy
              </p>
            </div>

            <div className="space-y-2.5">
              {comparison.weeklyProgress.map((wk) => (
                <div
                  key={wk.weekLabel}
                  className="flex items-center justify-between gap-3 text-xs py-1.5 border-b border-slate-200/80 dark:border-slate-800/60 last:border-0"
                >
                  <span className="font-mono-num text-slate-500 dark:text-slate-400 w-16 shrink-0">
                    Wk {wk.weekLabel}
                  </span>
                  <div className="flex-1 h-2 bg-slate-100 dark:bg-[#0B101B] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${Math.min(100, wk.accuracyPct)}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-slate-800 dark:text-slate-200 w-28 text-right shrink-0">
                    {wk.solved} AC · {wk.accuracyPct}%
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
