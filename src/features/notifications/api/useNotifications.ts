import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useInvitations } from '../../pacts/api/usePacts'
import { useProfile } from '../../profile/api'
import { queryKeys } from '../../../shared/api/queryKeys'
import { browserKeys } from '../../../shared/lib/storageKeys'
import type { AppNotification } from '../model/types'

// Пока нет отдельного сервиса уведомлений, показываем входящие заявки.
// Прочтение на этом устройстве не меняет статус приглашения.
function useReadIds() {
    const id = useProfile().data?.id
    const key = [...queryKeys.notifications, 'read', id]
    const storageKey = browserKeys.readInvitations(id)
    const { data = [] } = useQuery<number[]>({
        queryKey: key,
        queryFn: () => {
            try {
                const values = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
                return Array.isArray(values) ? values.filter(Number.isSafeInteger) : []
            } catch {
                return []
            }
        },
        enabled: !!id,
        staleTime: Infinity,
    })
    return { key, storageKey, data }
}

export function useNotifications() {
    const inbox = useInvitations()
    const read = useReadIds()
    const data: AppNotification[] | undefined = inbox.data?.map((i) => ({
        id: i.id,
        kind: 'invitation',
        title: i.goal.title,
        createdAt: i.createdAt,
        text:
            '@' +
            i.from.username +
            (i.kind === 'INVITE' ? ' приглашает вас в пакт' : ' хочет присоединиться к цели'),
        read: read.data.includes(i.id),
    }))
    return { data, isError: inbox.isError, refetch: inbox.refetch }
}

export function useUnreadCount() {
    return useNotifications().data?.filter((item) => !item.read).length ?? 0
}

export function useMarkRead() {
    const client = useQueryClient()
    const { key, storageKey } = useReadIds()
    return useMutation({
        mutationFn: async (ids: number[]) => {
            const previous = client.getQueryData<number[]>(key) ?? []
            const next = [...new Set([...previous, ...ids])].slice(-1000)
            client.setQueryData(key, next)
            try {
                localStorage.setItem(storageKey, JSON.stringify(next))
            } catch {
                /* Только в памяти. */
            }
        },
    })
}
