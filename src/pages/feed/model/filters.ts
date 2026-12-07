import type { FeedGoal } from '../../../entities/goal'

export type DeadlineFilter = 'any' | 'week' | 'month'
export type DepositFilter = 'any' | 'low' | 'medium' | 'high'
export type SortKey = 'deadlineAsc' | 'deadlineDesc' | 'newest'

export interface FeedFilters {
    search: string
    category: string // пустая строка значит «любая»
    deadline: DeadlineFilter
    deposit: DepositFilter
    sort: SortKey
}

export const DEFAULT_FILTERS: FeedFilters = {
    search: '',
    category: '',
    deadline: 'any',
    deposit: 'any',
    sort: 'deadlineAsc',
}

const DAY_MS = 24 * 60 * 60 * 1000

const time = (iso: string) => new Date(iso).getTime()

// Оставляет только подходящие цели и сортирует их
export function applyFilters(goals: FeedGoal[], filters: FeedFilters): FeedGoal[] {
    const query = filters.search.trim().toLowerCase()
    const now = Date.now()

    const result = goals.filter((goal) => {
        const texts = [goal.title, goal.description, goal.authorUsername]
        if (query && !texts.some((text) => text.toLowerCase().includes(query))) return false

        if (filters.category && goal.category !== filters.category) return false

        if (filters.deadline !== 'any') {
        const days = filters.deadline === 'week' ? 7 : 30
        const left = time(goal.deadline) - now
        if (left < 0 || left > days * DAY_MS) return false
        }

        if (filters.deposit === 'low' && goal.depositAmount > 200) return false
        if (filters.deposit === 'medium' && (goal.depositAmount <= 200 || goal.depositAmount > 500)) return false
        if (filters.deposit === 'high' && goal.depositAmount <= 500) return false

        return true
    })

    switch (filters.sort) {
        case 'deadlineAsc':
        return result.sort((a, b) => time(a.deadline) - time(b.deadline))
        case 'deadlineDesc':
        return result.sort((a, b) => time(b.deadline) - time(a.deadline))
        case 'newest':
        return result.sort((a, b) => time(b.createdAt) - time(a.createdAt))
    }
}