/* Real-world engineering applications, company interview questions and Codeforces appearances per lesson. */
const CF = (name, url, why) => ({ name, url, why })
export const REAL_WORLD = {
  'big-o': {
    usedIn: ['Database query planners estimate rows/operations before choosing index scans vs joins.', 'Netflix/Google services set latency budgets per RPC and alert on p99; engineers drop O(n²) paths that explode at 10× traffic.', 'Python’s list slicing/copying in hot loops is a classic production performance bug.'],
    interview: [
      { q: '“Your API times out at 100k items but worked at 10k. Diagnose it.”', context: 'Amazon/Microsoft live debugging', answer: 'Look for O(n²) nested scans/duplicate checks, O(n) membership in lists instead of sets, repeated DB queries (N+1), or sorting per iteration. Measure then replace with hash map/index/prefix sums or batch queries.' },
      { q: '“What’s the complexity of your solution, and can you do better?”', context: 'Google/Amazon every coding round', answer: 'State time and space precisely from loops/recursion; propose a bottleneck tradeoff (e.g., O(n²)→O(n log n) via sort+two pointers or O(n) with hashmap), then implement and test.' },
    ],
    cf: [CF('4A Watermelon', 'https://codeforces.com/problemset/problem/4/A', 'First implementation/clarity warm-up.'), CF('158A Next Round', 'https://codeforces.com/problemset/problem/158/A', 'Basic array + counting in O(n).')],
  },
  'space-tradeoffs': {
    usedIn: ['Prefix sums/Fenwick trees trade O(n) memory for O(1)/O(log n) queries in analytics and ad-tech dashboards.', 'Embedding stores choose quantization (PQ/IVF) to trade recall for RAM at scale.', 'Streaming algorithms use sketches (HyperLogLog) to trade exactness for memory.'],
    interview: [
      { q: '“n = 2×10^5, q = 2×10^5 range sum queries. How do you handle it?”', context: 'Amazon/Google + CF Div2 C/D', answer: 'Static array → prefix sums O(n) build, O(1) query. With point updates → Fenwick/segment tree O(log n). State memory and 64-bit sums.' },
      { q: '“How do you handle a 10^7-element array under 256 MB?”', context: 'HFT/low-latency coding', answer: 'Estimate 10^7 × 4 bytes = 40 MB per int array; avoid n×n matrices and unnecessary copies, use flat/contiguous arrays, coordinate compression, and iterate in place.' },
    ],
    cf: [CF('706B Interesting drink', 'https://codeforces.com/problemset/problem/706/B', 'Binary search per query after sorting.'), CF('433B Kuriyama Mirai’s Stones', 'https://codeforces.com/problemset/problem/433/B', 'Prefix sums vs sorted prefix sums.')],
  },
  'two-pointers': {
    usedIn: ['Merging sorted event streams/time-series data (market data, logs) uses two pointers.', 'Two-sum/triplet dedupe in ad targeting and fraud feature generation.', 'In-place filtering/compaction avoids allocations in latency-sensitive C++ pipelines.'],
    interview: [
      { q: '“Find all unique triplets summing to zero.”', context: 'Amazon/Microsoft/Google classic (LeetCode 15)', answer: 'Sort, fix i, run opposite-end two pointers for the remaining pair; skip duplicate i/l/r. O(n²) time, O(1) extra (excluding sort).' },
      { q: '“Merge two sorted arrays in place with O(1) extra space.”', context: 'HFT/embedded-style interview', answer: 'Start from the end of the larger array with two read pointers and one write pointer; place the larger element; handle remaining left elements. O(n+m).' },
    ],
    cf: [CF('6C Alice, Bob and Chocolate', 'https://codeforces.com/problemset/problem/6/C', 'Two pointers from both ends.'), CF('279B Books', 'https://codeforces.com/problemset/problem/279/B', 'Sliding window / two pointers.')],
  },
  'sliding-window': {
    usedIn: ['Network telemetry: max packets/errors in any k-second window.', 'Rate limiting and anomaly detection over rolling windows of events.', 'Log dedupe/anagram detection and genomic k-mer scanning.'],
    interview: [
      { q: '“Longest substring without repeating characters.”', context: 'Amazon/Microsoft/Google top-frequency question (LeetCode 3)', answer: 'Sliding window with last index map: expand r; if char seen inside window move l to last+1; track max length. O(n).' },
      { q: '“Minimum window substring containing all characters of T.”', context: 'Google/Amazon hard-string follow-up (LeetCode 76)', answer: 'Sliding window with need/have counts and a matched counter; expand until valid, shrink while valid to minimize, then continue. O(n+m).' },
    ],
    cf: [CF('580B Kefa and Company', 'https://codeforces.com/problemset/problem/580/B', 'Sliding window over sorted friends within budget.'), CF('279B Books', 'https://codeforces.com/problemset/problem/279/B', 'Longest window with sum constraint.')],
  },
  'prefix-difference': {
    usedIn: ['Analytics: cumulative sums, cohort deltas and range-update batch jobs.', 'Image/video processing uses 2D prefix sums (integral images) for O(1) box filters.', 'Ad servers use difference arrays for bulk campaign flight updates.'],
    interview: [
      { q: '“Count subarrays with sum equal to k (negative numbers allowed).”', context: 'Amazon/Meta/Google (LeetCode 560)', answer: 'Running prefix sum; count previous prefixes equal to current − k in a hashmap; initialize {0:1}. O(n) time/space.' },
      { q: '“Apply 10^5 range increments to an array, then output final values.”', context: 'Microsoft/Codeforces-style', answer: 'Difference array diff[l]+=v, diff[r+1]-=v per update; one prefix pass at end. O(n + q).' },
    ],
    cf: [CF('466C Number of Ways', 'https://codeforces.com/problemset/problem/466/C', 'Prefix sums split into three equal parts.'), CF('816B Karen and Coffee', 'https://codeforces.com/problemset/problem/816/B', 'Difference array + prefix counts.')],
  },
  'hash-patterns': {
    usedIn: ['Databases hash-join build a hash table on the smaller relation (classic query execution operator).', 'Redis/DynamoDB shard and index by hashed keys; caches use hash maps for O(1) lookups.', 'Deduplication pipelines use content hashes/sets to detect duplicates.'],
    interview: [
      { q: '“Two Sum in one pass.”', context: 'Amazon/Microsoft/Google warm-up (LeetCode 1)', answer: 'Map value→index; for each x check target−x before inserting. O(n) expected time, O(n) space; mention collision worst-case.' },
      { q: '“Design a hash map with average O(1) lookups; how do you handle collisions?”', context: 'HFT/low-latency C++ interview', answer: 'Array of buckets + hash function; chaining with linked lists or open addressing (linear/robin-hood probing); discuss load factor/resizing, cache locality, adversarial hash hacks and deterministic hashing.' },
    ],
    cf: [CF('4C Registration System', 'https://codeforces.com/problemset/problem/4/C', 'Classic unordered_map/set naming collisions.'), CF('702B Powers of Two', 'https://codeforces.com/problemset/problem/702/B', 'Hash map counting complements.')],
  },
  'kmp-z-hash': {
    usedIn: ['grep/editor search and intrusion detection scan patterns in text at line rate.', 'Bioinformatics matches DNA motifs/reads in genomes (KMP/Aho-Corasick/suffix structures).', 'Content-addressed systems and Rabin fingerprints use rolling hashes for chunking/dedupe (e.g., rsync-like delta sync).'],
    interview: [
      { q: '“Implement strStr and explain KMP.”', context: 'Microsoft/Amazon/Google string round', answer: 'Brute force O(nm) baseline; prefix function pi gives fallback on mismatch → O(n+m); after full match set j=pi[j−1]. Mention Z-function/rolling hash alternatives.' },
      { q: '“Find the shortest period of a string.”', context: 'CF/Google strings', answer: 'Compute pi; p = n − pi[n−1]; if n % p == 0 then p is minimal period else n. O(n).' },
    ],
    cf: [CF('471D MUH and Cube Walls', 'https://codeforces.com/problemset/problem/471/D', 'KMP on difference arrays.'), CF('126B Password', 'https://codeforces.com/problemset/problem/126/B', 'Prefix-function/Z-function border matching.')],
  },
  'stack-deque': {
    usedIn: ['Parser/compiler uses stacks for expression evaluation and syntax matching.', 'Trading systems use monotonic structures/deques for rolling max/min and order-book best prices.', 'Browser back/forward and undo/redo use stacks; rate limiters use sliding-window deques.'],
    interview: [
      { q: '“Next greater element for every item.”', context: 'Google/Amazon/CF', answer: 'Monotonic decreasing stack of indices; when current > stack top, pop and record current as next greater. O(n).' },
      { q: '“Sliding window maximum in O(n).”', context: 'Amazon/Microsoft/HFT (LeetCode 239)', answer: 'Monotonic deque of indices with decreasing values; remove out-of-window from front, pop smaller from back, output front. O(n).' },
    ],
    cf: [CF('5C Longest Regular Bracket Sequence', 'https://codeforces.com/problemset/problem/5/C', 'Stack of unmatched brackets + DP lengths.'), CF('1313C2 Skyscrapers', 'https://codeforces.com/problemset/problem/1313/C2', 'Monotonic stack nearest smaller element.')],
  },
  'heaps-topk': {
    usedIn: ['News feeds/trending compute top-K items with bounded heaps.', 'Dijkstra/A* pathfinding and schedulers use priority queues.', 'HFT order books use heaps/maps for best bid/ask when price levels update.'],
    interview: [
      { q: '“Kth largest element in a stream.”', context: 'Amazon/Google/HFT (LeetCode 703)', answer: 'Maintain min-heap of size K; push and pop when >K; root is kth largest. O(log K) per insert, O(K) memory.' },
      { q: '“Find median from data stream.”', context: 'Google/Amazon/HFT hard (LeetCode 295)', answer: 'Two heaps: max-heap lower half, min-heap upper half; rebalance sizes differ ≤1; median from tops. O(log n) add, O(1) query.' },
    ],
    cf: [CF('1353D Constructing the Array', 'https://codeforces.com/problemset/problem/1353/D', 'Priority queue on intervals.'), CF('1106E Lunar New Year and Red Envelopes', 'https://codeforces.com/problemset/problem/1106/E', 'Heap + DP scheduling at higher rating.')],
  },
  'linked-lists': {
    usedIn: ['LRU/LFU caches (Redis-like eviction, OS page caches) combine hash maps with intrusive doubly linked lists.', 'Kernel/scheduler run queues and free lists use intrusive linked structures for O(1) splice.', 'Streaming dedupe windows and order-book FIFO queues use doubly linked lists.'],
    interview: [
      { q: '“Design and implement an LRU cache.”', context: 'Amazon/Microsoft/Google top design question (LeetCode 146)', answer: 'Hash map key→node; doubly linked list MRU→LRU with dummy head/tail; get moves node front; put inserts/updates and evicts tail when over capacity. O(1) average.' },
      { q: '“Find the start of a cycle in a linked list.”', context: 'Amazon/Microsoft (LeetCode 142)', answer: 'Floyd: find meeting point with slow/fast; reset one pointer to head, move both one step until meeting → cycle start. O(n) time, O(1) space.' },
    ],
    cf: [CF('1154E Two Teams', 'https://codeforces.com/problemset/problem/1154/E', 'Doubly linked list/order-statistics simulation of removals.'), CF('1131D Gourmet choice', 'https://codeforces.com/problemset/problem/1131/D', 'Graph/DSU, related pointer/topological structures.')],
  },
  backtracking: {
    usedIn: ['Constraint solvers (scheduling, Sudoku, SAT/CP solvers) explore with pruning.', 'Package managers/compilers do backtracking search with memoization/pruning.', 'Password/pattern search, route enumeration and combinatorial testing use backtracking with symmetry breaking.'],
    interview: [
      { q: '“Generate all valid IP addresses from a string.”', context: 'Amazon/Microsoft/Google (LeetCode 93)', answer: 'DFS choose segment lengths 1–3, validate 0–255 and no leading zeros unless single 0; stop when 4 parts consume string. Prune when remaining chars cannot fill parts.' },
      { q: '“Solve N-Queens and return all distinct board configurations.”', context: 'Google/Amazon hard backtracking', answer: 'Place row by row; track columns, diagonals (r−c, r+c) in sets; try columns, recurse, un-mark. O(n!) worst case but pruned heavily.' },
    ],
    cf: [CF('1006F Xor-Paths', 'https://codeforces.com/problemset/problem/1006/F', 'Meet-in-the-middle over grid paths.')],
  },
  'tree-traversals': {
    usedIn: ['Filesystem/JSON/Markdown AST processing (preorder/postorder) in compilers and build tools.', 'DOM rendering and UI diffing traverse trees; LCA/binary lifting used in network routing and version trees.', 'Database B-tree/segment-tree traversals apply the same recursive divide-and-conquer pattern.'],
    interview: [
      { q: '“Maximum path sum in a binary tree.”', context: 'Google/Amazon/Microsoft hard (LeetCode 124)', answer: 'DFS returns max downward gain (can be 0); at each node update global answer with left+node+right; ignore negative branches. O(n).' },
      { q: '“Lowest common ancestor of two nodes, many queries.”', context: 'Google/Meta + CF', answer: 'Preprocess depth + binary lifting up[k][v] in O(n log n); answer each query in O(log n) by lifting deeper node then both. Mention Euler tour + RMQ for O(1).' },
    ],
    cf: [CF('580C Kefa and Park', 'https://codeforces.com/problemset/problem/580/C', 'DFS with path constraint.'), CF('161D Distance in Tree', 'https://codeforces.com/problemset/problem/161/D', 'Tree DP counting paths of length k.')],
  },
  'bfs-dfs': {
    usedIn: ['Social networks use BFS/DFS for degrees of connection, recommendations and fraud rings.', 'Cloud/network tools compute reachability, SCCs and dependency cycles (build systems detect cycles).', 'Maps/games use BFS on grids/state graphs for shortest unweighted paths.'],
    interview: [
      { q: '“Number of islands in a grid.”', context: 'Amazon/Google/Meta common (LeetCode 200)', answer: 'Iterate cells; when land found, BFS/DFS flood-fill mark visited; increment count. O(RC) time; iterative to avoid recursion limit. Union-find also works.' },
      { q: '“Course schedule — can all courses be finished?”', context: 'Amazon/Google (LeetCode 207)', answer: 'Directed cycle detection via Kahn topological sort (indegree queue) or DFS colors. If processed count == n → no cycle.' },
    ],
    cf: [CF('580C Kefa and Park', 'https://codeforces.com/problemset/problem/580/C', 'DFS counting valid root-leaf paths.'), CF('217A Ice Skating', 'https://codeforces.com/problemset/problem/217/A', 'Connected components in disguise (DFS/DSU).'), CF('877D Olya and Energy Drinks', 'https://codeforces.com/problemset/problem/877/D', 'BFS with optimization over grid.')],
  },
  'shortest-paths': {
    usedIn: ['Routing/navigation (Google Maps, network routing) uses Dijkstra/A* on weighted graphs.', 'Ride-hailing ETAs and logistics optimize travel time with variants of shortest path.', 'HFT/circuit timing and dependency analysis use DAG shortest paths / Bellman-Ford for difference constraints.'],
    interview: [
      { q: '“Network delay time: minimum time for signal to reach all nodes.”', context: 'Amazon/Google (LeetCode 743)', answer: 'Dijkstra from source with min-heap; answer is max dist if all reachable else −1. O((V+E) log V).' },
      { q: '“Cheapest flights within k stops.”', context: 'Google/Amazon harder graph (LeetCode 787)', answer: 'Bellman-Ford layered relaxation for k+1 rounds (or Dijkstra on state (node, stops)); O(k·E). Mention constraints/pitfalls (no revisit beyond k).' },
    ],
    cf: [CF('20C Dijkstra?', 'https://codeforces.com/problemset/problem/20/C', 'Classic Dijkstra + path reconstruction.'), CF('449B Jzzhu and Cities', 'https://codeforces.com/problemset/problem/449/B', 'Dijkstra with multiple sources / shortcut counting.'), CF('601A The Two Routes', 'https://codeforces.com/problemset/problem/601/A', 'Shortest path in graph and complement via BFS.')],
  },
  'dp-core': {
    usedIn: ['Resource allocation/budgeting (ads, cloud capacity, portfolio selection) uses knapsack-style DP.', 'Edit distance/LCS underpin diff tools, spell correction and DNA alignment.', 'LIS/LCS-style DP appears in scheduling and sequence analytics.'],
    interview: [
      { q: '“Coin Change — fewest coins for amount.”', context: 'Amazon/Microsoft/Google (LeetCode 322)', answer: 'dp[0]=0, dp[x]=1+min(dp[x−coin]); iterate coins/amount in order for unbounded reuse; return −1 if INF. O(amount×coins).' },
      { q: '“Longest Increasing Subsequence.”', context: 'Google/Amazon/HFT (LeetCode 300)', answer: 'O(n²) DP dp[i]=1+max dp[j] for j<i and a[j]<a[i]; or O(n log n) patience tails with lower_bound. Explain both and reconstruction.' },
    ],
    cf: [CF('455A Boredom', 'https://codeforces.com/problemset/problem/455/A', '1D DP on values.'), CF('474D Flowers', 'https://codeforces.com/problemset/problem/474/D', 'Counting DP with prefix sums.'), CF('977F Consecutive Subsequence', 'https://codeforces.com/problemset/problem/977/F', 'Map-based LIS variant.')],
  },
  'dp-advanced': {
    usedIn: ['Route planning with subsets (TSP-like) uses bitmask DP for small n.', 'Tree DP for network design/knapsack on hierarchy; interval DP for parsing/matrix-chain/optimal BST.', 'Digit DP used in counting/audit and privacy (counting numbers meeting digit properties).'],
    interview: [
      { q: '“Word Break / palindrome partitioning.”', context: 'Google/Amazon/CF DP', answer: 'State dp[i]=can segment prefix i; transition j<i where dp[j] and s[j:i] valid (use trie/hash/precomputed palindromes to speed checks); reconstruct path with parent pointers.' },
      { q: '“Travelling salesman with n ≤ 20.”', context: 'Google/HFT/CF bitmask DP', answer: 'dp[mask][last] min cost to visit mask ending at last; transition add unvisited neighbor; O(2^n n²), memory O(2^n n).' },
    ],
    cf: [CF('431C k-Tree', 'https://codeforces.com/problemset/problem/431/C', 'Path-count DP on tree of allowed steps.'), CF('161D Distance in Tree', 'https://codeforces.com/problemset/problem/161/D', 'Tree DP on pairs by distance.'), CF('1006F Xor-Paths', 'https://codeforces.com/problemset/problem/1006/F', 'Meet-in-the-middle DP on grid paths.')],
  },
  'greedy-proofs': {
    usedIn: ['Interval scheduling powers calendar/room allocation and CPU job schedulers.', 'Huffman coding/compression and MST are greedy algorithms chosen by exchange proofs.', 'Cache eviction/online matching and ad auction pacing use greedy heuristics validated against adversarial cases.'],
    interview: [
      { q: '“Meeting rooms II — minimum rooms needed.”', context: 'Amazon/Google/Microsoft (LeetCode 253)', answer: 'Sort by start; min-heap of end times; if current start ≥ earliest end reuse room (pop/push), else new room. O(n log n). Alternative sweep-line events +1/−1.' },
      { q: '“Jump Game — can you reach the end?”', context: 'Amazon/Google (LeetCode 55)', answer: 'Greedy track farthest reachable: if i>reach return false; reach=max(reach,i+nums[i]). O(n), O(1). Prove invariant reach is max reachable index.' },
    ],
    cf: [CF('489B BerSU Ball', 'https://codeforces.com/problemset/problem/489/B', 'Greedy matching after sorting.'), ],
  },
  'bit-math': {
    usedIn: ['Bitmasks represent sets/flags in permission systems, feature flags and game states.', 'XOR tricks power checksums, single-error correction and parity checks in storage/networking.', 'Modular arithmetic/combinatorics underpins cryptography, hashing, ranking systems and count-under-mod problems.'],
    interview: [
      { q: '“Single Number — every element appears twice except one.”', context: 'Amazon/Google/Microsoft (LeetCode 136)', answer: 'XOR all values; pairs cancel, leaving unique value. O(n), O(1). Extend to two unique numbers by partitioning by a differing bit.' },
      { q: '“Count primes less than n.”', context: 'Amazon/Microsoft/CF (LeetCode 204)', answer: 'Sieve of Eratosthenes O(n log log n), mark multiples from i²; return count. Mention linear sieve if multiplicative functions needed.' },
    ],
    cf: [CF('1095C Powers Of Two', 'https://codeforces.com/problemset/problem/1095/C', 'Bit decomposition + greedy.'), CF('776B Sherlock and his girlfriend', 'https://codeforces.com/problemset/problem/776/B', 'Sieve/primality coloring.'), CF('1542C Strange Function', 'https://codeforces.com/problemset/problem/1542/C', 'LCM/modular math for counting.')],
  },
  'fenwick-segtree': {
    usedIn: ['Fenwick trees power order-statistics/ranking (e.g., leaderboard ranks, streaming inversions).', 'Segment trees handle range min/max/sum with updates in production metrics/dashboards and game query systems.', 'Sparse tables used for static RMQ in LCA and range-min tasks.'],
    interview: [
      { q: '“Range Sum Query — Mutable (point update + range sum).”', context: 'Google/Amazon/HFT (LeetCode 307)', answer: 'Fenwick tree O(log n) update/query (prefix diff) or segment tree O(log n) range query. Discuss memory constants and when Fenwick suffices.' },
      { q: '“Count inversions in an array of 2×10^5 elements.”', context: 'Google/Amazon/CF', answer: 'Coordinate compress + Fenwick counts seen values; for each x, add (i − count≤x). Or merge sort divide-and-conquer. O(n log n).' },
    ],
    cf: [CF('339D Xenia and Bit Operations', 'https://codeforces.com/problemset/problem/339/D', 'Segment tree alternating OR/ XOR levels.'), CF('61E Enemy is weak', 'https://codeforces.com/problemset/problem/61/E', 'Fenwick/BIT counting inversions-style pairs.'), CF('459D Pashmak and Parmida’s problem', 'https://codeforces.com/problemset/problem/459/D', 'Fenwick offline counting.')],
  },
  'offline-trees': {
    usedIn: ['Mo’s algorithm/offline queries avoid dynamic structures in analytics/log queries where all queries are known.', 'Binary lifting/HLD used in network topology, file version trees, dependency resolution and game tree queries.', 'Treaps/ordered sets used in memory allocators, databases and computational geometry.'],
    interview: [
      { q: '“Explain heavy-light decomposition and when you need it.”', context: 'Google/CF 2000+ / HFT infra', answer: 'HLD splits tree paths into O(log n) heavy chains; combine with segment tree to answer path sums/min/max with point/range updates in O(log² n). Needed when path queries + updates on 2×10^5-node trees.' },
      { q: '“Offline vs online range queries: how does Mo’s algorithm help?”', context: 'CF advanced / search infra', answer: 'If all queries are known and add/remove is O(1), sort queries in √n blocks to bound pointer movement to O((n+q)√n), avoiding log-factor structures or enabling non-invertible aggregates.' },
    ],
    cf: [CF('220B Little Elephant and Array', 'https://codeforces.com/problemset/problem/220/B', 'Mo’s algorithm counting frequencies.'), CF('375D Tree and Queries', 'https://codeforces.com/problemset/problem/375/D', 'DSU on tree / offline subtree queries.'), CF('161D Distance in Tree', 'https://codeforces.com/problemset/problem/161/D', 'Tree DP / decomposition.')],
  },
  'flows-scc': {
    usedIn: ['Bipartite matching powers ride-hailing dispatch, ad allocation and task assignment.', 'Max-flow/min-cut used in network design, image segmentation and project selection.', 'SCC condensation used in build systems/package managers to detect cycles and order strongly connected modules.'],
    interview: [
      { q: '“Check if a build graph has a cycle / find SCCs.”', context: 'Google/Meta build systems', answer: 'DFS with colors or Tarjan/Kosaraju O(V+E); condensation DAG gives topological build order. Mention Kahn as simpler cycle check.' },
      { q: '“Model a job-worker assignment with capacities.”', context: 'Uber/Amazon/HFT scheduling', answer: 'Bipartite graph source→jobs→workers→sink with capacities; Dinic/Hopcroft-Karp for max matching; costs → min-cost max-flow with potentials.' },
    ],
    cf: [CF('118E Bertown roads', 'https://codeforces.com/problemset/problem/118/E', 'DFS bridges/SCC connectivity.'), CF('498C Array and Operations', 'https://codeforces.com/problemset/problem/498/C', 'Bipartite matching via prime factor split.'), ],
  },
  'strings-geo': {
    usedIn: ['Aho-Corasick/SAM power antivirus/intrusion signatures, spellcheckers and DNA motif search.', 'Game theory (Sprague-Grundy) used in combinatorial game AI and allocation games.', 'Computational geometry powers maps, collision detection, convex hulls in ML/robotics and HFT chart/price level algorithms.'],
    interview: [
      { q: '“Given many patterns, find all occurrences in a text.”', context: 'Google/security/HFT log scanning', answer: 'Aho-Corasick trie + failure links in O(total pattern + text + matches); fall back to KMP per pattern if few patterns, or rolling hash if approximate/fixed length.' },
      { q: '“Convex hull of 10^5 points.”', context: 'Google/CF geometry', answer: 'Sort points lexicographically, monotone chain with orientation cross product popping non-left turns; O(n log n). Watch collinear points and duplicates.' },
    ],
    cf: [CF('126B Password', 'https://codeforces.com/problemset/problem/126/B', 'Z-function/KMP borders.'), CF('432D Prefixes and Suffixes', 'https://codeforces.com/problemset/problem/432/D', 'Z-function occurrence counting.'), CF('1033C Permutation Game', 'https://codeforces.com/problemset/problem/1033/C', 'Game theory/DP on permutation graph.')],
  },
  'low-latency': {
    usedIn: ['Exchanges/HFT firms (Citadel Securities, Jane Street, Jump, HRT) use lock-free ring buffers, preallocated memory pools and cache-aligned structures to hit microsecond/nanosecond budgets.', 'Kernel-bypass networking (DPDK, Solarflare/Onload, io_uring) and busy-spin threads reduce syscall/jitter overhead.', 'Matching engines keep price-level FIFO queues in contiguous/hashed structures for deterministic O(1)-amortized updates.'],
    interview: [
      { q: '“Implement a bounded SPSC queue without locks.”', context: 'HFT/Citadel/HRT systems interview', answer: 'Power-of-two ring buffer; producer writes at head with release, checks tail with acquire; consumer reads tail with acquire, advances release; align head/tail to separate cache lines to avoid false sharing; discuss full/empty discrimination and memory ordering.' },
      { q: '“Why can std::vector push_back hurt a latency-critical loop, and what do you do?”', context: 'HFT C++ interview', answer: 'Reallocation copies elements and can cause unpredictable latency spikes; reserve capacity up front, use fixed-size arrays/memory pools, or chunked/deque-like structures with no hot-path allocation.' },
    ],
    cf: [CF('339D Xenia and Bit Operations', 'https://codeforces.com/problemset/problem/339/D', 'Fast segment tree implementation under tight time limits.'), CF('1100F Ivan and Burgers', 'https://codeforces.com/problemset/problem/1100/F', 'Linear basis / bit manipulation optimization.')],
  },
  'hft-interview': {
    usedIn: ['HFT interviews at Optiver/IMC/Jane Street/Citadel often include expected-value puzzles, probability games and market-making simulations.', 'Trading firms test C++ memory model/atomics, cache behavior and networking for low-latency roles.', 'Market microstructure (spread, adverse selection, inventory) is core to quant developer/trading systems roles.'],
    interview: [
      { q: '“What is the expected number of coin flips to see HH?”', context: 'HFT probability round', answer: 'Set states: E0=1+0.5E0+0.5E1, E1=1+0.5E0 (tail resets); solve E0=6. Always define states/conditioning explicitly; mention linearity/pattern matching alternative.' },
      { q: '“You quote a two-sided market around fair value. How do you make money and what are the risks?”', context: 'Optiver/IMC market-making game', answer: 'Earn half-spread on filled round trips; risks: adverse selection (informed flow picks you off), inventory/directional risk, fees, latency. Adjust quotes/skew inventory, widen in volatility, track PnL = edge×fills − adverse selection − fees.' },
    ],
    cf: [CF('1033C Permutation Game', 'https://codeforces.com/problemset/problem/1033/C', 'Combinatorial game DP (winning/losing states).'), CF('786A Berzerk', 'https://codeforces.com/problemset/problem/786/A', 'Game theory on graph states.')],
  },
  'faang-loops': {
    usedIn: ['Google’s hiring committee reads interview packets with coding, design and Googleyness signals; clean code + complexity reasoning matter.', 'Amazon’s bar raiser explicitly probes Leadership Principles via STAR follow-ups; metrics/ownership decide.', 'Microsoft rounds blend coding, debugging and collaborative design; test-driven communication is valued.'],
    interview: [
      { q: '“Tell me about a time you disagreed with a teammate.”', context: 'Amazon/Google behavioral', answer: 'STAR: brief situation, your task, specific actions (data, listening, proposal), measurable result, and reflection. Align to principles (Have Backbone; Disagree and Commit / Googleyness). Avoid blaming others.' },
      { q: '“Why Amazon / Google / Microsoft?”', context: 'Hiring manager/behavioral', answer: 'Connect specific company practices (customer obsession/ownership, scale/research rigor, developer/collaboration culture) to your concrete experiences and what you want to build; keep it genuine and role-specific.' },
    ],
    cf: [CF('4A Watermelon', 'https://codeforces.com/problemset/problem/4/A', 'Warm-up under time pressure like easy interview screening.'), CF('706B Interesting drink', 'https://codeforces.com/problemset/problem/706/B', 'Binary search clean implementation + edge cases.')],
  },
  'hft-process': {
    usedIn: ['HFT loops combine online assessments (coding + probability/aptitude), phone screens and onsites with algorithms, systems/C++, probability/market-making and behavioral rounds.', 'Firms like Jane Street/HRT/Optiver/IMC emphasize reasoning aloud, bug-free code without IDE and expected-value thinking under uncertainty.', 'Trading system roles test Linux networking, concurrency, cache/memory layout and deterministic replay in addition to DSA.'],
    interview: [
      { q: '“Estimate how many golf balls fit in a 747” / Fermi estimation.', context: 'HFT/quant estimation puzzle', answer: 'Break into dimensions with clear assumptions, compute order of magnitude, sanity-check. Interviewers score structured decomposition and communication, not the exact number.' },
      { q: '“What happens when you increment a shared counter from two threads?”', context: 'HFT C++/concurrency', answer: 'Non-atomic read-modify-write is a data race (UB in C++): both may read same old value and lose an update. Use std::atomic fetch_add with appropriate memory order or single-writer design; discuss cache bouncing.' },
    ],
    cf: [CF('4C Registration System', 'https://codeforces.com/problemset/problem/4/C', 'Fast hash-based implementation under time pressure.')],
  },
  'cf-ladder': {
    usedIn: ['Competitive programmers at Candidate Master (~1900–2100+) typically solve Div2 A–D consistently, upsolve E/F, and maintain tested templates for segtree/DSU/Dijkstra/mod math.', 'Codeforces rating bands correlate with topic mastery; problem tags/editorials are used for targeted weak-spot training.', 'Contest strategy (fast easy solves, zero WA, stress testing) materially affects rating changes.'],
    interview: [
      { q: '“You’re rated 1300 and stuck. What is your training plan to reach 1600?”', context: 'Codeforces coaching/CF IM path', answer: 'Target 1400–1600 tags: binary search, two pointers, prefix sums, heaps, DSU, basic DP, graphs. 4–5 problems/day, 2 virtual contests weekly, mandatory upsolving + editorials, stress test, bug journal.' },
      { q: '“Why does upsolving matter more than solving more 800-rated problems?”', context: 'CF strategy / learning science', answer: 'Growth happens at the edge of ability. Upsolving problems you couldn’t solve forces new observations/patterns; easy repeats build speed but plateau rating.' },
    ],
    cf: [CF('4C Registration System', 'https://codeforces.com/problemset/problem/4/C', '800–1000 implementation/hash baseline.'), CF('706B Interesting drink', 'https://codeforces.com/problemset/problem/706/B', '1100–1300 binary search transition.'), CF('20C Dijkstra?', 'https://codeforces.com/problemset/problem/20/C', '1500–1700 graph shortest-path milestone.')],
  },
  'cf-rating': {
    usedIn: ['Codeforces uses an Elo-like rating system; expected score E=1/(1+10^((Ropp−R)/400)) drives delta based on actual rank vs field.', 'Contest penalties (50 points per wrong submission + time) mean avoiding WA on A/B is worth more than risky late D/E attempts.', 'Virtual contests and post-contest retrospectives are standard practice among high-rated competitors.'],
    interview: [
      { q: '“How would you estimate the effect of rank and field strength on rating change?”', context: 'CF rating simulator / data question', answer: 'Convert rank to actual score (n−rank)/(n−1); performance rating from Elo inverse; new rating interpolates between current and performance with K-factor/scale. Show sensitivity to field strength and participant count.' },
      { q: '“You got WA twice on B and missed C by 2 minutes. What do you change next contest?”', context: 'CF contest retrospective', answer: 'Read B carefully and test edge cases before submit; write a small brute-force stress test; secure A–C points before chasing D; track time split per problem and WA causes in a journal.' },
    ],
    cf: [CF('Codeforces Div2/Div3 virtual contests', '', 'Simulate past contest with timer, then compute expected vs actual performance.')],
  },
}
