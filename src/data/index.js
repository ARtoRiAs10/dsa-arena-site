import { CORE_MODULES } from './curriculum.js'
import { ADVANCED_MODULES } from './advanced.js'
import { QUESTION_BANK } from './question_bank.js'
import { CF_LADDER, CF_ROUTINE } from './codeforces.js'
import { CARDS } from './cards.js'
import { MOCKS } from './mocks.js'

export const ALL_MODULES = [...CORE_MODULES, ...ADVANCED_MODULES]
export const ALL_LESSONS = ALL_MODULES.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title })))
export const LESSON_QUESTIONS = ALL_LESSONS.flatMap((l) => l.quiz.map((q, i) => ({ id: `${l.id}-${i}`, moduleId: l.moduleId, moduleTitle: l.moduleTitle, lessonId: l.id, lessonTitle: l.title, company: [], difficulty: 'Lesson', tags: [l.moduleId], ...q })))
export const PRACTICE_QUESTIONS = [...LESSON_QUESTIONS, ...QUESTION_BANK.map((q) => ({ ...q, lessonTitle: 'Question bank' }))]
export const CF_BANDS = CF_LADDER
export const CF_CHECKLIST = CF_ROUTINE
export const FLASHCARDS = CARDS.map(([id, front, back]) => ({ id, front, back, tag: id.split('-')[0] }))
export const MOCK_PROMPTS = MOCKS
export const FIND_LESSON = (id) => ALL_LESSONS.find((l) => l.id === id)
export const FIND_MODULE = (id) => ALL_MODULES.find((m) => m.id === id)
export const FIND_MOCK = (id) => MOCKS.find((m) => m.id === id)
