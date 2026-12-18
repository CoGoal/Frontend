export interface PublicStats {
    completedGoals: number
    activePacts: number
    failedGoals: number
    completedPacts?: number
}

// Профиль другого человека, который видят все
export interface PublicProfile {
    username: string
    name: string
    avatarUrl: string | null
    stats?: PublicStats
    memberSince?: string
}
