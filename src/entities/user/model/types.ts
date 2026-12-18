export interface PublicStats {
    completedGoals: number
    activePacts: number
    failedGoals: number
    completedPacts?: number // этого поля в описании сервера пока нет
}

// Профиль другого человека, который видят все
export interface PublicProfile {
    username: string
    name: string
    avatarUrl: string | null
    stats?: PublicStats
    memberSince?: string
}