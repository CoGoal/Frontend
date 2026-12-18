import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import type { PactDetails, PactInvitation, PactSummary } from '../../../entities/pact'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import { queryKeys } from '../../../shared/api/queryKeys'
import type { Page } from '../../../shared/api/types'

// Берём сразу максимум пактов на странице (сервер отдаёт до 100)
export function usePacts() {
    return useQuery({
        queryKey: queryKeys.pacts,
        queryFn: ({ signal }) => api<Page<PactSummary>>(`${ENDPOINTS.pacts}?size=100`, { signal }),
        select: (page) => page.items,
    })
}

export function usePactDetails(pactId: number) {
    return useQuery({
        queryKey: queryKeys.pact(pactId),
        queryFn: ({ signal }) => api<PactDetails>(`${ENDPOINTS.pacts}/${pactId}`, { signal }),
    })
}

// Приглашения и отклики, которые ждут моего ответа
export function useInvitations() {
    return useQuery({
        queryKey: [...queryKeys.invitations, 'incoming'],
        queryFn: ({ signal }) =>
        api<PactInvitation[]>(`${ENDPOINTS.invitations}?direction=incoming`, { signal }),
    })
}

export type OutgoingStatus = 'PENDING' | 'EXPIRED' | 'DECLINED'

// То, что отправила я. Сервер отдаёт один статус за раз, поэтому спрашиваем по статусу
export function useOutgoingInvitations(status: OutgoingStatus) {
    return useQuery({
        queryKey: [...queryKeys.invitations, 'outgoing', status],
        queryFn: ({ signal }) =>
        api<PactInvitation[]>(`${ENDPOINTS.invitations}?direction=outgoing&status=${status}`, { signal }),
    })
}

export function useAcceptInvitation() {
    const client = useQueryClient()
    return useMutation({
        mutationFn: (invitationId: number) =>
        api<PactDetails>(`${ENDPOINTS.invitations}/${invitationId}/accept`, { method: 'POST' }),
        // После ответа заново загружаем и приглашения, и пакты
        onSuccess: () =>
        Promise.all([
            client.invalidateQueries({ queryKey: queryKeys.invitations }),
            client.invalidateQueries({ queryKey: queryKeys.pacts }),
        ]),
    })
    }

export function useDeclineInvitation() {
    const client = useQueryClient()
    return useMutation({
        mutationFn: (invitationId: number) =>
        api<void>(`${ENDPOINTS.invitations}/${invitationId}/decline`, { method: 'POST' }),
        onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.invitations }),
    })
}

// Отозвать свой запрос или приглашение
export function useCancelInvitation() {
    const client = useQueryClient()
    return useMutation({
        mutationFn: (invitationId: number) =>
        api<void>(`${ENDPOINTS.invitations}/${invitationId}/cancel`, { method: 'POST' }),
        onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.invitations }),
    })
}

// Вернуть цель в общую ленту
export function usePublishGoal() {
    const client = useQueryClient()
    return useMutation({
        mutationFn: (goalId: number) =>
        api<unknown>(`${ENDPOINTS.goals}/${goalId}/publish`, { method: 'POST' }),
        onSuccess: () =>
        Promise.all([
            client.invalidateQueries({ queryKey: queryKeys.invitations }),
            client.invalidateQueries({ queryKey: queryKeys.goals }),
        ]),
    })
}