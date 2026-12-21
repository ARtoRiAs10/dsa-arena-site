/* Pure gamification engine: XP, levels, streaks, mastery, SRS, quests, badges. */
export const LEVEL_TITLES = [
  [0, 'Apprentice'],
  [250, 'Builder'],
  [650, 'Systems Thinker'],
  [1200, 'Scaler'],
  [2000, 'Distributed Engineer'],
  [3200, 'Staff Architect'],
  [5000, 'Principal Architect'],
]
export const XP = { lesson: 40, quizCorrect: 12, quizWrong: 2, visualizer: 25, flashcard: 6, mock: 80, cfDay: 20, quest: 50 }

export function createState() {
  return {
    version: 1,
    xp: 0,
    streak: 0,
    bestStreak: 0,
    lastActive: null,
    completedLessons: {},
    casesRead: {},
    visualizers: {},
    cfProgress: {},
    cfRating: 1200,
    cfHistory: [],
    quiz: { correct: 0, total: 0, byModule: {} },
    cards: {},
    cardsReviewed: 0,
    mocks: {},
    badges: [],
    activity: {},
    daily: { date: null, claimed: [] },
    settings: { theme: 'dark' },
  }
}

export function dayKey(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export function levelForXp(xp) {
  let idx = 0
  for (let i = 0; i < LEVEL_TITLES.length; i++) if (xp >= LEVEL_TITLES[i][0]) idx = i
  const [base, title] = LEVEL_TITLES[idx]
  const next = LEVEL_TITLES[idx + 1]
  const ceiling = next ? next[0] : base + 2000
  const progress = Math.min(1, (xp - base) / (ceiling - base))
  return { index: idx + 1, title, xpIntoLevel: xp - base, levelSpan: ceiling - base, nextXp: ceiling, progress }
}

export function touchStreak(state, today = new Date()) {
  const key = dayKey(today)
  if (state.lastActive === key) return state
  const yesterday = dayKey(new Date(today.getTime() - 86400000))
  state.streak = state.lastActive === yesterday ? state.streak + 1 : 1
  state.bestStreak = Math.max(state.bestStreak || 0, state.streak)
  state.lastActive = key
  if (typeof computeBadges === 'function') state.badges = computeBadges(state)
  return state
}

export function addXp(state, amount, today = new Date()) {
  touchStreak(state, today)
  const key = dayKey(today)
  state.xp = (state.xp || 0) + Math.max(0, Math.round(amount))
  state.activity = state.activity || {}
  state.activity[key] = (state.activity[key] || 0) + Math.max(0, Math.round(amount))
  state.badges = computeBadges(state)
  return state
}

export function recordQuizAnswer(state, { moduleId, correct, xp, today = new Date() }) {
  state.quiz = state.quiz || { correct: 0, total: 0, byModule: {} }
  const keyToday = dayKey(today)
  if (state.quiz.todayDate !== keyToday) {
    state.quiz.todayDate = keyToday
    state.quiz.todayCount = 0
  }
  state.quiz.todayCount = (state.quiz.todayCount || 0) + 1
  state.quiz.total += 1
  if (correct) state.quiz.correct += 1
  const m = (state.quiz.byModule[moduleId] = state.quiz.byModule[moduleId] || { correct: 0, total: 0 })
  m.total += 1
  if (correct) m.correct += 1
  addXp(state, correct ? xp ?? XP.quizCorrect : XP.quizWrong, today)
  return state
}

export function completeLesson(state, lessonId, today = new Date()) {
  const first = !state.completedLessons[lessonId]
  state.completedLessons[lessonId] = { at: dayKey(today) }
  if (first) addXp(state, XP.lesson, today)
  else touchStreak(state, today)
  state.badges = computeBadges(state)
  return { state, first }
}

export function completeVisualizer(state, id, today = new Date()) {
  const first = !state.visualizers[id]
  state.visualizers[id] = { at: dayKey(today) }
  if (first) addXp(state, XP.visualizer, today)
  else touchStreak(state, today)
  state.badges = computeBadges(state)
  return { state, first }
}

export function completeCfItem(state, id, today = new Date()) {
  const first = !state.cfProgress[id]
  state.cfProgress[id] = { at: dayKey(today) }
  if (first) addXp(state, XP.cfDay, today)
  else touchStreak(state, today)
  state.badges = computeBadges(state)
  return { state, first }
}

export function simulateContest(state, { rank, participants, fieldRating }, today = new Date()) {
  const r = Math.max(0, Math.min(4000, Number(state.cfRating) || 1200))
  const n = Math.max(2, Math.floor(Number(participants) || 1000))
  const rk = Math.max(1, Math.min(n, Math.floor(Number(rank) || 1)))
  const field = Math.max(0, Number(fieldRating) || r)
  const expectedScore = 1 / (1 + Math.pow(10, (field - r) / 400))
  const actual = (n - rk) / (n - 1)
  const perf = Math.round(field + 400 * Math.log10(Math.max(actual, 1e-6) / Math.max(1 - actual, 1e-6)))
  const next = Math.max(0, Math.round(r + 0.5 * (perf - r)))
  const delta = next - r
  state.cfRating = next
  state.cfHistory = [...(state.cfHistory || []), { date: dayKey(today), rank: rk, participants: n, rating: next, delta }].slice(-30)
  addXp(state, 30, today)
  state.badges = computeBadges(state)
  return { expectedScore, actual, performance: perf, newRating: next, delta }
}

/* Spaced repetition: SM-2 inspired with 4 buttons. */
export function reviewCard(state, cardId, grade, today = new Date()) {
  // grade: 0 again, 1 hard, 2 good, 3 easy
  const card = state.cards[cardId] || { interval: 0, ease: 2.5, reps: 0, lapses: 0, due: null }
  if (grade === 0) {
    card.interval = 0
    card.lapses += 1
    card.ease = Math.max(1.3, card.ease - 0.2)
    card.reps = 0
    card.due = dayKey(today)
  } else {
    const easeDelta = { 1: -0.15, 2: 0, 3: 0.15 }[grade] || 0
    card.ease = Math.max(1.3, Math.min(3.2, card.ease + easeDelta))
    card.reps += 1
    if (card.reps === 1) card.interval = grade === 3 ? 3 : 1
    else if (card.reps === 2) card.interval = grade === 1 ? 3 : grade === 3 ? 7 : 5
    else card.interval = Math.max(1, Math.round(card.interval * card.ease * (grade === 1 ? 0.7 : 1)))
    card.due = dayKey(new Date(today.getTime() + card.interval * 86400000))
  }
  state.cards[cardId] = card
  state.cardsReviewed = (state.cardsReviewed || 0) + 1
  addXp(state, XP.flashcard, today)
  return card
}

export function dueCards(state, allCards, today = new Date()) {
  const key = dayKey(today)
  return allCards.filter((c) => {
    const rec = state.cards[c.id]
    return !rec || !rec.due || rec.due <= key
  })
}

export function completeMock(state, promptId, score, today = new Date()) {
  const first = !state.mocks[promptId]
  state.mocks[promptId] = { score, at: dayKey(today) }
  addXp(state, XP.mock, today)
  state.badges = computeBadges(state)
  return { state, first }
}

export function completeVisualizerLegacy(state, id, today = new Date()) {
  return completeVisualizer(state, id, today)
}

export function moduleMastery(state, module, today = new Date()) {
  const lessons = module.lessons.length ? module.lessons.length : 1
  const done = module.lessons.filter((l) => state.completedLessons[l.id]).length
  const quiz = state.quiz.byModule[module.id]
  const accuracy = quiz && quiz.total ? quiz.correct / quiz.total : 0
  const progress = done / lessons
  const score = Math.round((progress * 0.65 + accuracy * 0.35) * 100)
  return { done, total: lessons, progress, accuracy, score, complete: done === lessons }
}

export function overallProgress(state, modules) {
  const total = modules.reduce((n, m) => n + m.lessons.length, 0)
  const done = modules.reduce((n, m) => n + m.lessons.filter((l) => state.completedLessons[l.id]).length, 0)
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 }
}

export function dailyQuests(state, today = new Date()) {
  const key = dayKey(today)
  if (!state.daily || state.daily.date !== key) state.daily = { date: key, claimed: [] }
  const xpToday = (state.activity && state.activity[key]) || 0
  const quests = [
    { id: 'xp60', label: 'Earn 60 XP today', target: 60, value: Math.min(60, xpToday), unit: 'XP' },
    { id: 'lesson1', label: 'Finish 1 lesson', target: 1, value: Object.values(state.completedLessons || {}).some((v) => v.at === key) ? 1 : 0, unit: 'lesson' },
    { id: 'quiz5', label: 'Answer 5 practice questions', target: 5, value: Math.min(5, state.quiz.todayCount && state.quiz.todayDate === key ? state.quiz.todayCount : 0), unit: 'Q' },
  ]
  return quests.map((q) => ({ ...q, done: q.value >= q.target, claimed: state.daily.claimed.includes(q.id) }))
}

export function claimQuest(state, questId, today = new Date()) {
  const q = dailyQuests(state, today).find((x) => x.id === questId)
  if (!q || !q.done || state.daily.claimed.includes(questId)) return false
  state.daily.claimed.push(questId)
  addXp(state, XP.quest, today)
  return true
}

export function computeBadges(state) {
  const doneLessons = Object.keys(state.completedLessons || {}).length
  const checks = [
    ['first-step', 'First Step', 'Complete your first lesson', doneLessons >= 1],
    ['five-lessons', 'Pattern Seeker', 'Complete 5 lessons', doneLessons >= 5],
    ['ten-lessons', 'Grinder', 'Complete 10 lessons', doneLessons >= 10],
    ['twenty-lessons', 'Algorithmist', 'Complete 20 lessons', doneLessons >= 20],
    ['quiz-ace', 'Quiz Ace', 'Hit 80% accuracy on 20+ answers', state.quiz && state.quiz.total >= 20 && state.quiz.correct / state.quiz.total >= 0.8],
    ['streak-3', 'Consistent', '3-day streak', (state.streak || 0) >= 3],
    ['streak-7', 'Relentless', '7-day streak', (state.streak || 0) >= 7],
    ['visualizer', 'Visual Learner', 'Run a visualizer lab', Object.keys(state.visualizers || {}).length >= 1],
    ['mock-ready', 'Interview Ready', 'Complete a timed mock', Object.keys(state.mocks || {}).length >= 1],
    ['cf-1300', 'Specialist', 'Reach CF 1300 in simulator', (state.cfRating || 0) >= 1300],
    ['cf-1600', 'Expert', 'Reach CF 1600 in simulator', (state.cfRating || 0) >= 1600],
    ['cf-1900', 'Candidate Master Track', 'Reach CF 1900 in simulator', (state.cfRating || 0) >= 1900],
  ]
  return checks.filter((c) => c[3]).map((c) => c[0])
}

export function exportState(state) {
  return JSON.stringify(state, null, 2)
}

export function importState(json) {
  const parsed = JSON.parse(json)
  if (!parsed || typeof parsed !== 'object' || typeof parsed.xp !== 'number') throw new Error('Invalid save file')
  const base = createState()
  return { ...base, ...parsed, quiz: { ...base.quiz, ...(parsed.quiz || {}) }, settings: { ...base.settings, ...(parsed.settings || {}) } }
}
