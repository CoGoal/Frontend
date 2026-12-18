import styles from './NotificationBadge.module.css'

interface NotificationBadgeProps {
    count: number
}

// Кружок с числом на колокольчике. Если непрочитанных нет, ничего не рисуем
export default function NotificationBadge({ count }: NotificationBadgeProps) {
    if (count <= 0) return null
    return <span className={styles.badge} aria-hidden="true">{count > 9 ? '9+' : count}</span>
}