import type { GoalSummary } from './types'

// Названия вкладок, по которым можно отбирать цели
export type GoalFilter = 'all' | 'inProgress' | 'completed' | 'inPact' | 'personal'

// Подходит ли цель под вкладку
export function matchesFilter(goal: GoalSummary, filter: GoalFilter): boolean {
    switch (filter) {
        case 'all':
        return true
        case 'inProgress':
        return !goal.completed
        case 'completed':
        return goal.completed
        case 'inPact':
        return goal.partners.length > 0 && !goal.completed
        case 'personal':
        return goal.partners.length === 0
    }
}