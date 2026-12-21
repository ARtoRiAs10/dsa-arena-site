/* Pure algorithm frame generators + helpers for the interactive labs. */
export function bubbleSortFrames(input) {
  const a = [...input]
  const frames = []
  const n = a.length
  const sorted = new Set()
  for (let i = 0; i < n - 1; i++) {
    let swapped = false
    for (let j = 0; j < n - 1 - i; j++) {
      frames.push({ arr: [...a], i: j, j: j + 1, swapped: null, sorted: [...sorted] })
      if (a[j] > a[j + 1]) {
        ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
        swapped = true
        frames.push({ arr: [...a], i: j, j: j + 1, swapped: true, sorted: [...sorted] })
      } else {
        frames.push({ arr: [...a], i: j, j: j + 1, swapped: false, sorted: [...sorted] })
      }
    }
    sorted.add(n - 1 - i)
    if (!swapped) break
  }
  frames.push({ arr: [...a], i: -1, j: -1, swapped: null, sorted: a.map((_, i) => i) })
  return frames
}

export function binarySearchFrames(input, target) {
  const a = [...input].sort((x, y) => x - y)
  const frames = []
  let lo = 0, hi = a.length - 1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    let cmp = 0
    if (a[mid] === target) cmp = 0
    else if (a[mid] < target) cmp = -1
    else cmp = 1
    frames.push({ arr: [...a], lo, hi, mid, cmp, found: a[mid] === target })
    if (a[mid] === target) break
    if (a[mid] < target) lo = mid + 1
    else hi = mid - 1
  }
  if (!frames.length) frames.push({ arr: [...a], lo, hi, mid: -1, cmp: 0, found: false })
  return frames
}

export function bfsGridFrames(grid, start = [0, 0], goal = null) {
  const R = grid.length, C = grid[0].length
  const g = grid.map((r) => [...r])
  const goalPos = goal || [R - 1, C - 1]
  const q = [start]
  const visited = new Set([start.join(',')])
  const parent = new Map()
  const frames = []
  let goalReached = false
  let head = 0
  while (head < q.length) {
    const [r, c] = q[head++]
    frames.push({ grid: g.map((row) => [...row]), current: [r, c], visited: [...visited].map((s) => s.split(',').map(Number)), found: r === goalPos[0] && c === goalPos[1] })
    if (r === goalPos[0] && c === goalPos[1]) { goalReached = true; break }
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc
      if (nr < 0 || nc < 0 || nr >= R || nc >= C || g[nr][nc] === 1) continue
      const key = `${nr},${nc}`
      if (visited.has(key)) continue
      visited.add(key); parent.set(key, `${r},${c}`); q.push([nr, nc])
    }
  }
  let path = []
  if (goalReached) {
    let cur = goalPos.join(',')
    while (cur) { path.push(cur.split(',').map(Number)); cur = parent.get(cur) }
    path.reverse()
  }
  return { frames, path, reached: goalReached }
}

export function slidingWindowFrames(arr, k) {
  const frames = []
  let sum = 0
  for (let i = 0; i < Math.min(k, arr.length); i++) sum += arr[i]
  let best = sum, bestL = 0
  frames.push({ arr: [...arr], l: 0, r: Math.min(k, arr.length) - 1, sum, best, bestL })
  for (let r = k; r < arr.length; r++) {
    sum += arr[r] - arr[r - k]
    const l = r - k + 1
    if (sum > best) { best = sum; bestL = l }
    frames.push({ arr: [...arr], l, r, sum, best, bestL })
  }
  return { frames, best, bestL }
}

export function lcsTable(a, b) {
  const n = a.length, m = b.length
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1])
  }
  // reconstruct
  let i = n, j = m, out = ''
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) { out = a[i - 1] + out; i--; j-- }
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--
    else j--
  }
  return { dp, length: dp[n][m], lcs: out }
}

export function lcsFrames(a, b) {
  const { dp, length, lcs } = lcsTable(a, b)
  const frames = []
  const n = a.length, m = b.length
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    frames.push({ i, j, dp: dp.slice(0, i + 1).map((row) => row.slice(0, j + 1)), match: a[i - 1] === b[j - 1], value: dp[i][j] })
  }
  return { frames, length, lcs, dp }
}
