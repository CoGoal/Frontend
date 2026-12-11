// Вид уведомления определяет значок
export type NotificationKind = 'invitation' | 'review' | 'deposit' | 'pact' | 'system'

// Уведомление. Название AppNotification, чтобы не путать со встроенным в браузер Notification
export interface AppNotification {
    id: number
    kind: NotificationKind
    title: string
    text: string
    createdAt: string
    read: boolean
}