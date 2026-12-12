import { PracticeSubmission, ProgrammerProfile, Verdict } from '../types/cp';

function sub(
  id: string,
  problemId: string,
  problemTitle: string,
  conceptId: string,
  rating: number,
  verdict: Verdict,
  attempts: number,
  solveTimeMin: number,
  hintsUsed: number,
  submittedAt: string,
  contestId?: string
): PracticeSubmission {
  return {
    id,
    problemId,
    problemTitle,
    conceptId,
    rating,
    verdict,
    attempts,
    solveTimeMin,
    hintsUsed,
    submittedAt,
    contestId,
  };
}

export const PROGRAMMER_PRESETS: ProgrammerProfile[] = [
  {
    id: 'alex-cm',
    displayName: 'Alex Chen',
    handle: 'alex_cp',
    platform: 'codeforces',
    currentRating: 1560,
    targetRating: 1900,
    weeklyGoalProblems: 12,
    bio: 'Specialist pushing Candidate Master. Strong in arrays, greedy, and two pointers, but stalling on Div. 2 C/D DP and Tree problems.',
    baselineSnapshot: {
      id: 'base-alex',
      label: 'Baseline (6 Weeks Ago)',
      phase: 'before',
      overallScore: 54.2,
      accuracyPct: 51.5,
      avgSolveTimeMin: 34.8,
      avgProblemRating: 1280,
      avgHints: 1.9,
      contestRating: 1395,
      topicScores: {
        arrays_strings: 86,
        sorting_searching: 82,
        prefix_sums: 79,
        two_pointers: 76,
        greedy_algorithms: 74,
        binary_search: 71,
        recursion_basics: 44,
        dp_states: 36,
        dp_transitions: 29,
        graph_traversal: 66,
        trees_lca: 38,
        binary_search_answer: 63,
        data_structures_core: 68,
        number_theory_basics: 64,
        backtracking: 42,
        shortest_paths: 58,
        dsu_mst: 52,
        combinatorics_bitmasks: 45,
        segment_trees: 31,
        dp_bitmask_tree: 20,
        string_suffix_hashing: 40,
        geometry_flows: 18,
      },
      createdAt: '2026-10-28',
    },
    contests: [
      { contestId: 'CF-962', contestName: 'Codeforces Round 962 (Div. 3)', date: '2026-10-25', oldRating: 1360, newRating: 1395, rank: 2840, solvedCount: 4, totalProblems: 7 },
      { contestId: 'CF-966', contestName: 'Codeforces Round 966 (Div. 3)', date: '2026-11-04', oldRating: 1395, newRating: 1438, rank: 2150, solvedCount: 4, totalProblems: 8 },
      { contestId: 'CF-971', contestName: 'Codeforces Round 971 (Div. 4)', date: '2026-11-14', oldRating: 1438, newRating: 1482, rank: 1620, solvedCount: 5, totalProblems: 7 },
      { contestId: 'CF-976', contestName: 'Codeforces Round 976 (Div. 2)', date: '2026-11-24', oldRating: 1482, newRating: 1518, rank: 1940, solvedCount: 3, totalProblems: 6 },
      { contestId: 'CF-981', contestName: 'Codeforces Round 981 (Div. 3)', date: '2026-12-03', oldRating: 1518, newRating: 1560, rank: 1180, solvedCount: 5, totalProblems: 7 },
    ],
    submissions: [
      // Strong Foundations: Arrays, Sorting, Prefix Sums, Two Pointers, Greedy
      sub('a1', 'CF-1800A', 'Is It a Cat?', 'arrays_strings', 800, 'AC', 1, 7, 0, '2026-10-26'),
      sub('a2', 'CF-1791D', 'Distinct Split', 'arrays_strings', 1000, 'AC', 1, 11, 0, '2026-10-27'),
      sub('a3', 'CSES-1069', 'Repetitions', 'arrays_strings', 900, 'AC', 1, 6, 0, '2026-10-29'),
      sub('a4', 'CF-1846C', 'Rudolf and Competition', 'sorting_searching', 1200, 'AC', 1, 15, 0, '2026-10-30'),
      sub('a5', 'CSES-1084', 'Apartments', 'sorting_searching', 1100, 'AC', 1, 13, 0, '2026-11-01'),
      sub('a6', 'CSES-1621', 'Distinct Numbers', 'sorting_searching', 900, 'AC', 1, 8, 0, '2026-11-02'),
      sub('a7', 'CSES-1646', 'Static Range Sum', 'prefix_sums', 1000, 'AC', 1, 9, 0, '2026-11-03'),
      sub('a8', 'CSES-1661', 'Subarray Sums II', 'prefix_sums', 1300, 'AC', 2, 18, 0, '2026-11-05'),
      sub('a9', 'CF-1692E', 'Binary Deque', 'prefix_sums', 1200, 'AC', 1, 14, 0, '2026-11-06'),
      sub('a10', 'CF-279B', 'Books', 'two_pointers', 1400, 'AC', 1, 17, 0, '2026-11-07'),
      sub('a11', 'CSES-1640', 'Sum of Two Values', 'two_pointers', 1100, 'AC', 1, 11, 0, '2026-11-08'),
      sub('a12', 'CSES-1629', 'Movie Festival', 'greedy_algorithms', 1200, 'AC', 1, 13, 0, '2026-11-09'),
      sub('a13', 'CSES-1090', 'Ferris Wheel', 'greedy_algorithms', 1100, 'AC', 1, 12, 0, '2026-11-10'),
      sub('a14', 'CF-706B', 'Interesting Drink', 'binary_search', 1100, 'AC', 1, 10, 0, '2026-11-11'),
      sub('a15', 'CF-474B', 'Worms', 'binary_search', 1200, 'AC', 2, 16, 0, '2026-11-12'),
      sub('a16', 'CSES-1620', 'Factory Machines', 'binary_search_answer', 1300, 'AC', 2, 24, 1, '2026-11-13'),
      sub('a17', 'CSES-1085', 'Array Division', 'binary_search_answer', 1400, 'AC', 2, 26, 1, '2026-11-15'),
      sub('a18', 'CSES-1645', 'Nearest Smaller Values', 'data_structures_core', 1200, 'AC', 1, 16, 0, '2026-11-16'),
      sub('a19', 'CSES-1164', 'Room Allocation', 'data_structures_core', 1400, 'AC', 2, 23, 0, '2026-11-17'),
      sub('a20', 'CSES-1666', 'Building Roads', 'graph_traversal', 1200, 'AC', 1, 15, 0, '2026-11-18'),
      sub('a21', 'CSES-1667', 'Message Route', 'graph_traversal', 1300, 'AC', 2, 21, 0, '2026-11-19'),
      sub('a22', 'CSES-1668', 'Building Teams', 'graph_traversal', 1300, 'AC', 1, 19, 0, '2026-11-20'),
      sub('a23', 'CSES-1095', 'Exponentiation', 'number_theory_basics', 1100, 'AC', 1, 13, 0, '2026-11-21'),
      sub('a24', 'CF-1765M', 'Minimum LCM', 'number_theory_basics', 1200, 'AC', 2, 19, 0, '2026-11-22'),

      // Root-cause weakness: Recursion Fundamentals & Backtracking
      sub('a25', 'CSES-1622', 'Creating Strings', 'recursion_basics', 1000, 'WA', 3, 29, 1, '2026-11-04'),
      sub('a26', 'CSES-1623', 'Apple Division', 'recursion_basics', 1100, 'TLE', 4, 34, 2, '2026-11-10'),
      sub('a27', 'CF-1829D', 'Gold Rush', 'recursion_basics', 1100, 'AC', 3, 28, 1, '2026-11-23'),
      sub('a28', 'CF-1811D', 'Umka and a Long Flight', 'recursion_basics', 1400, 'RE', 3, 38, 2, '2026-11-25'),
      sub('a29', 'CSES-1624', 'Chessboard and Queens', 'backtracking', 1200, 'WA', 4, 36, 2, '2026-11-14'),
      sub('a30', 'CSES-1625', 'Grid Paths', 'backtracking', 1500, 'TLE', 5, 48, 2, '2026-11-21'),

      // Downstream struggle: DP States & 2D DP
      sub('a31', 'CSES-1633', 'Dice Combinations', 'dp_states', 1100, 'AC', 2, 25, 1, '2026-11-18'),
      sub('a32', 'CSES-1634', 'Minimizing Coins', 'dp_states', 1200, 'TLE', 4, 42, 2, '2026-11-22'),
      sub('a33', 'CSES-1158', 'Book Shop', 'dp_states', 1400, 'WA', 5, 46, 2, '2026-11-24'),
      sub('a34', 'CF-1881E', 'Block Sequence', 'dp_states', 1500, 'TLE', 4, 49, 2, '2026-11-26'),
      sub('a35', 'CSES-1635', 'Coin Combinations I', 'dp_states', 1300, 'WA', 3, 35, 1, '2026-11-28'),
      sub('a36', 'CSES-1639', 'Edit Distance', 'dp_transitions', 1500, 'WA', 4, 52, 2, '2026-11-29'),
      sub('a37', 'CSES-1097', 'Removal Game', 'dp_transitions', 1650, 'TLE', 5, 58, 3, '2026-12-01'),
      sub('a38', 'CF-1845C', 'Strong Password', 'dp_transitions', 1400, 'WA', 3, 41, 2, '2026-12-02'),

      // Downstream struggle: Trees & LCA (needs Recursion + DP States)
      sub('a39', 'CSES-1674', 'Subordinates', 'trees_lca', 1200, 'AC', 2, 24, 1, '2026-11-27'),
      sub('a40', 'CSES-1131', 'Tree Diameter', 'trees_lca', 1400, 'WA', 4, 43, 2, '2026-12-02'),
      sub('a41', 'CSES-1688', 'Company Queries II', 'trees_lca', 1600, 'TLE', 4, 51, 2, '2026-12-04'),

      // Moderate Bridge / Intermediate
      sub('a42', 'CSES-1671', 'Shortest Routes I', 'shortest_paths', 1400, 'AC', 2, 26, 0, '2026-12-01'),
      sub('a43', 'CSES-1195', 'Flight Discount', 'shortest_paths', 1650, 'WA', 3, 39, 1, '2026-12-05'),
      sub('a44', 'CSES-1676', 'Road Construction', 'dsu_mst', 1400, 'AC', 1, 18, 0, '2026-12-06'),
      sub('a45', 'CSES-1675', 'Road Reparation', 'dsu_mst', 1450, 'AC', 2, 24, 1, '2026-12-07'),
      sub('a46', 'CF-550B', 'Preparing Olympiad', 'combinatorics_bitmasks', 1400, 'WA', 3, 32, 1, '2026-12-08'),
      sub('a47', 'CSES-1648', 'Dynamic Range Sum', 'segment_trees', 1500, 'RE', 3, 38, 2, '2026-12-09'),
      sub('a48', 'CF-1800E2', 'Unforgivable Curse', 'dsu_mst', 1500, 'AC', 1, 19, 0, '2026-12-10'),
      sub('a49', 'CF-1915E', 'Romantic Glasses', 'prefix_sums', 1300, 'AC', 1, 12, 0, '2026-12-11'),
      sub('a50', 'CF-1927D', 'Find the Different Ones', 'binary_search', 1300, 'AC', 1, 14, 0, '2026-12-11'),
    ],
  },
  {
    id: 'maya-pupil',
    displayName: 'Maya Patel',
    handle: 'maya_solves',
    platform: 'codeforces',
    currentRating: 1210,
    targetRating: 1550,
    weeklyGoalProblems: 10,
    bio: 'Pupil aiming for Specialist. Consistently solves Div. 3 A/B array problems, but gets stuck on Binary Search on Answers and Weighted Graph problems.',
    baselineSnapshot: {
      id: 'base-maya',
      label: 'Baseline (6 Weeks Ago)',
      phase: 'before',
      overallScore: 41.0,
      accuracyPct: 44.0,
      avgSolveTimeMin: 38.2,
      avgProblemRating: 1020,
      avgHints: 2.3,
      contestRating: 1085,
      topicScores: {
        arrays_strings: 76,
        sorting_searching: 72,
        prefix_sums: 46,
        binary_search: 43,
        binary_search_answer: 31,
        two_pointers: 56,
        greedy_algorithms: 61,
        data_structures_core: 45,
        graph_traversal: 41,
        shortest_paths: 28,
        recursion_basics: 58,
        dp_states: 35,
      },
      createdAt: '2026-10-28',
    },
    contests: [
      { contestId: 'CF-962', contestName: 'Codeforces Round 962 (Div. 3)', date: '2026-10-25', oldRating: 1050, newRating: 1085, rank: 6420, solvedCount: 2, totalProblems: 7 },
      { contestId: 'CF-966', contestName: 'Codeforces Round 966 (Div. 3)', date: '2026-11-04', oldRating: 1085, newRating: 1120, rank: 5110, solvedCount: 3, totalProblems: 8 },
      { contestId: 'CF-971', contestName: 'Codeforces Round 971 (Div. 4)', date: '2026-11-14', oldRating: 1120, newRating: 1165, rank: 4180, solvedCount: 3, totalProblems: 7 },
      { contestId: 'CF-981', contestName: 'Codeforces Round 981 (Div. 3)', date: '2026-12-03', oldRating: 1165, newRating: 1210, rank: 3420, solvedCount: 4, totalProblems: 7 },
    ],
    submissions: [
      sub('m1', 'CF-1800A', 'Is It a Cat?', 'arrays_strings', 800, 'AC', 1, 9, 0, '2026-11-01'),
      sub('m2', 'CSES-1069', 'Repetitions', 'arrays_strings', 900, 'AC', 1, 8, 0, '2026-11-02'),
      sub('m3', 'CF-1791D', 'Distinct Split', 'arrays_strings', 1000, 'AC', 2, 16, 0, '2026-11-03'),
      sub('m4', 'CSES-1621', 'Distinct Numbers', 'sorting_searching', 900, 'AC', 1, 10, 0, '2026-11-04'),
      sub('m5', 'CSES-1084', 'Apartments', 'sorting_searching', 1100, 'AC', 2, 19, 0, '2026-11-06'),
      sub('m6', 'CSES-1629', 'Movie Festival', 'greedy_algorithms', 1200, 'AC', 2, 22, 1, '2026-11-08'),
      sub('m7', 'CSES-1090', 'Ferris Wheel', 'greedy_algorithms', 1100, 'AC', 1, 16, 0, '2026-11-10'),

      // Weak Prerequisites: Binary Search Mechanics & Prefix Sums
      sub('m8', 'CF-706B', 'Interesting Drink', 'binary_search', 1100, 'WA', 3, 27, 1, '2026-11-11'),
      sub('m9', 'CF-474B', 'Worms', 'binary_search', 1200, 'TLE', 4, 34, 2, '2026-11-13'),
      sub('m10', 'CF-1676E', 'Eating Queries', 'binary_search', 1100, 'WA', 3, 28, 1, '2026-11-15'),
      sub('m11', 'CSES-1646', 'Static Range Sum', 'prefix_sums', 1000, 'WA', 3, 24, 1, '2026-11-16'),
      sub('m12', 'CSES-1661', 'Subarray Sums II', 'prefix_sums', 1300, 'TLE', 4, 39, 2, '2026-11-18'),
      sub('m13', 'CF-1692E', 'Binary Deque', 'prefix_sums', 1200, 'AC', 2, 24, 1, '2026-11-20'),

      // Downstream failure: Binary Search on Answers
      sub('m14', 'CSES-1620', 'Factory Machines', 'binary_search_answer', 1300, 'WA', 4, 44, 2, '2026-11-22'),
      sub('m15', 'CSES-1085', 'Array Division', 'binary_search_answer', 1400, 'WA', 5, 49, 3, '2026-11-25'),
      sub('m16', 'CF-1613C', 'Poisoned Dagger', 'binary_search_answer', 1200, 'WA', 3, 35, 2, '2026-11-28'),

      // Weak Prerequisites: Core DS & Graph Traversal
      sub('m17', 'CSES-1645', 'Nearest Smaller Values', 'data_structures_core', 1200, 'TLE', 3, 35, 2, '2026-11-24'),
      sub('m18', 'CSES-1164', 'Room Allocation', 'data_structures_core', 1400, 'RE', 4, 41, 2, '2026-11-27'),
      sub('m19', 'CSES-1666', 'Building Roads', 'graph_traversal', 1200, 'AC', 2, 23, 1, '2026-11-29'),
      sub('m20', 'CSES-1667', 'Message Route', 'graph_traversal', 1300, 'TLE', 4, 38, 2, '2026-12-01'),
      sub('m21', 'CSES-1668', 'Building Teams', 'graph_traversal', 1300, 'WA', 3, 34, 2, '2026-12-03'),

      // Downstream failure: Shortest Paths
      sub('m22', 'CSES-1671', 'Shortest Routes I', 'shortest_paths', 1400, 'TLE', 5, 52, 3, '2026-12-05'),
      sub('m23', 'CSES-1195', 'Flight Discount', 'shortest_paths', 1650, 'WA', 4, 47, 3, '2026-12-07'),

      // Other topics
      sub('m24', 'CSES-1622', 'Creating Strings', 'recursion_basics', 1000, 'AC', 2, 19, 1, '2026-12-08'),
      sub('m25', 'CSES-1633', 'Dice Combinations', 'dp_states', 1100, 'WA', 3, 31, 2, '2026-12-09'),
      sub('m26', 'CF-279B', 'Books', 'two_pointers', 1400, 'AC', 2, 24, 1, '2026-12-10'),
    ],
  },
  {
    id: 'liam-expert',
    displayName: 'Liam Novak',
    handle: 'novak_dev',
    platform: 'codeforces',
    currentRating: 1810,
    targetRating: 2150,
    weeklyGoalProblems: 14,
    bio: 'Candidate Master targeting Master (2100+). Solid core algorithms; bottlenecked on Bitmask/Tree DP, Segment Trees, and Network Flows.',
    baselineSnapshot: {
      id: 'base-liam',
      label: 'Baseline (6 Weeks Ago)',
      phase: 'before',
      overallScore: 71.5,
      accuracyPct: 68.0,
      avgSolveTimeMin: 26.4,
      avgProblemRating: 1640,
      avgHints: 1.2,
      contestRating: 1695,
      topicScores: {
        arrays_strings: 94,
        sorting_searching: 92,
        prefix_sums: 90,
        two_pointers: 88,
        binary_search: 89,
        binary_search_answer: 86,
        recursion_basics: 87,
        greedy_algorithms: 85,
        data_structures_core: 84,
        graph_traversal: 86,
        dp_states: 80,
        dp_transitions: 74,
        trees_lca: 72,
        shortest_paths: 81,
        dsu_mst: 83,
        number_theory_basics: 76,
        combinatorics_bitmasks: 48,
        segment_trees: 45,
        dp_bitmask_tree: 36,
        string_suffix_hashing: 62,
        geometry_flows: 32,
      },
      createdAt: '2026-10-28',
    },
    contests: [
      { contestId: 'CF-965', contestName: 'Codeforces Round 965 (Div. 2)', date: '2026-10-29', oldRating: 1695, newRating: 1724, rank: 740, solvedCount: 4, totalProblems: 6 },
      { contestId: 'CF-972', contestName: 'Codeforces Round 972 (Div. 2)', date: '2026-11-12', oldRating: 1724, newRating: 1758, rank: 590, solvedCount: 4, totalProblems: 6 },
      { contestId: 'CF-979', contestName: 'Codeforces Round 979 (Div. 2)', date: '2026-11-26', oldRating: 1758, newRating: 1810, rank: 410, solvedCount: 5, totalProblems: 6 },
    ],
    submissions: [
      sub('l1', 'CF-1791D', 'Distinct Split', 'arrays_strings', 1000, 'AC', 1, 5, 0, '2026-11-02'),
      sub('l2', 'CSES-1661', 'Subarray Sums II', 'prefix_sums', 1300, 'AC', 1, 9, 0, '2026-11-03'),
      sub('l3', 'CSES-1085', 'Array Division', 'binary_search_answer', 1400, 'AC', 1, 13, 0, '2026-11-04'),
      sub('l4', 'CSES-1158', 'Book Shop', 'dp_states', 1400, 'AC', 1, 12, 0, '2026-11-05'),
      sub('l5', 'CSES-1639', 'Edit Distance', 'dp_transitions', 1500, 'AC', 1, 16, 0, '2026-11-06'),
      sub('l6', 'CSES-1097', 'Removal Game', 'dp_transitions', 1650, 'AC', 2, 24, 0, '2026-11-08'),
      sub('l7', 'CSES-1688', 'Company Queries II', 'trees_lca', 1600, 'AC', 1, 18, 0, '2026-11-10'),
      sub('l8', 'CSES-1195', 'Flight Discount', 'shortest_paths', 1650, 'AC', 1, 17, 0, '2026-11-12'),
      sub('l9', 'CSES-1675', 'Road Reparation', 'dsu_mst', 1450, 'AC', 1, 11, 0, '2026-11-14'),
      sub('l10', 'CSES-1095', 'Exponentiation', 'number_theory_basics', 1100, 'AC', 1, 8, 0, '2026-11-15'),

      // Bottleneck: Combinatorics & Bitmasks -> Bitmask DP
      sub('l11', 'CSES-1079', 'Binomial Coefficients', 'combinatorics_bitmasks', 1400, 'WA', 3, 28, 1, '2026-11-16'),
      sub('l12', 'CF-550B', 'Preparing Olympiad', 'combinatorics_bitmasks', 1400, 'AC', 2, 22, 0, '2026-11-18'),
      sub('l13', 'CF-1698A', 'XOR Mixup', 'combinatorics_bitmasks', 1500, 'WA', 3, 31, 1, '2026-11-20'),
      sub('l14', 'CSES-1690', 'Hamiltonian Flights', 'dp_bitmask_tree', 1800, 'TLE', 4, 46, 2, '2026-11-22'),
      sub('l15', 'CSES-1132', 'Tree Distances I', 'dp_bitmask_tree', 1700, 'WA', 3, 39, 1, '2026-11-25'),
      sub('l16', 'CF-165E', 'Compatible Numbers', 'dp_bitmask_tree', 2200, 'TLE', 4, 54, 2, '2026-11-29'),

      // Segment Trees & Flows
      sub('l17', 'CSES-1648', 'Dynamic Range Sum', 'segment_trees', 1500, 'AC', 1, 15, 0, '2026-11-27'),
      sub('l18', 'CSES-1651', 'Range Update Queries', 'segment_trees', 1650, 'WA', 3, 34, 1, '2026-12-01'),
      sub('l19', 'CF-380C', 'Sereja and Brackets', 'segment_trees', 2000, 'RE', 4, 45, 2, '2026-12-04'),
      sub('l20', 'CSES-2195', 'Convex Hull', 'geometry_flows', 1800, 'WA', 3, 41, 2, '2026-12-06'),
      sub('l21', 'CSES-1694', 'Download Speed', 'geometry_flows', 1850, 'TLE', 4, 48, 2, '2026-12-09'),
      sub('l22', 'CSES-1753', 'String Matching', 'string_suffix_hashing', 1400, 'AC', 1, 16, 0, '2026-12-10'),
    ],
  },
];

export function mapCodeforcesTagToConceptId(tags: string[], rating: number): string {
  const normalized = tags.map((t) => t.toLowerCase());
  if (normalized.includes('flows') || normalized.includes('geometry') || normalized.includes('graph matchings')) {
    return 'geometry_flows';
  }
  if (normalized.includes('string suffix structures') || normalized.includes('hashing') || normalized.includes('strings')) {
    return rating >= 1400 ? 'string_suffix_hashing' : 'arrays_strings';
  }
  if (normalized.includes('bitmasks') && normalized.includes('dp')) {
    return 'dp_bitmask_tree';
  }
  if (normalized.includes('trees') && (normalized.includes('dp') || rating >= 1500)) {
    return 'trees_lca';
  }
  if (normalized.includes('shortest paths')) {
    return 'shortest_paths';
  }
  if (normalized.includes('dsu')) {
    return 'dsu_mst';
  }
  if (normalized.includes('data structures') && rating >= 1600) {
    return 'segment_trees';
  }
  if (normalized.includes('data structures')) {
    return 'data_structures_core';
  }
  if (normalized.includes('dp')) {
    return rating >= 1550 ? 'dp_transitions' : 'dp_states';
  }
  if (normalized.includes('dfs and similar') || normalized.includes('graphs')) {
    return 'graph_traversal';
  }
  if (normalized.includes('binary search')) {
    return rating >= 1350 ? 'binary_search_answer' : 'binary_search';
  }
  if (normalized.includes('two pointers')) {
    return 'two_pointers';
  }
  if (normalized.includes('combinatorics') || normalized.includes('bitmasks')) {
    return 'combinatorics_bitmasks';
  }
  if (normalized.includes('number theory') || normalized.includes('math')) {
    return 'number_theory_basics';
  }
  if (normalized.includes('greedy')) {
    return 'greedy_algorithms';
  }
  if (normalized.includes('sortings')) {
    return 'sorting_searching';
  }
  if (normalized.includes('brute force') || normalized.includes('implementation')) {
    return rating >= 1200 ? 'recursion_basics' : 'arrays_strings';
  }
  return 'arrays_strings';
}
