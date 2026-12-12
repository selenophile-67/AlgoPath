import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  BarChart3,
  Crosshair,
  GitBranch,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map as MapIcon,
  Menu,
  Moon,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { BeforeAfterAnalyticsView } from './components/BeforeAfterAnalyticsView';
import { DependencyGraphView } from './components/DependencyGraphView';
import { LearningRoadmapView } from './components/LearningRoadmapView';
import { MasteryOverview } from './components/MasteryOverview';
import { PracticeLogView } from './components/PracticeLogView';
import { ProfileSyncModal } from './components/ProfileSyncModal';
import { TargetedPracticeView } from './components/TargetedPracticeView';
import { PROGRAMMER_PRESETS } from './data/presets';
import { computeBeforeAfterComparison } from './engine/analyticsEngine';
import { generateAdaptiveLearningPath } from './engine/pathGenerator';
import { detectMissingPrerequisites } from './engine/prerequisiteDetector';
import { computeSkillProfile } from './engine/skillProfiler';
import { auth, googleProvider } from './firebase';
import {
  addUserSubmission,
  loadRoadmapProgress,
  loadSnapshots,
  loadUserProfile,
  loadUserSubmissions,
  saveRoadmapProgress,
  saveSnapshot,
  saveUserProfile,
  seedStarterSubmissionsBatch,
} from './services/firestoreService';
import {
  PerformanceSnapshot,
  PracticeProblem,
  PracticeSubmission,
  ProgrammerProfile,
  RoadmapProgressRecord,
} from './types/cp';

type ActiveTab = 'overview' | 'graph' | 'roadmap' | 'practice' | 'analytics' | 'log';
type ThemeMode = 'light' | 'dark';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Skill Mastery', icon: LayoutDashboard },
  { id: 'graph', label: 'Dependency Graph', icon: GitBranch },
  { id: 'roadmap', label: 'Learning Roadmap', icon: MapIcon },
  { id: 'practice', label: 'Weak-Topic Practice', icon: Crosshair },
  { id: 'analytics', label: 'Before & After', icon: BarChart3 },
  { id: 'log', label: 'Practice Log', icon: History },
];

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('algopath-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage access issues
    }
    return 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('algopath-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeProfile, setActiveProfile] = useState<ProgrammerProfile>(PROGRAMMER_PRESETS[0]);
  const [roadmapProgress, setRoadmapProgress] = useState<Record<string, RoadmapProgressRecord>>({});
  const [afterSnapshot, setAfterSnapshot] = useState<PerformanceSnapshot | null>(null);

  const [graphFocusId, setGraphFocusId] = useState<string | null>(null);
  const [roadmapFocusId, setRoadmapFocusId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Subscribe to Firebase Auth & hydrate Firestore user state when signed in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) return;

      try {
        let stored = await loadUserProfile(user.uid);
        if (!stored) {
          const starter = PROGRAMMER_PRESETS[0];
          stored = {
            uid: user.uid,
            displayName: user.displayName || starter.displayName,
            email: user.email || '',
            handle: starter.handle,
            platform: starter.platform,
            currentRating: starter.currentRating,
            targetRating: starter.targetRating,
            activePresetId: starter.id,
          };
          await saveUserProfile(stored, true);
          await seedStarterSubmissionsBatch(user.uid, starter.submissions.slice(0, 10));
        }

        const presetMatch =
          PROGRAMMER_PRESETS.find((p) => p.id === stored!.activePresetId) ?? PROGRAMMER_PRESETS[0];

        const [cloudSubs, cloudProgress, cloudSnapshots] = await Promise.all([
          loadUserSubmissions(user.uid),
          loadRoadmapProgress(user.uid),
          loadSnapshots(user.uid),
        ]);

        const existingIds = new Set(cloudSubs.map((s) => s.id));
        const mergedSubs = [
          ...cloudSubs,
          ...presetMatch.submissions.filter((s) => !existingIds.has(s.id)),
        ];

        setActiveProfile({
          ...presetMatch,
          displayName: stored.displayName,
          handle: stored.handle,
          platform: stored.platform,
          currentRating: stored.currentRating,
          targetRating: stored.targetRating,
          submissions: mergedSubs,
        });
        setRoadmapProgress(cloudProgress);

        const latestAfter = cloudSnapshots.find((s) => s.phase === 'after') ?? null;
        if (latestAfter) setAfterSnapshot(latestAfter);
      } catch (err) {
        console.error('Failed to hydrate user data:', err);
      }
    });
    return unsub;
  }, []);

  const skillSummary = useMemo(
    () =>
      computeSkillProfile(
        activeProfile.submissions,
        activeProfile.targetRating,
        roadmapProgress
      ),
    [activeProfile.submissions, activeProfile.targetRating, roadmapProgress]
  );

  const diagnostics = useMemo(
    () => detectMissingPrerequisites(skillSummary),
    [skillSummary]
  );

  const roadmapSteps = useMemo(
    () =>
      generateAdaptiveLearningPath(
        skillSummary,
        diagnostics,
        activeProfile.targetRating,
        roadmapProgress
      ),
    [skillSummary, diagnostics, activeProfile.targetRating, roadmapProgress]
  );

  const latestContestRating =
    activeProfile.contests[activeProfile.contests.length - 1]?.newRating ??
    activeProfile.currentRating;

  const beforeAfterComparison = useMemo(
    () =>
      computeBeforeAfterComparison(
        activeProfile.baselineSnapshot,
        skillSummary,
        activeProfile.submissions,
        latestContestRating,
        afterSnapshot
      ),
    [
      activeProfile.baselineSnapshot,
      skillSummary,
      activeProfile.submissions,
      latestContestRating,
      afterSnapshot,
    ]
  );

  async function handleGoogleSignIn() {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In was cancelled or blocked.');
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    setRoadmapProgress({});
    setAfterSnapshot(null);
  }

  function showToast(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  }

  async function handleAddSubmission(subInput: Omit<PracticeSubmission, 'id'>) {
    const newSub: PracticeSubmission = {
      ...subInput,
      id: `sub_${Date.now()}`,
    };
    setActiveProfile((prev) => ({
      ...prev,
      submissions: [newSub, ...prev.submissions],
    }));
    setAfterSnapshot(null);
    showToast(`Logged ${newSub.problemId} (${newSub.verdict}) and updated skill profile.`);

    if (authReady && authUser) {
      await addUserSubmission(authUser.uid, newSub);
    }
  }

  async function handleLogPracticeProblem(problem: PracticeProblem, conceptId: string) {
    const newSub: PracticeSubmission = {
      id: `rm_${problem.id}_${Date.now()}`,
      problemId: problem.id,
      problemTitle: problem.title,
      conceptId,
      rating: problem.rating,
      verdict: 'AC',
      attempts: 1,
      solveTimeMin: problem.expectedTimeMin,
      hintsUsed: 0,
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    setActiveProfile((prev) => ({
      ...prev,
      submissions: [newSub, ...prev.submissions],
    }));
    setAfterSnapshot(null);
    showToast(`Marked ${problem.title} solved — mastery score recalculated.`);

    if (authReady && authUser) {
      await addUserSubmission(authUser.uid, newSub);
    }
  }

  async function handleSaveProgress(record: RoadmapProgressRecord) {
    setRoadmapProgress((prev) => ({
      ...prev,
      [record.conceptId]: record,
    }));
    setAfterSnapshot(null);

    if (authReady && authUser) {
      await saveRoadmapProgress(authUser.uid, record);
    }
  }

  async function handleRecordCheckpoint() {
    const snap: PerformanceSnapshot = {
      id: `after_${Date.now()}`,
      label: `Post-Path Checkpoint (${new Date().toISOString().slice(5, 10)})`,
      phase: 'after',
      overallScore: skillSummary.overallScore,
      accuracyPct: skillSummary.overallAccuracyPct,
      avgSolveTimeMin: skillSummary.avgSolveTimeMin,
      avgProblemRating: skillSummary.avgProblemRating,
      avgHints: skillSummary.avgHints,
      contestRating: latestContestRating + 28,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setAfterSnapshot(snap);
    showToast('Recorded post-path performance snapshot.');

    if (authReady && authUser) {
      await saveSnapshot(authUser.uid, snap);
    }
  }

  function handleSimulateGuidedPractice() {
    const topSteps = roadmapSteps.slice(0, 2);
    if (topSteps.length === 0) return;

    const today = new Date().toISOString().slice(0, 10);
    const simulatedSubs: PracticeSubmission[] = [];
    for (const step of topSteps) {
      for (const prob of step.concept.recommendedProblems.slice(0, 2)) {
        simulatedSubs.push({
          id: `sim_${prob.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          problemId: prob.id,
          problemTitle: prob.title,
          conceptId: step.concept.id,
          rating: prob.rating + 100,
          verdict: 'AC',
          attempts: 1,
          solveTimeMin: Math.max(10, prob.expectedTimeMin - 4),
          hintsUsed: 0,
          submittedAt: today,
        });
      }
    }

    setActiveProfile((prev) => ({
      ...prev,
      currentRating: prev.currentRating + 45,
      contests: [
        ...prev.contests,
        {
          contestId: `CF-SIM-${prev.contests.length + 1}`,
          contestName: 'Post-Path Rated Round',
          date: today,
          oldRating: latestContestRating,
          newRating: latestContestRating + 45,
          rank: 890,
          solvedCount: 5,
          totalProblems: 6,
        },
      ],
      submissions: [...simulatedSubs, ...prev.submissions],
    }));
    setAfterSnapshot(null);
    showToast(`Added ${simulatedSubs.length} guided solves on weak prerequisites — check Before & After deltas.`);
  }

  async function handleSelectPreset(preset: ProgrammerProfile) {
    setActiveProfile(preset);
    setRoadmapProgress({});
    setAfterSnapshot(null);
    showToast(`Loaded profile: ${preset.displayName} (@${preset.handle})`);

    if (authReady && authUser) {
      await saveUserProfile(
        {
          uid: authUser.uid,
          displayName: preset.displayName,
          email: authUser.email || '',
          handle: preset.handle,
          platform: preset.platform,
          currentRating: preset.currentRating,
          targetRating: preset.targetRating,
          activePresetId: preset.id,
        },
        false
      );
    }
  }

  async function handleCreateOrSyncProfile(updated: ProgrammerProfile) {
    setActiveProfile(updated);
    setRoadmapProgress({});
    setAfterSnapshot(null);
    showToast(`Profile active: ${updated.displayName} (@${updated.handle})`);

    if (authReady && authUser) {
      await saveUserProfile(
        {
          uid: authUser.uid,
          displayName: updated.displayName,
          email: authUser.email || '',
          handle: updated.handle,
          platform: updated.platform,
          currentRating: updated.currentRating,
          targetRating: updated.targetRating,
          activePresetId: updated.id,
        },
        false
      );
    }
  }

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Skill Mastery';

  const ThemeSwitcher = () => (
    <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg">
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-label="Switch to light theme"
        className={`flex-1 py-1.5 px-2.5 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
          theme === 'light'
            ? 'bg-white text-slate-900 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
        Light
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-label="Switch to dark theme"
        className={`flex-1 py-1.5 px-2.5 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
          theme === 'dark'
            ? 'bg-indigo-600 text-white'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
        Dark
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B101B] text-slate-900 dark:text-slate-100 flex transition-colors">
      {/* Left Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0D1322]">
        <div className="h-16 px-6 flex items-center border-b border-slate-200 dark:border-slate-800/90">
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white font-display whitespace-nowrap shrink-0">
            AlgoPath
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-indigo-50 dark:bg-indigo-600/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Theme Switcher + Programmer Snapshot + Cloud Account */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800/90 space-y-3">
          <ThemeSwitcher />

          <div className="text-xs space-y-1 pt-1">
            <div className="font-semibold text-slate-900 dark:text-white truncate">{activeProfile.displayName}</div>
            <div className="font-mono-num text-slate-500 dark:text-slate-400 truncate">
              @{activeProfile.handle} · {activeProfile.currentRating} → {activeProfile.targetRating}
            </div>
          </div>

          {authError && <p className="text-[11px] text-rose-600 dark:text-rose-400">{authError}</p>}

          {authUser ? (
            <div className="space-y-2">
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 truncate">
                Synced · {authUser.email}
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-2 px-3 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full py-2 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-slate-50 dark:bg-[#0B101B] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              Save Progress with Google
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white dark:bg-[#0D1322] border-r border-slate-200 dark:border-slate-800 flex flex-col h-full">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <span className="text-lg font-bold text-slate-900 dark:text-white font-display">AlgoPath</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-indigo-50 dark:bg-indigo-600/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
              <ThemeSwitcher />
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb/Context on left, 1 primary action on right */}
        <header className="h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B101B] flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="font-semibold text-slate-900 dark:text-white whitespace-nowrap">AlgoPath</span>
              <span className="text-slate-400 dark:text-slate-600">/</span>
              <span className="text-slate-600 dark:text-slate-300 whitespace-nowrap">{activeNavLabel}</span>
              <span className="hidden md:inline text-slate-400 dark:text-slate-600">·</span>
              <span className="hidden md:inline text-xs font-mono-num text-slate-500 dark:text-slate-400 truncate">
                {activeProfile.displayName} ({activeProfile.currentRating} → {activeProfile.targetRating})
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Profile & Sync
          </button>
        </header>

        {notice && (
          <div className="mx-4 sm:mx-8 mt-4 px-4 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-700/50 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-emerald-700 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-white ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">
          {activeTab === 'overview' && (
            <MasteryOverview
              profile={activeProfile}
              skillSummary={skillSummary}
              diagnostics={diagnostics}
              onInspectInGraph={(cid) => {
                setGraphFocusId(cid);
                setActiveTab('graph');
              }}
              onJumpToRoadmap={(cid) => {
                setRoadmapFocusId(cid);
                setActiveTab('roadmap');
              }}
            />
          )}

          {activeTab === 'graph' && (
            <DependencyGraphView
              skillSummary={skillSummary}
              diagnostics={diagnostics}
              initialSelectedId={graphFocusId}
              theme={theme}
              onJumpToRoadmap={(cid) => {
                setRoadmapFocusId(cid);
                setActiveTab('roadmap');
              }}
            />
          )}

          {activeTab === 'roadmap' && (
            <LearningRoadmapView
              steps={roadmapSteps}
              focusedConceptId={roadmapFocusId}
              onLogPracticeProblem={handleLogPracticeProblem}
              onSaveProgress={handleSaveProgress}
            />
          )}

          {activeTab === 'practice' && (
            <TargetedPracticeView
              targetRating={activeProfile.targetRating}
              skillSummary={skillSummary}
              diagnostics={diagnostics}
              onSubmitDrill={handleAddSubmission}
              onJumpToRoadmap={(cid) => {
                setRoadmapFocusId(cid);
                setActiveTab('roadmap');
              }}
            />
          )}

          {activeTab === 'analytics' && (
            <BeforeAfterAnalyticsView
              comparison={beforeAfterComparison}
              contests={activeProfile.contests}
              theme={theme}
              onRecordCheckpoint={handleRecordCheckpoint}
              onSimulateGuidedPractice={handleSimulateGuidedPractice}
            />
          )}

          {activeTab === 'log' && (
            <PracticeLogView
              submissions={activeProfile.submissions}
              onAddSubmission={handleAddSubmission}
            />
          )}
        </main>
      </div>

      <ProfileSyncModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        activeProfile={activeProfile}
        onSelectPreset={handleSelectPreset}
        onCreateOrSyncProfile={handleCreateOrSyncProfile}
      />
    </div>
  );
}
