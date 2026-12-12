import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { CONCEPT_GRAPH, CONCEPT_MAP } from '../data/conceptGraph';
import { PracticeSubmission, Verdict } from '../types/cp';

interface PracticeLogViewProps {
  submissions: PracticeSubmission[];
  onAddSubmission: (sub: Omit<PracticeSubmission, 'id'>) => void;
}

const VERDICTS: Array<'All' | Verdict> = ['All', 'AC', 'WA', 'TLE', 'RE', 'MLE'];

export const PracticeLogView: React.FC<PracticeLogViewProps> = ({
  submissions,
  onAddSubmission,
}) => {
  const [search, setSearch] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<'All' | Verdict>('All');
  const [showAddForm, setShowAddForm] = useState(false);

  const [problemId, setProblemId] = useState('CF-1920C');
  const [problemTitle, setProblemTitle] = useState('Partitioning the Array');
  const [conceptId, setConceptId] = useState('dp_states');
  const [rating, setRating] = useState(1400);
  const [verdict, setVerdict] = useState<Verdict>('AC');
  const [attempts, setAttempts] = useState(1);
  const [solveTimeMin, setSolveTimeMin] = useState(22);
  const [hintsUsed, setHintsUsed] = useState(0);

  const filtered = useMemo(() => {
    return submissions
      .filter((s) => {
        if (verdictFilter !== 'All' && s.verdict !== verdictFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const cName = CONCEPT_MAP[s.conceptId]?.name.toLowerCase() ?? '';
          return (
            s.problemId.toLowerCase().includes(q) ||
            s.problemTitle.toLowerCase().includes(q) ||
            cName.includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [submissions, verdictFilter, search]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!problemId.trim() || !problemTitle.trim()) return;
    onAddSubmission({
      problemId: problemId.trim(),
      problemTitle: problemTitle.trim(),
      conceptId,
      rating: Number(rating),
      verdict,
      attempts: Number(attempts),
      solveTimeMin: Number(solveTimeMin),
      hintsUsed: Number(hintsUsed),
      submittedAt: new Date().toISOString().slice(0, 10),
    });
    setShowAddForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Practice & Submission History</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {submissions.length} logged attempts · Adding new attempts updates skill scores and roadmap priority immediately
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Close Form' : 'Log Practice Attempt'}
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#111827] border border-indigo-300 dark:border-indigo-500/40 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Problem ID</label>
            <input
              type="text"
              value={problemId}
              onChange={(e) => setProblemId(e.target.value)}
              required
              className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Problem Title</label>
            <input
              type="text"
              value={problemTitle}
              onChange={(e) => setProblemTitle(e.target.value)}
              required
              className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Concept</label>
            <select
              value={conceptId}
              onChange={(e) => setConceptId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            >
              {CONCEPT_GRAPH.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Verdict</label>
            <select
              value={verdict}
              onChange={(e) => setVerdict(e.target.value as Verdict)}
              className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="AC">AC (Accepted)</option>
              <option value="WA">WA (Wrong Answer)</option>
              <option value="TLE">TLE (Time Limit)</option>
              <option value="RE">RE (Runtime Error)</option>
              <option value="MLE">MLE (Memory Limit)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Difficulty Rating</label>
            <input
              type="number"
              min={800}
              max={3500}
              step={100}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs font-mono-num text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Attempts</label>
            <input
              type="number"
              min={1}
              max={50}
              value={attempts}
              onChange={(e) => setAttempts(Number(e.target.value))}
              className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs font-mono-num text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Solve Time (min)</label>
            <input
              type="number"
              min={1}
              max={300}
              value={solveTimeMin}
              onChange={(e) => setSolveTimeMin(Number(e.target.value))}
              className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs font-mono-num text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Hints Used</label>
              <input
                type="number"
                min={0}
                max={10}
                value={hintsUsed}
                onChange={(e) => setHintsUsed(Number(e.target.value))}
                className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs font-mono-num text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Save Entry
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problem or concept..."
              className="bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 w-64"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg">
            {VERDICTS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVerdictFilter(v)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  verdictFilter === v
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* High-Density Data Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#0D1322]">
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Problem</th>
                <th className="py-2.5 px-4">Concept</th>
                <th className="py-2.5 px-4 text-right">Rating</th>
                <th className="py-2.5 px-4 text-right">Verdict</th>
                <th className="py-2.5 px-4 text-right">Attempts</th>
                <th className="py-2.5 px-4 text-right">Time</th>
                <th className="py-2.5 px-4 text-right">Hints</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/70 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    No submissions match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const verdictColor =
                    row.verdict === 'AC'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : row.verdict === 'TLE'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-rose-600 dark:text-rose-400';
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50 dark:hover:bg-[#161F33] transition-colors h-10"
                    >
                      <td className="px-4 font-mono-num text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {row.submittedAt}
                      </td>
                      <td className="px-4 text-slate-900 dark:text-slate-100 font-medium">
                        <span className="font-mono-num text-slate-500 dark:text-slate-400 mr-2">{row.problemId}</span>
                        {row.problemTitle}
                      </td>
                      <td className="px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {CONCEPT_MAP[row.conceptId]?.name ?? row.conceptId}
                      </td>
                      <td className="px-4 text-right font-mono-num text-slate-800 dark:text-slate-200">
                        {row.rating}
                      </td>
                      <td className={`px-4 text-right font-mono-num font-semibold ${verdictColor}`}>
                        {row.verdict}
                      </td>
                      <td className="px-4 text-right font-mono-num text-slate-700 dark:text-slate-300">
                        {row.attempts}
                      </td>
                      <td className="px-4 text-right font-mono-num text-slate-700 dark:text-slate-300">
                        {row.solveTimeMin}m
                      </td>
                      <td className="px-4 text-right font-mono-num text-slate-500 dark:text-slate-400">
                        {row.hintsUsed}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
