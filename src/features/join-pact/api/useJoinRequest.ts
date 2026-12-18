import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import { queryKeys } from '../../../shared/api/queryKeys'

// Отправить запрос на участие в чужой цели
export function useJoinRequest(goalId: number) {
    const client = useQueryClient()
    return useMutation({
        mutationFn: (body: { message?: string }) =>
        api<unknown>(`${ENDPOINTS.goals}/${goalId}/join-requests`, { method: 'POST', body }),
        // В списке приглашений появится исходящий запрос
        onSuccess: () =>
        Promise.all([
            client.invalidateQueries({ queryKey: queryKeys.invitations }),
            client.invalidateQueries({ queryKey: queryKeys.pacts }),
        ]),
    })
}