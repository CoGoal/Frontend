import type { PublicStats } from './types'

// Надёжность в процентах: какую часть целей человек довёл до конца.
// Если целей ещё не было, считать нечего, и возвращаем null
export function reliabilityPercent(stats: PublicStats | undefined): number | null {
    if (!stats) return null
    const total = stats.completedGoals + stats.failedGoals
    return total > 0 ? Math.round((stats.completedGoals / total) * 100) : null
}