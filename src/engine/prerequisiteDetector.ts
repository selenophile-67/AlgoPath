import { CONCEPT_GRAPH, CONCEPT_MAP } from '../data/conceptGraph';
import { ConceptSkillMetrics, RootCauseDiagnostic, SkillProfileSummary } from '../types/cp';

/**
 * Module C: Missing Prerequisite Detection
 * Walks upstream through the Concept Dependency Graph whenever a user struggles
 * with an intermediate/advanced concept, pinpointing the earliest weak prerequisite
 * rather than naively recommending more advanced drills.
 */
export function detectMissingPrerequisites(profile: SkillProfileSummary): RootCauseDiagnostic[] {
  const diagnostics: RootCauseDiagnostic[] = [];

  // Identify struggling practiced concepts (score < 62% or accuracy < 60%)
  const strugglingTargets = CONCEPT_GRAPH.filter((node) => {
    const m = profile.concepts[node.id];
    if (!m || m.attemptedCount === 0) return false;
    return m.masteryScore < 62 || m.successRatePct < 60;
  }).sort((a, b) => {
    // Prioritize higher-layer targets where upstream gaps explain the struggle
    const mA = profile.concepts[a.id];
    const mB = profile.concepts[b.id];
    return b.layer - a.layer || mA.masteryScore - mB.masteryScore;
  });

  const seenPairs = new Set<string>();

  for (const targetNode of strugglingTargets) {
    const targetMetrics = profile.concepts[targetNode.id];

    // BFS upstream to find all weak ancestors (score < 65) and pick the earliest root prerequisite
    const visited = new Set<string>([targetNode.id]);
    const parentPointer: Record<string, string | null> = { [targetNode.id]: null };
    const queue: string[] = [targetNode.id];
    const weakAncestors: Array<{ id: string; depth: number; score: number }> = [];

    let depth = 0;
    while (queue.length > 0) {
      const levelSize = queue.length;
      depth += 1;
      for (let i = 0; i < levelSize; i++) {
        const currId = queue.shift()!;
        const currNode = CONCEPT_MAP[currId];
        if (!currNode) continue;
        for (const prereqId of currNode.prerequisites) {
          if (!visited.has(prereqId)) {
            visited.add(prereqId);
            parentPointer[prereqId] = currId;
            queue.push(prereqId);
            const pm = profile.concepts[prereqId];
            if (pm && pm.masteryScore < 66) {
              weakAncestors.push({ id: prereqId, depth, score: pm.masteryScore });
            }
          }
        }
      }
    }

    let rootPrereqMetrics: ConceptSkillMetrics;
    let chainIds: string[];

    if (weakAncestors.length > 0) {
      // Pick the earliest (deepest upstream) weak prerequisite; tie-break by lowest mastery score
      weakAncestors.sort((a, b) => {
        const layerA = CONCEPT_MAP[a.id]?.layer ?? 0;
        const layerB = CONCEPT_MAP[b.id]?.layer ?? 0;
        if (layerA !== layerB) return layerA - layerB;
        return a.score - b.score;
      });
      const rootId = weakAncestors[0].id;
      rootPrereqMetrics = profile.concepts[rootId];

      // Reconstruct chain from rootId -> ... -> targetNode.id
      chainIds = [rootId];
      let cursor: string | null = parentPointer[rootId];
      while (cursor) {
        chainIds.push(cursor);
        cursor = parentPointer[cursor];
      }
    } else {
      // No upstream prerequisite is weak — the gap is intrinsic to targetNode itself
      rootPrereqMetrics = targetMetrics;
      chainIds = [targetNode.id];
    }

    const pairKey = `${rootPrereqMetrics.conceptId}->${targetMetrics.conceptId}`;
    if (seenPairs.has(pairKey)) continue;
    seenPairs.add(pairKey);

    const dependencyChain = chainIds.map((id) => profile.concepts[id]).filter(Boolean);
    const isUpstreamRoot = rootPrereqMetrics.conceptId !== targetMetrics.conceptId;

    const severity: RootCauseDiagnostic['severity'] =
      targetMetrics.masteryScore < 40 || rootPrereqMetrics.masteryScore < 42
        ? 'Critical'
        : targetMetrics.masteryScore < 55
          ? 'High'
          : 'Moderate';

    const { TLE, WA, RE } = targetMetrics.verdictBreakdown;
    const dominantVerdict =
      TLE >= WA && TLE >= RE && TLE > 0
        ? `${TLE} TLEs`
        : RE > 0 && RE >= WA
          ? `${RE} REs`
          : `${WA} WAs`;

    const primaryEvidence = isUpstreamRoot
      ? `${targetMetrics.name} accuracy is ${targetMetrics.successRatePct}% (${dominantVerdict}, avg ${targetMetrics.avgAttempts} attempts), while foundational prerequisite ${rootPrereqMetrics.name} stands at ${rootPrereqMetrics.masteryScore}% mastery (${rootPrereqMetrics.successRatePct}% accuracy).`
      : `${targetMetrics.name} accuracy is ${targetMetrics.successRatePct}% across ${targetMetrics.attemptedCount} problems (${dominantVerdict}, avg ${targetMetrics.avgSolveTimeMin} min/problem), while prerequisites are already strong.`;

    const failureMechanism = isUpstreamRoot
      ? `Root bottleneck in ${rootPrereqMetrics.name}: ${rootPrereqMetrics.primaryFailurePattern}. This cascades into ${targetMetrics.name} (${targetMetrics.primaryFailurePattern}).`
      : targetMetrics.primaryFailurePattern;

    const recommendedAction = isUpstreamRoot
      ? `Pause ${targetMetrics.name} drills and repair ${rootPrereqMetrics.name} first (${CONCEPT_MAP[rootPrereqMetrics.conceptId]?.completionCriteria ?? 'complete foundational exercises'}).`
      : `Focus directly on ${targetMetrics.name} guided invariants and predicate drills before increasing rating.`;

    diagnostics.push({
      id: pairKey,
      targetConcept: targetMetrics,
      rootPrerequisite: rootPrereqMetrics,
      dependencyChain,
      severity,
      confidencePct: Math.min(
        100,
        Math.round((targetMetrics.confidencePct + rootPrereqMetrics.confidencePct) / 2)
      ),
      primaryEvidence,
      failureMechanism,
      recommendedAction,
    });
  }

  return diagnostics.slice(0, 6);
}
