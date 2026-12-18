import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import { queryKeys } from '../../../shared/api/queryKeys'
import type { CreateGoalBody, CreatedGoal } from '../model/types'

export function useCreateGoal() {
    const client = useQueryClient()
    return useMutation({
        mutationFn: (body: CreateGoalBody) => api<CreatedGoal>(ENDPOINTS.goals, { method: 'POST', body }),
        // После создания списки целей нужно загрузить заново
        onSuccess: async () => {
            await Promise.all([queryKeys.goals, ['pacts'], ['invitations']].map(queryKey =>
                client.invalidateQueries({ queryKey })))
        },
    })
}