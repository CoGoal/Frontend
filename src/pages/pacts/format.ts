import type { PactStatus } from '../../features/pacts/types'

export const labels: Record<PactStatus, string> = {
    FORMING: 'Идёт набор',
    AWAITING_DEPOSITS: 'Ожидают залогов',
    ACTIVE: 'Активные',
    COMPLETED: 'Завершённые',
    CANCELLED: 'Отменённые',
}
export const statusText: Record<PactStatus, string> = {
    FORMING: 'Идёт набор',
    AWAITING_DEPOSITS: 'Ожидаем залоги',
    ACTIVE: 'Активен',
    COMPLETED: 'Завершён',
    CANCELLED: 'Отменён',
}
export function when(iso: string) {
    return new Date(iso).toLocaleString('ru-RU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}
