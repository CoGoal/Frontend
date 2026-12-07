import { useQuery } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import { DICTIONARY_STALE_MS } from '../../../shared/config/limits'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import { queryKeys } from '../../../shared/api/queryKeys'
import type { Category, Charity } from '../model/types'

export function useCategories() {
    return useQuery({
        queryKey: queryKeys.categories,
        queryFn: ({ signal }) => api<Category[]>(ENDPOINTS.categories, { signal }),
        staleTime: DICTIONARY_STALE_MS,
    })
}

export function useCharities() {
    return useQuery({
        queryKey: queryKeys.charities,
        queryFn: ({ signal }) => api<Charity[]>(ENDPOINTS.charities, { signal }),
        staleTime: DICTIONARY_STALE_MS,
    })
}