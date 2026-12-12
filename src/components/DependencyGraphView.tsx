import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import { CONCEPT_GRAPH, CONCEPT_MAP } from '../data/conceptGraph';
import { getTierColorClasses } from '../engine/skillProfiler';
import { RootCauseDiagnostic, SkillProfileSummary } from '../types/cp';

interface DependencyGraphViewProps {
  skillSummary: SkillProfileSummary;
  diagnostics: RootCauseDiagnostic[];
  initialSelectedId?: string | null;
  theme: 'light' | 'dark';
  onJumpToRoadmap: (conceptId: string) => void;
}

const LAYER_LABELS = [
  '01. Foundations',
  '02. Core Patterns',
  '03. Bridge Concepts',
  '04. Intermediate Mastery',
  '05. Advanced Mastery',
];

const NODE_W = 186;
const NODE_H = 68;
const COL_GAP = 248;
const ROW_GAP = 94;
const PAD_X = 36;
const PAD_Y = 58;

export const DependencyGraphView: React.FC<DependencyGraphViewProps> = ({
  skillSummary,
  diagnostics,
  initialSelectedId,
  theme,
  onJumpToRoadmap,
}) => {
  const isDark = theme === 'dark';
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId || diagnostics[0]?.rootPrerequisite.conceptId || 'dp_states'
  );
  const [highlightMode, setHighlightMode] = useState<'lineage' | 'bottlenecks' | 'all'>('lineage');
  const [zoom, setZoom] = useState<number>(1);

  const bottleneckIds = useMemo(() => {
    const ids = new Set<string>();
    for (const d of diagnostics) {
      for (const c of d.dependencyChain) {
        ids.add(c.conceptId);
      }
    }
    return ids;
  }, [diagnostics]);

  const { ancestors, descendants } = useMemo(() => {
    const anc = new Set<string>();
    const desc = new Set<string>();

    const walkUp = (id: string) => {
      const node = CONCEPT_MAP[id];
      if (!node) return;
      for (const p of node.prerequisites) {
        if (!anc.has(p)) {
          anc.add(p);
          walkUp(p);
        }
      }
    };

    const walkDown = (id: string) => {
      for (const c of CONCEPT_GRAPH) {
        if (c.prerequisites.includes(id) && !desc.has(c.id)) {
          desc.add(c.id);
          walkDown(c.id);
        }
      }
    };

    walkUp(selectedId);
    walkDown(selectedId);
    return { ancestors: anc, descendants: desc };
  }, [selectedId]);

  const positions = useMemo(() => {
    const map: Record<string, { x: number; y: number }> = {};
    for (const node of CONCEPT_GRAPH) {
      map[node.id] = {
        x: PAD_X + node.layer * COL_GAP,
        y: PAD_Y + node.row * ROW_GAP,
      };
    }
    return map;
  }, []);

  const svgWidth = PAD_X * 2 + 4 * COL_GAP + NODE_W;
  const svgHeight = PAD_Y + 6 * ROW_GAP + 24;

  const selectedNode = CONCEPT_MAP[selectedId] ?? CONCEPT_GRAPH[0];
  const selectedMetrics = skillSummary.concepts[selectedNode.id];
  const tierStyle = getTierColorClasses(selectedMetrics.tier);

  const unlockedTargets = useMemo(
    () => CONCEPT_GRAPH.filter((c) => c.prerequisites.includes(selectedNode.id)),
    [selectedNode.id]
  );

  return (
    <div className="space-y-6">
      {/* Controls Header */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Concept Dependency Graph</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Click any node to trace upstream prerequisites, downstream unlocks, and foundational bottlenecks
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setHighlightMode('lineage')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                highlightMode === 'lineage'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Trace Selected Lineage
            </button>
            <button
              type="button"
              onClick={() => setHighlightMode('bottlenecks')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                highlightMode === 'bottlenecks'
                  ? 'bg-amber-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Highlight Bottlenecks
            </button>
            <button
              type="button"
              onClick={() => setHighlightMode('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                highlightMode === 'all'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Show All
            </button>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 rounded-lg p-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
              aria-label="Zoom out graph"
              className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded transition-colors"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono-num text-slate-700 dark:text-slate-300 px-1.5">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.1).toFixed(2))))}
              aria-label="Zoom in graph"
              className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset zoom"
              className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Interactive DAG Canvas + Node Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* DAG Canvas */}
        <div className="xl:col-span-8 bg-slate-100/70 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-auto max-h-[650px] p-2">
            <svg
              width={svgWidth * zoom}
              height={svgHeight * zoom}
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="select-none"
            >
              <defs>
                <marker
                  id="arrow-default"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill={isDark ? '#334155' : '#94A3B8'} />
                </marker>
                <marker
                  id="arrow-upstream"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill={isDark ? '#F59E0B' : '#D97706'} />
                </marker>
                <marker
                  id="arrow-downstream"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill={isDark ? '#34D399' : '#059669'} />
                </marker>
              </defs>

              {/* Layer Column Headers */}
              {LAYER_LABELS.map((label, colIdx) => (
                <text
                  key={label}
                  x={PAD_X + colIdx * COL_GAP}
                  y={28}
                  fill={isDark ? '#94A3B8' : '#475569'}
                  fontSize="12"
                  fontWeight="600"
                >
                  {label}
                </text>
              ))}

              {/* Directed Edges */}
              {CONCEPT_GRAPH.flatMap((node) =>
                node.prerequisites.map((prereqId) => {
                  const from = positions[prereqId];
                  const to = positions[node.id];
                  if (!from || !to) return null;

                  const x1 = from.x + NODE_W;
                  const y1 = from.y + NODE_H / 2;
                  const x2 = to.x;
                  const y2 = to.y + NODE_H / 2;
                  const dx = (x2 - x1) * 0.5;
                  const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

                  const isUpstreamEdge =
                    (ancestors.has(prereqId) || prereqId === selectedId) &&
                    (ancestors.has(node.id) || node.id === selectedId);
                  const isDownstreamEdge =
                    (descendants.has(node.id) || node.id === selectedId) &&
                    (descendants.has(prereqId) || prereqId === selectedId);
                  const isBottleneckEdge =
                    bottleneckIds.has(prereqId) && bottleneckIds.has(node.id);

                  let stroke = isDark ? '#334155' : '#94A3B8';
                  let strokeWidth = 1.5;
                  let opacity = isDark ? 0.6 : 0.7;
                  let marker = 'url(#arrow-default)';

                  if (highlightMode === 'lineage') {
                    if (isUpstreamEdge) {
                      stroke = isDark ? '#F59E0B' : '#D97706';
                      strokeWidth = 2.4;
                      opacity = 1;
                      marker = 'url(#arrow-upstream)';
                    } else if (isDownstreamEdge) {
                      stroke = isDark ? '#34D399' : '#059669';
                      strokeWidth = 2.4;
                      opacity = 1;
                      marker = 'url(#arrow-downstream)';
                    } else {
                      opacity = isDark ? 0.18 : 0.22;
                    }
                  } else if (highlightMode === 'bottlenecks') {
                    if (isBottleneckEdge) {
                      stroke = isDark ? '#F59E0B' : '#D97706';
                      strokeWidth = 2.4;
                      opacity = 1;
                      marker = 'url(#arrow-upstream)';
                    } else {
                      opacity = 0.2;
                    }
                  }

                  return (
                    <path
                      key={`${prereqId}->${node.id}`}
                      d={d}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      opacity={opacity}
                      markerEnd={marker}
                    />
                  );
                })
              )}

              {/* Concept Nodes */}
              {CONCEPT_GRAPH.map((node) => {
                const pos = positions[node.id];
                const metrics = skillSummary.concepts[node.id];
                const tStyle = getTierColorClasses(metrics.tier);
                const isSelected = node.id === selectedId;
                const isAncestor = ancestors.has(node.id);
                const isDescendant = descendants.has(node.id);
                const isBottleneck = bottleneckIds.has(node.id);

                let nodeOpacity = 1;
                if (highlightMode === 'lineage' && !isSelected && !isAncestor && !isDescendant) {
                  nodeOpacity = isDark ? 0.35 : 0.42;
                } else if (highlightMode === 'bottlenecks' && !isBottleneck && !isSelected) {
                  nodeOpacity = isDark ? 0.35 : 0.42;
                }

                const strokeColor = isSelected
                  ? '#6366F1'
                  : isAncestor && highlightMode === 'lineage'
                    ? isDark
                      ? '#F59E0B'
                      : '#D97706'
                    : isDescendant && highlightMode === 'lineage'
                      ? isDark
                        ? '#10B981'
                        : '#059669'
                      : isBottleneck && highlightMode === 'bottlenecks'
                        ? isDark
                          ? '#F59E0B'
                          : '#D97706'
                        : isDark
                          ? '#1E293B'
                          : '#CBD5E1';

                const fillBg = isSelected
                  ? isDark
                    ? '#1E1B4B'
                    : '#EEF2FF'
                  : isDark
                    ? '#111827'
                    : '#FFFFFF';

                return (
                  <g
                    key={node.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    opacity={nodeOpacity}
                    onClick={() => setSelectedId(node.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      width={NODE_W}
                      height={NODE_H}
                      rx={10}
                      fill={fillBg}
                      stroke={strokeColor}
                      strokeWidth={isSelected ? 2 : 1.25}
                    />
                    <text
                      x={12}
                      y={24}
                      fill={isDark ? '#F8FAFC' : '#0F172A'}
                      fontSize="12.5"
                      fontWeight="600"
                    >
                      {node.shortName}
                    </text>
                    <text
                      x={NODE_W - 12}
                      y={24}
                      textAnchor="end"
                      fill={isDark ? tStyle.hex : tStyle.lightHex}
                      fontSize="11.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {metrics.masteryScore}%
                    </text>
                    <text
                      x={12}
                      y={44}
                      fill={isDark ? '#94A3B8' : '#475569'}
                      fontSize="10.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {metrics.tier} · {node.difficultyRating}
                    </text>
                    {/* Mastery Bar */}
                    <rect
                      x={12}
                      y={54}
                      width={NODE_W - 24}
                      height={4}
                      rx={2}
                      fill={isDark ? '#1E293B' : '#E2E8F0'}
                    />
                    <rect
                      x={12}
                      y={54}
                      width={Math.max(4, ((NODE_W - 24) * metrics.masteryScore) / 100)}
                      height={4}
                      rx={2}
                      fill={isDark ? tStyle.hex : tStyle.lightHex}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-5 text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-amber-500 dark:bg-amber-400 inline-block" /> Upstream Prerequisites
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-emerald-600 dark:bg-emerald-400 inline-block" /> Unlocked Downstream Concepts
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-indigo-500 dark:bg-indigo-400 inline-block" /> Selected Concept
            </span>
          </div>
        </div>

        {/* Node Inspector Panel */}
        <aside className="xl:col-span-4 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{selectedNode.category}</span>
              <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                Rating {selectedNode.difficultyRating}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mt-1">{selectedNode.name}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1.5">
              {selectedNode.description}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 py-3 border-y border-slate-200 dark:border-slate-800">
            <div>
              <div className={`text-xl font-bold font-mono-num ${tierStyle.text}`}>
                {selectedMetrics.masteryScore}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{selectedMetrics.tier}</div>
            </div>
            <div>
              <div className="text-xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
                {selectedMetrics.successRatePct}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Accuracy</div>
            </div>
            <div>
              <div className="text-xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
                {selectedMetrics.solvedCount}/{selectedMetrics.attemptedCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Solved</div>
            </div>
          </div>

          {/* Prerequisites */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Prerequisites ({selectedNode.prerequisites.length})
            </h4>
            {selectedNode.prerequisites.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">Foundational root concept (no prerequisites).</p>
            ) : (
              <div className="space-y-1.5">
                {selectedNode.prerequisites.map((pid) => {
                  const pm = skillSummary.concepts[pid];
                  const met = pm.masteryScore >= 58;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setSelectedId(pid)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-xs transition-colors"
                    >
                      <span className="text-slate-800 dark:text-slate-200 font-medium">{pm.name}</span>
                      <span
                        className={`font-mono-num flex items-center gap-1 ${
                          met ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {met && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {pm.masteryScore}% ({met ? 'Met' : 'Weak'})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Unlocks */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Unlocks Downstream ({unlockedTargets.length})
            </h4>
            {unlockedTargets.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">Terminal mastery capstone topic.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {unlockedTargets.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => setSelectedId(child.id)}
                    className="px-2.5 py-1 text-xs bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 text-slate-700 dark:text-slate-300 rounded-md transition-colors"
                  >
                    {child.shortName}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Curated Resources & Problems */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">Study Resources</h4>
            <div className="space-y-1.5">
              {selectedNode.learningResources.map((res) => (
                <a
                  key={res.title}
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B101B] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 text-xs text-slate-800 dark:text-slate-200 transition-colors"
                >
                  <span className="truncate pr-2">
                    {res.title} · <span className="text-slate-500 dark:text-slate-400">{res.source}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </a>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onJumpToRoadmap(selectedNode.id)}
            className="w-full py-2.5 px-4 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            Practice & Assess in Roadmap
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </div>
    </div>
  );
};
