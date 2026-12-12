import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  PerformanceSnapshot,
  PlatformType,
  PracticeSubmission,
  RoadmapProgressRecord,
} from '../types/cp';

export interface StoredUserProfile {
  uid: string;
  displayName: string;
  email: string;
  handle: string;
  platform: PlatformType;
  currentRating: number;
  targetRating: number;
  activePresetId: string;
}

function clampStr(val: string, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function sanitizeId(val: string): string {
  const cleaned = String(val ?? '').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 60);
  return cleaned || `id_${Date.now()}`;
}

export async function loadUserProfile(uid: string): Promise<StoredUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid),
      displayName: String(d.displayName),
      email: String(d.email),
      handle: String(d.handle),
      platform: d.platform as PlatformType,
      currentRating: Number(d.currentRating),
      targetRating: Number(d.targetRating),
      activePresetId: String(d.activePresetId),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveUserProfile(profile: StoredUserProfile, isNew: boolean): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || uid !== profile.uid) return;
  const path = `users/${uid}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', uid), {
        uid,
        displayName: clampStr(profile.displayName, 80) || 'Competitor',
        email: clampStr(auth.currentUser?.email ?? profile.email, 160),
        handle: clampStr(profile.handle, 60) || 'cp_user',
        platform: profile.platform,
        currentRating: Math.max(0, Math.min(4500, Math.round(profile.currentRating))),
        targetRating: Math.max(0, Math.min(4500, Math.round(profile.targetRating))),
        activePresetId: clampStr(profile.activePresetId, 64) || 'alex-cm',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid), {
        displayName: clampStr(profile.displayName, 80) || 'Competitor',
        handle: clampStr(profile.handle, 60) || 'cp_user',
        platform: profile.platform,
        currentRating: Math.max(0, Math.min(4500, Math.round(profile.currentRating))),
        targetRating: Math.max(0, Math.min(4500, Math.round(profile.targetRating))),
        activePresetId: clampStr(profile.activePresetId, 64) || 'alex-cm',
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function loadUserSubmissions(uid: string): Promise<PracticeSubmission[]> {
  const path = `users/${uid}/submissions`;
  try {
    const q = query(
      collection(db, 'users', uid, 'submissions'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(120)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        problemId: String(data.problemId),
        problemTitle: String(data.problemTitle),
        conceptId: String(data.conceptId),
        rating: Number(data.rating),
        verdict: data.verdict,
        attempts: Number(data.attempts),
        solveTimeMin: Number(data.solveTimeMin),
        hintsUsed: Number(data.hintsUsed),
        submittedAt: String(data.submittedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addUserSubmission(uid: string, sub: PracticeSubmission): Promise<void> {
  const subId = sanitizeId(sub.id);
  const path = `users/${uid}/submissions/${subId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'submissions', subId), {
      ownerId: uid,
      problemId: clampStr(sub.problemId, 40) || 'CUSTOM-1',
      problemTitle: clampStr(sub.problemTitle, 140) || 'Practice Problem',
      conceptId: sanitizeId(sub.conceptId),
      rating: Math.max(400, Math.min(4000, Math.round(sub.rating))),
      verdict: sub.verdict,
      attempts: Math.max(1, Math.min(100, Math.round(sub.attempts))),
      solveTimeMin: Math.max(1, Math.min(600, Math.round(sub.solveTimeMin))),
      hintsUsed: Math.max(0, Math.min(20, Math.round(sub.hintsUsed))),
      submittedAt: clampStr(sub.submittedAt, 40) || new Date().toISOString().slice(0, 10),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function seedStarterSubmissionsBatch(
  uid: string,
  subs: PracticeSubmission[]
): Promise<void> {
  const path = `users/${uid}/submissions`;
  try {
    const batch = writeBatch(db);
    // Bounded seeding (<= 10 docs) per quota efficiency guidelines
    for (const sub of subs.slice(0, 10)) {
      const subId = sanitizeId(sub.id);
      batch.set(doc(db, 'users', uid, 'submissions', subId), {
        ownerId: uid,
        problemId: clampStr(sub.problemId, 40),
        problemTitle: clampStr(sub.problemTitle, 140),
        conceptId: sanitizeId(sub.conceptId),
        rating: Math.max(400, Math.min(4000, Math.round(sub.rating))),
        verdict: sub.verdict,
        attempts: Math.max(1, Math.min(100, Math.round(sub.attempts))),
        solveTimeMin: Math.max(1, Math.min(600, Math.round(sub.solveTimeMin))),
        hintsUsed: Math.max(0, Math.min(20, Math.round(sub.hintsUsed))),
        submittedAt: clampStr(sub.submittedAt, 40),
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadRoadmapProgress(
  uid: string
): Promise<Record<string, RoadmapProgressRecord>> {
  const path = `users/${uid}/roadmapProgress`;
  try {
    const q = query(
      collection(db, 'users', uid, 'roadmapProgress'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const map: Record<string, RoadmapProgressRecord> = {};
    for (const d of snap.docs) {
      const data = d.data();
      map[d.id] = {
        conceptId: String(data.conceptId),
        status: data.status,
        completedProblems: Array.isArray(data.completedProblems)
          ? data.completedProblems.map(String)
          : [],
        assessmentScore: Number(data.assessmentScore ?? 0),
        notes: String(data.notes ?? ''),
      };
    }
    return map;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveRoadmapProgress(
  uid: string,
  record: RoadmapProgressRecord
): Promise<void> {
  const conceptId = sanitizeId(record.conceptId);
  const path = `users/${uid}/roadmapProgress/${conceptId}`;
  try {
    const ref = doc(db, 'users', uid, 'roadmapProgress', conceptId);
    const existing = await getDoc(ref);
    const cleanedProblems = record.completedProblems.slice(0, 20).map((p) => clampStr(p, 40));

    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        conceptId,
        status: record.status,
        completedProblems: cleanedProblems,
        assessmentScore: Math.max(0, Math.min(100, Math.round(record.assessmentScore))),
        notes: clampStr(record.notes, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        status: record.status,
        completedProblems: cleanedProblems,
        assessmentScore: Math.max(0, Math.min(100, Math.round(record.assessmentScore))),
        notes: clampStr(record.notes, 500),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadSnapshots(uid: string): Promise<PerformanceSnapshot[]> {
  const path = `users/${uid}/snapshots`;
  try {
    const q = query(
      collection(db, 'users', uid, 'snapshots'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        label: String(data.label),
        phase: data.phase,
        overallScore: Number(data.overallScore),
        accuracyPct: Number(data.accuracyPct),
        avgSolveTimeMin: Number(data.avgSolveTimeMin),
        avgProblemRating: Number(data.avgProblemRating),
        avgHints: Number(data.avgHints),
        contestRating: Number(data.contestRating),
        createdAt: new Date().toISOString().slice(0, 10),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveSnapshot(uid: string, snapshot: PerformanceSnapshot): Promise<void> {
  const snapId = sanitizeId(snapshot.id);
  const path = `users/${uid}/snapshots/${snapId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'snapshots', snapId), {
      ownerId: uid,
      label: clampStr(snapshot.label, 80),
      phase: snapshot.phase,
      overallScore: Math.max(0, Math.min(100, Number(snapshot.overallScore.toFixed(1)))),
      accuracyPct: Math.max(0, Math.min(100, Number(snapshot.accuracyPct.toFixed(1)))),
      avgSolveTimeMin: Math.max(0, Math.min(600, Number(snapshot.avgSolveTimeMin.toFixed(1)))),
      avgProblemRating: Math.max(0, Math.min(4000, Math.round(snapshot.avgProblemRating))),
      avgHints: Math.max(0, Math.min(20, Number(snapshot.avgHints.toFixed(1)))),
      contestRating: Math.max(0, Math.min(4500, Math.round(snapshot.contestRating))),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}
