import type { PactDetails, PactParticipant } from './types'

export interface TerminationState {
    // none: запроса нет; waiting: запрос отправила я; incoming: запрос прислал напарник
    kind: 'none' | 'waiting' | 'incoming'
    // Можно ли сейчас отправить свой запрос
    canRequest: boolean
    // Кто прислал запрос (только для incoming)
    from?: PactParticipant
}

export function terminationState(details: PactDetails): TerminationState {
    const { termination, participants, myParticipantId } = details
    const me = participants.find((item) => item.participantId === myParticipantId)
    const active = details.status === 'ACTIVE' && me?.status === 'ACTIVE'
    const voted = termination.votedParticipantIds

    if (!active || !termination.canTerminate) return { kind: 'none', canRequest: false }

    // Все уже согласились: ждём, пока сервер закроет пакт
    if (voted.length > 0 && voted.length >= termination.requiredVotes) {
        return { kind: 'none', canRequest: false }
    }

    if (voted.length > 0) {
        if (voted.includes(myParticipantId)) return { kind: 'waiting', canRequest: false }

        const initiatorId = termination.initiatorParticipantId ?? voted[0]
        const from = participants.find((item) => item.participantId === initiatorId)
        if (from) return { kind: 'incoming', canRequest: false, from }
    }

    return { kind: 'none', canRequest: termination.canTerminate }
}
