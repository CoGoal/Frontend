export type PactStatus = 'FORMING' | 'AWAITING_DEPOSITS' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'

export type ParticipantStatus =
    | 'INVITED'
    | 'REQUESTED'
    | 'ACTIVE'
    | 'REJECTED'
    | 'LEFT'
    | 'COMPLETED'
    | 'FAILED'

export type DepositStatus =
    | 'PENDING_PAYMENT'
    | 'PAID'
    | 'REFUND_PENDING'
    | 'REFUNDED'
    | 'CHARITY_TRANSFER_PENDING'
    | 'TRANSFERRED_TO_CHARITY'
    | 'FAILED'

export type MilestoneStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'
export type CheckInStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'AUTO_APPROVED'
export type ProofType = 'FILE' | 'LINK' | 'TEXT'

// Человек в списках и карточках
export interface UserShort {
    id: number
    username: string
    name: string
    avatarUrl: string | null
}

// Пакт в списке «Мои пакты»
export interface PactSummary {
    id: number
    status: PactStatus
    goal: {
        id: number
        title: string
        category: { id: number; name: string }
        deadline: string
        depositAmount: string // сумма строкой, например "500.00"
        milestonesCount: number
    }
    participants: UserShort[]
    nextDeadline: string | null
    myDepositStatus: DepositStatus
    pendingReviewsCount: number
    // Двух полей ниже нет в описании сервера, их нужно попросить добавить
    myCompletedMilestones: number
    myStatus: ParticipantStatus
}

export interface PactMilestone {
    id: number
    title: string
    deadline: string
    status: MilestoneStatus
}

export interface PactParticipant {
    participantId: number
    user: UserShort
    isAuthor: boolean
    status: ParticipantStatus
    depositStatus: DepositStatus
    depositStatusLabel: string
    completedMilestones: number
    joinedAt: string | null
}

// Доказательство в отчёте: файл, ссылка или текст
export interface Proof {
    id: number
    type: ProofType
    fileUrl?: string
    externalUrl?: string
    description?: string
    uploadedAt?: string
}

// Решение напарника по отчёту
export interface Review {
    id: number
    reviewer: UserShort
    status: 'APPROVED' | 'REJECTED'
    comment: string | null
    createdAt: string
}

// Отчёт участника по этапу
export interface CheckIn {
    id: number
    participantId: number
    author: UserShort
    milestone: PactMilestone | null
    attemptNumber: number
    attemptsLeft?: number
    status: CheckInStatus
    comment: string | null
    proofs: Proof[]
    reviews?: Review[]
    submittedAt: string
    autoApproveAt?: string
    canReview?: boolean
}

// Пакт целиком: то, что показывает страница пакта (ответ сервера на GET /pacts/{id})
export interface PactDetails {
    id: number
    status: PactStatus
    goal: {
        id: number
        title: string
        description: string
        category: { id: number; name: string }
        deadline: string
        depositAmount: string
        milestones: PactMilestone[]
    }
    participants: PactParticipant[]
    financialTerms: {
        depositAmount: string
        currency: string
        charity: { id: number; name: string }
        rewardCoins: number
    }
    recentCheckIns: CheckIn[]
    termination: {
        canTerminate: boolean
        votedParticipantIds: number[]
        requiredVotes: number
        initiatorParticipantId?: number | null
    }
    myParticipantId: number
    createdAt: string
}

// Цель внутри приглашения. Часть полей сервер может не прислать
export interface InvitationGoal {
    id: number
    title: string
    category: { id: number; name: string }
    deadline: string
    depositAmount: string
    description?: string
    charity?: { id: number; name: string }
    milestones?: PactMilestone[]
    visibility?: 'PUBLIC' | 'INVITE_PENDING' | 'IN_PACT'
}

// Приглашение в пакт или отклик на мою цель
export interface PactInvitation {
    id: number
    kind: 'INVITE' | 'JOIN_REQUEST'
    status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED'
    from: UserShort
    to: UserShort
    goal: InvitationGoal
    pactId: number
    message: string | null
    createdAt: string
    expiresAt: string
}