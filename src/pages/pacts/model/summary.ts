import { isOngoing, type PactInvitation, type PactSummary } from '../../../entities/pact'
import { toCoins } from '../../../shared/lib/format'

export interface DeadlineItem {
    pactId: number
    title: string
    category: string
    date: string
}

export interface PactsSummary {
    active: number
    completed: number
    violated: number
    invitations: number
    pendingReviews: number
    depositsTotal: number
    deadlines: DeadlineItem[]
}

export function summarize(pacts: PactSummary[], invitations: PactInvitation[]): PactsSummary {
    const ongoing = pacts.filter((pact) => isOngoing(pact.status))

    // Три ближайших дедлайна среди идущих пактов
    const deadlines = ongoing
        .flatMap((pact) =>
        pact.nextDeadline
            ? [{ pactId: pact.id, title: pact.goal.title, category: pact.goal.category.name, date: pact.nextDeadline }]
            : [],
        )
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 3)

    return {
        active: ongoing.length,
        completed: pacts.filter((pact) => pact.status === 'COMPLETED' && pact.myStatus !== 'FAILED').length,
        violated: pacts.filter((pact) => pact.myStatus === 'FAILED').length,
        invitations: invitations.length,
        pendingReviews: pacts.reduce((sum, pact) => sum + pact.pendingReviewsCount, 0),
        depositsTotal: ongoing
        .filter((pact) => pact.myDepositStatus === 'PAID')
        .reduce((sum, pact) => sum + toCoins(pact.goal.depositAmount), 0),
        deadlines,
    }
}