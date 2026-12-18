export interface Category {
    id: number
    name: string
    description?: string
}

export interface Charity {
    id: number
    name: string
    description?: string
    websiteUrl?: string
}

export interface MilestoneInput {
    title: string
    deadline: string
}

// То, что мы отправляем серверу при создании цели
export interface CreateGoalBody {
    title: string
    description?: string
    categoryId: number
    deadline: string
    depositAmount: string
    charityId: number
    milestones?: MilestoneInput[]
    participantLimit: number
    inviteUsername?: string
}

export interface CreatedGoal {
    pactId: number
    id: number
    title: string
}