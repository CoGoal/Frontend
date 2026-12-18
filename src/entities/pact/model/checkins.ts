import { LIMITS } from '../../../shared/config/limits.ts'
import type { CheckIn, PactDetails, PactMilestone } from './types'

export interface ReportTarget {
    milestone: PactMilestone | null // null: отчёт по цели целиком
    rejected: CheckIn | null        // последний отклонённый отчёт по этому этапу
}

const attemptNumberOf = (items: CheckIn[]) =>
    items.reduce((max, item) => Math.max(max, item.attemptNumber), 0)

// За какой этап и каким отчётом можно отчитаться сейчас. Если нельзя, возвращает null
export function reportTarget(details: PactDetails): ReportTarget | null {
    if (details.status !== 'ACTIVE') return null

    const me = details.participants.find((item) => item.participantId === details.myParticipantId)
    if (!me || me.status !== 'ACTIVE') return null

    // Текущий этап: тот, что в работе, а если такого нет, первый ожидающий
    const milestones = details.goal.milestones
    const milestone =
        milestones.find((item) => item.status === 'IN_PROGRESS') ??
        milestones.find((item) => item.status === 'PENDING') ??
        null
    if (milestones.length > 0 && !milestone) return null // все этапы уже выполнены или провалены

    // Мои отчёты по этому этапу
    const mine = details.recentCheckIns.filter(
        (item) =>
        item.participantId === details.myParticipantId &&
        (item.milestone?.id ?? null) === (milestone?.id ?? null),
    )
    if (mine.some((item) => item.status === 'PENDING')) return null // отчёт уже ждёт проверки
    if (mine.some((item) => item.status === 'APPROVED' || item.status === 'AUTO_APPROVED')) return null

    const last = mine.find((item) => item.attemptNumber === attemptNumberOf(mine))
    if (last?.status === 'REJECTED') {
        // Все попытки использованы
        if (last.attemptNumber >= LIMITS.checkInAttempts) return null
        return { milestone, rejected: last }
    }
    return { milestone, rejected: null }
}

// Отчёты напарников, которые ждут моей проверки
export function pendingReviews(details: PactDetails): CheckIn[] {
    return details.recentCheckIns.filter(
        (item) =>
        item.status === 'PENDING' &&
        item.participantId !== details.myParticipantId &&
        item.canReview !== false,
    )
}
