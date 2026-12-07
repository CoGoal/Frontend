// Цель в том виде, в каком её показывает карточка в «Моих целях» и в профиле
export interface GoalSummary {
    id: number
    title: string
    category: string
    createdAt: string          // когда цель создана
    deadline: string           // дата в формате 2026-12-22T12:00:00Z
    depositAmount: number      // сумма, которую ставит участник
    partners: string[]         // username напарников, пустой список если пакта ещё нет
    completed: boolean
    milestonesDone: number     // сколько этапов выполнено
    milestonesTotal: number    // сколько всего этапов
}

// Цель в общей ленте: её автор ищет напарника
export interface FeedGoal {
    id: number
    title: string
    description: string
    category: string
    deadline: string
    createdAt: string
    depositAmount: number
    participantsCount: number
    authorUsername: string
    authorAvatarUrl: string | null
}

export type GoalStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
export type MilestoneStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'

// Этап цели
export interface Milestone {
    id: number
    title: string
    deadline: string
    status: MilestoneStatus
    completedAt: string | null
}

// Цель целиком: то, что показывает окно «Подробнее» (ответ сервера на GET /goals/{id})
export interface GoalDetails {
    id: number
    title: string
    description: string
    category: { id: number; name: string }
    author: { id: number; username: string; name: string; avatarUrl: string | null }
    deadline: string
    depositAmount: string   // сумма строкой с копейками, например "500.00"
    charity: { id: number; name: string }
    status: GoalStatus
    visibility: 'PUBLIC' | 'INVITE_PENDING' | 'IN_PACT'
    milestones: Milestone[]
    editable: boolean
    createdAt: string
}