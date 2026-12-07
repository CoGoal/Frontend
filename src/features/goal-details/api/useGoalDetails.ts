import { useQuery } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import type { GoalDetails } from '../../../entities/goal'
import { GOAL_DETAILS_STALE_MS } from '../../../shared/config/limits'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import { queryKeys } from '../../../shared/api/queryKeys'

export function useGoalDetails(goalId: number) {
    return useQuery({
        queryKey: queryKeys.goal(goalId),
        queryFn: ({ signal }) => api<GoalDetails>(`${ENDPOINTS.goals}/${goalId}`, { signal }),
        staleTime: GOAL_DETAILS_STALE_MS,
    })
}