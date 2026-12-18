import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import { queryKeys } from '../../../shared/api/queryKeys'
import type { PactDetails } from '../../../entities/pact'

export function useRequestTermination(pactId: number) {
    const client = useQueryClient()
    return useMutation({
        mutationFn: () =>
            api<PactDetails['termination']>(`${ENDPOINTS.pacts}/${pactId}/termination-votes`, {
                method: 'POST',
            }),
        onSuccess: () =>
            Promise.all(
                [queryKeys.pacts, queryKeys.goals, queryKeys.profile].map((queryKey) =>
                    client.invalidateQueries({ queryKey }),
                ),
            ),
    })
}
