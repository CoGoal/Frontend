import type { GoalDetails, Milestone } from '../../entities/goal'

export type { Page } from '../../shared/api/types'
export type Person = GoalDetails['author']
export interface Card
    extends Pick<
        GoalDetails,
        | 'id'
        | 'title'
        | 'author'
        | 'deadline'
        | 'category'
        | 'status'
        | 'visibility'
        | 'participantLimit'
        | 'createdAt'
        | 'depositAmount'
        | 'pactId'
    > {
    description: string | null
    participantsCount: number
    partners: string[]
    pactStatus: PactStatus
    milestonesCount: number
    milestonesDone: number
}
export type PactStatus = 'FORMING' | 'AWAITING_DEPOSITS' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
export interface PactRow {
    id: number
    goal: Card
    status: PactStatus
    participants: Person[]
    nextDeadline: string | null
    pendingReviewsCount: number
}
export interface Invitation {
    id: number
    goal: GoalDetails
    pactId: number
    from: Person
    to: Person
    status: 'PENDING' | 'DECLINED' | 'ACCEPTED' | 'EXPIRED'
    kind: 'INVITE' | 'JOIN_REQUEST'
    message: string | null
    createdAt: string
    expiresAt: string
}
export type { PactParticipant as Member, PactDetails as Pact } from '../../entities/pact'
export interface Deposit {
    canConfirmDemo: boolean
    amount: string
    statusLabel: string
    nextAction: string | null
}
export interface Message {
    id: number
    sender: Person
    text: string
    createdAt: string
}
export interface Report {
    id: number
    author: Person
    milestone: Milestone | null
    comment: string | null
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'AUTO_APPROVED'
    attemptNumber: number
    attemptsLeft: number
    canReview: boolean
    submittedAt: string
    autoApproveAt: string
    proofs: {
        id: number
        type: 'LINK' | 'TEXT' | 'FILE'
        description: string | null
        externalUrl: string | null
        fileUrl: string | null
    }[]
    reviews: { id: number; reviewer: Person; status: 'APPROVED' | 'REJECTED'; comment: string | null }[]
}
