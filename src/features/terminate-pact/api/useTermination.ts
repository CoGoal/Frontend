import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import { queryKeys } from '../../../shared/api/queryKeys'

export type TerminationDecision = 'APPROVE' | 'REJECT'

// Попросить расторгнуть пакт
export function useRequestTermination(pactId: number) {
    const client = useQueryClient()
    return useMutation({
        mutationFn: () => api<unknown>(`${ENDPOINTS.pacts}/${pactId}/termination`, { method: 'POST' }),
        onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.pacts }),
    })
}

// Ответить на запрос напарника: согласиться или отклонить
export function useAnswerTermination(pactId: number) {
    const client = useQueryClient()
    return useMutation({
        mutationFn: (decision: TerminationDecision) =>
        api<unknown>(`${ENDPOINTS.pacts}/${pactId}/termination/votes`, {
            method: 'POST',
            body: { decision },
        }),
        onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.pacts }),
    })
}