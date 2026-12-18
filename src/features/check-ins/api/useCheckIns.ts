import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import type { CheckIn } from '../../../entities/pact'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import { queryKeys } from '../../../shared/api/queryKeys'
import type { CreateCheckInBody, ReviewBody } from '../model/types'

// Отправить отчёт по этапу пакта
export function useCreateCheckIn(pactId: number) {
    const client = useQueryClient()
    return useMutation({
        mutationFn: (body: CreateCheckInBody) =>
            api<CheckIn>(`${ENDPOINTS.pacts}/${pactId}/checkins`, { method: 'POST', body }),
        // После отправки пакты нужно загрузить заново
        onSuccess: () =>
            Promise.all([
                client.invalidateQueries({ queryKey: queryKeys.pacts }),
                client.invalidateQueries({ queryKey: queryKeys.goals }),
            ]),
    })
}

// Один отчёт целиком: с доказательствами и временем автоматического принятия
export function useCheckIn(checkInId: number) {
    return useQuery({
        queryKey: queryKeys.checkIn(checkInId),
        queryFn: ({ signal }) => api<CheckIn>(`${ENDPOINTS.checkins}/${checkInId}`, { signal }),
    })
}

// Принять или отклонить отчёт напарника
export function useReviewCheckIn(checkInId: number) {
    const client = useQueryClient()
    return useMutation({
        mutationFn: (body: ReviewBody) =>
            api<CheckIn>(`${ENDPOINTS.checkins}/${checkInId}/reviews`, { method: 'POST', body }),
        onSuccess: () =>
            Promise.all([
                client.invalidateQueries({ queryKey: queryKeys.pacts }),
                client.invalidateQueries({ queryKey: queryKeys.checkIn(checkInId) }),
                client.invalidateQueries({ queryKey: queryKeys.profile }),
                client.invalidateQueries({ queryKey: queryKeys.goals }),
            ]),
    })
}
