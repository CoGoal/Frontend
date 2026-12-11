export const queryKeys = {
    profile: ['profile'] as const,
    account: ['account'] as const,
    categories: ['categories'] as const,
    charities: ['charities'] as const,
    goals: ['goals'] as const,
    goal: (id: number) => ['goals', id] as const,
    supportTickets: ['support', 'tickets'] as const,
    notifications: ['notifications'] as const,
}