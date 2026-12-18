import { useQuery } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import type { PublicProfile } from '../../../entities/user'
import { DICTIONARY_STALE_MS } from '../../../shared/config/limits'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import { queryKeys } from '../../../shared/api/queryKeys'

export function usePublicProfile(username: string) {
    return useQuery({
        queryKey: queryKeys.publicProfile(username),
        queryFn: ({ signal }) =>
        api<PublicProfile>(`${ENDPOINTS.users}/${encodeURIComponent(username)}`, { signal }),
        staleTime: DICTIONARY_STALE_MS,
    })
}