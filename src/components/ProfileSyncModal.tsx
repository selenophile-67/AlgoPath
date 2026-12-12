import React, { useState } from 'react';
import { Loader2, RefreshCw, UserPlus, X } from 'lucide-react';
import { mapCodeforcesTagToConceptId, PROGRAMMER_PRESETS } from '../data/presets';
import { PracticeSubmission, ProgrammerProfile } from '../types/cp';

interface ProfileSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: ProgrammerProfile;
  onSelectPreset: (preset: ProgrammerProfile) => void;
  onCreateOrSyncProfile: (profile: ProgrammerProfile) => void;
}

export const ProfileSyncModal: React.FC<ProfileSyncModalProps> = ({
  isOpen,
  onClose,
  activeProfile,
  onSelectPreset,
  onCreateOrSyncProfile,
}) => {
  const [cfHandle, setCfHandle] = useState('tourist');
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [customName, setCustomName] = useState(activeProfile.displayName);
  const [customHandle, setCustomHandle] = useState(activeProfile.handle);
  const [customRating, setCustomRating] = useState(activeProfile.currentRating);
  const [customTarget, setCustomTarget] = useState(activeProfile.targetRating);

  if (!isOpen) return null;

  async function handleCodeforcesSync(e: React.FormEvent) {
    e.preventDefault();
    if (!cfHandle.trim()) return;
    setSyncing(true);
    setSyncError(null);
    try {
      const res = await fetch(`/api/codeforces/sync?handle=${encodeURIComponent(cfHandle.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Codeforces sync failed.');
      }

      const mappedSubs: PracticeSubmission[] = (data.problems ?? []).map(
        (p: {
          id: string;
          problemId: string;
          problemTitle: string;
          tags: string[];
          rating: number;
          attempts: number;
          hasAC: boolean;
          lastVerdict: string;
          submittedAt: string;
        }) => ({
          id: p.id,
          problemId: p.problemId,
          problemTitle: p.problemTitle,
          conceptId: mapCodeforcesTagToConceptId(p.tags ?? [], p.rating ?? 1200),
          rating: p.rating ?? 1200,
          verdict: p.hasAC ? 'AC' : (p.lastVerdict as PracticeSubmission['verdict']) || 'WA',
          attempts: p.attempts ?? 1,
          solveTimeMin: p.hasAC ? Math.min(55, 10 + (p.attempts ?? 1) * 7) : 42,
          hintsUsed: (p.attempts ?? 1) > 2 ? 1 : 0,
          submittedAt: p.submittedAt,
        })
      );

      const currentRating = data.user?.rating ?? 1400;
      const acCount = mappedSubs.filter((s) => s.verdict === 'AC').length;
      const accPct = mappedSubs.length > 0 ? Math.round((acCount / mappedSubs.length) * 1000) / 10 : 50;

      const syncedProfile: ProgrammerProfile = {
        id: `cf-${data.user.handle}`,
        displayName: data.user.handle,
        handle: data.user.handle,
        platform: 'codeforces',
        currentRating,
        targetRating: Math.min(3500, currentRating + 300),
        weeklyGoalProblems: 12,
        bio: `Live synced Codeforces profile (${data.user.rank ?? 'rated'}). Analyzed ${mappedSubs.length} recent problem clusters.`,
        submissions: mappedSubs,
        contests: data.contests ?? [],
        baselineSnapshot: {
          id: `base-cf-${data.user.handle}`,
          label: 'Initial Sync Baseline',
          phase: 'before',
          overallScore: Math.max(25, Math.min(85, Math.round(accPct - 6))),
          accuracyPct: Math.max(20, accPct - 7),
          avgSolveTimeMin: 31.5,
          avgProblemRating: Math.max(900, currentRating - 220),
          avgHints: 1.5,
          contestRating: data.contests?.[0]?.oldRating ?? Math.max(800, currentRating - 120),
          createdAt: new Date().toISOString().slice(0, 10),
        },
      };

      onCreateOrSyncProfile(syncedProfile);
      onClose();
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to sync Codeforces handle.');
    } finally {
      setSyncing(false);
    }
  }

  function handleSaveCustom(e: React.FormEvent) {
    e.preventDefault();
    onCreateOrSyncProfile({
      ...activeProfile,
      displayName: customName.trim() || activeProfile.displayName,
      handle: customHandle.trim() || activeProfile.handle,
      currentRating: Number(customRating),
      targetRating: Number(customTarget),
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl max-w-2xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Programmer Profile & Platform Sync</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Switch sample cohorts, sync a live Codeforces handle, or calibrate your rating target
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Codeforces Sync */}
        <form
          onSubmit={handleCodeforcesSync}
          className="p-4 rounded-lg bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Live Codeforces API Sync
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={cfHandle}
              onChange={(e) => setCfHandle(e.target.value)}
              placeholder="Enter Codeforces handle (e.g. tourist, Benq)"
              className="flex-1 bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={syncing}
              className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {syncing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              Sync Handle
            </button>
          </div>
          {syncError && <p className="text-xs text-rose-600 dark:text-rose-400">{syncError}</p>}
        </form>

        {/* Curated Programmer Cohorts */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Sample Programmer Profiles (Multi-Week Practice Telemetry)
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {PROGRAMMER_PRESETS.map((preset) => {
              const isSelected = preset.id === activeProfile.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onSelectPreset(preset);
                    onClose();
                  }}
                  className={`text-left p-3.5 rounded-lg border transition-colors ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-[#1D1B3A] border-indigo-500'
                      : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <span>
                      {preset.displayName} · <span className="font-mono-num text-slate-500 dark:text-slate-400">@{preset.handle}</span>
                    </span>
                    <span className="font-mono-num text-xs text-indigo-600 dark:text-indigo-300">
                      {preset.currentRating} → {preset.targetRating}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{preset.bio}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Profile Calibration */}
        <form onSubmit={handleSaveCustom} className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
            <UserPlus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            Customize Active Profile & Target Rating
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Display Name</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Handle</label>
              <input
                type="text"
                value={customHandle}
                onChange={(e) => setCustomHandle(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Current Rating</label>
              <input
                type="number"
                value={customRating}
                onChange={(e) => setCustomRating(Number(e.target.value))}
                className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono-num text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Target Rating</label>
              <input
                type="number"
                value={customTarget}
                onChange={(e) => setCustomTarget(Number(e.target.value))}
                className="w-full bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono-num text-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors"
            >
              Save Profile Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
