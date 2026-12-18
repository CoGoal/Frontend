import { PACT_CARD_TEXTS as T } from '../../../shared/config/texts'
import { pluralize } from '../../../shared/lib/plural'
import type { PactStatus } from './types'

export const PACT_STATUS_LABEL: Record<PactStatus, string> = {
    FORMING: T.statusForming,
    AWAITING_DEPOSITS: T.statusAwaitingDeposits,
    ACTIVE: T.statusActive,
    COMPLETED: T.statusCompleted,
    CANCELLED: T.statusCancelled,
}

export type StatusTone = 'success' | 'warning' | 'neutral' | 'danger'

export const PACT_STATUS_TONE: Record<PactStatus, StatusTone> = {
    FORMING: 'warning',
    AWAITING_DEPOSITS: 'warning',
    ACTIVE: 'success',
    COMPLETED: 'neutral',
    CANCELLED: 'danger',
}

// Пакт ещё идёт (не завершён и не расторгнут)
export const isOngoing = (status: PactStatus): boolean =>
    status === 'FORMING' || status === 'AWAITING_DEPOSITS' || status === 'ACTIVE'

// Парный пакт, групповой или пока один участник
export function pactKind(participantsCount: number): string {
    if (participantsCount >= 3) return T.kindGroup
    if (participantsCount === 2) return T.kindPair
    return T.kindSingle
}

// «2 из 3 этапов» или «Без этапов»
export function progressText(done: number, total: number): string {
    return total > 0 ? `${done} ${T.of} ${total} ${pluralize(total, T.milestoneForms)}` : T.noMilestones
}