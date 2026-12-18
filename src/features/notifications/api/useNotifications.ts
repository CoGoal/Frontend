import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import { NOTIFICATIONS_POLL_MS } from '../../../shared/config/limits'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import { queryKeys } from '../../../shared/api/queryKeys'
import type { AppNotification } from '../model/types'

export function useNotifications() {
    return useQuery({
        queryKey: queryKeys.notifications,
        queryFn: ({ signal }) => api<AppNotification[]>(ENDPOINTS.notifications, { signal }),
        // Раз в минуту проверяем новые. Если сервер недоступен, перестаём спрашивать
        refetchInterval: (query) => (query.state.error ? false : NOTIFICATIONS_POLL_MS),
    })
}

// Сколько уведомлений не прочитано (для числа на колокольчике)
export function useUnreadCount(): number {
    const { data } = useNotifications()
    return data ? data.filter((item) => !item.read).length : 0
}

export function useMarkRead() {
    const client = useQueryClient()
    return useMutation({
        mutationFn: (id: number) => api<void>(`${ENDPOINTS.notifications}/${id}/read`, { method: 'POST' }),
        onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.notifications }),
    })
}

export function useMarkAllRead() {
    const client = useQueryClient()
    return useMutation({
        mutationFn: () => api<void>(`${ENDPOINTS.notifications}/read-all`, { method: 'POST' }),
        onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.notifications }),
    })
}