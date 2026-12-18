export type ProofKind = 'FILE' | 'LINK' | 'TEXT'

// Одно доказательство, как его ждёт сервер
export interface ProofInput {
    type: ProofKind
    fileUrl?: string
    externalUrl?: string
    description?: string
}

export interface CreateCheckInBody {
    milestoneId: number | null
    comment?: string
    proofs: ProofInput[]
}

export interface ReviewBody {
    status: 'APPROVED' | 'REJECTED'
    comment?: string
}