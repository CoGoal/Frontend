import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../entities/session/api/client'
import type { Card, Invitation, Page, PactRow } from './types'
import type { GoalSummary } from '../../entities/goal'

export function useRead<T>(path: string, interval = 0, enabled = true) {
    return useQuery({
        queryKey: [path.split(/[/?]/)[1], path],
        queryFn: ({ signal }) => api<T>(path, { signal }),
        refetchInterval: interval || false,
        enabled,
    })
}

export const useInbox = () => useRead<Invitation[]>('/invitations?direction=incoming&status=PENDING', 20000)

interface Action {
    path: string
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
    body?: unknown
}

export function useAction<T = void>() {
    const cache = useQueryClient()
    return useMutation({
        mutationFn: ({ path, method = 'POST', body }: Action) => api<T>(path, { method, body }),
        onSuccess: async (_, { path, method }) => {
            if (method === 'GET') return
            const keys = path.endsWith('/messages')
                ? ['messages']
                : ['goals', 'pacts', 'invitations', 'checkins', 'profile', 'users']
            await Promise.all(keys.map((key) => cache.invalidateQueries({ queryKey: [key] })))
        },
    })
}

// Вкладки профиля и счётчики учитывают все страницы, не только первую.
async function collect<T>(path: string, signal: AbortSignal) {
    const items: T[] = []
    for (let page = 0; ; page++) {
        const part = await api<Page<T>>(path + '?size=100&page=' + page, { signal })
        items.push(...part.items)
        if (page + 1 >= part.totalPages) return items
    }
}

export function useMyGoals(viewerId?: number) {
    return useQuery({
        queryKey: ['goals', 'mine', viewerId],
        queryFn: async ({ signal }) => {
            const [mine, pacts] = await Promise.all([
                collect<Card>('/goals/my', signal),
                viewerId ? collect<PactRow>('/pacts', signal) : [],
            ])
            const visible = new Map(mine.map((g) => [g.id, g]))
            for (const pact of pacts) {
                if (pact.goal.author.id !== viewerId && pact.participants.length > 1)
                    visible.set(pact.goal.id, pact.goal)
            }
            const goals: GoalSummary[] = [...visible.values()]
                .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
                .map((g) => ({
                    ...g,
                    category: g.category.name,
                    completed: g.status === 'COMPLETED',
                    milestonesTotal: g.milestonesCount,
                }))
            return { goals, finished: pacts.filter((p) => p.status === 'COMPLETED').length }
        },
    })
}
