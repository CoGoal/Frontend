import { Link } from 'react-router-dom'
import { Bell, CircleDollarSign, CircleUser } from 'lucide-react'
import { ROUTES } from '../../../shared/config/routes'
import { APP_NAME, HEADER_TEXTS as T, NOTIFICATIONS_TEXTS as N } from '../../../shared/config/texts'
import NotificationBadge from './NotificationBadge'
import styles from './Header.module.css'

interface HeaderProps {
    coins?: number
    unreadCount?: number
    onNotificationsClick?: () => void
}

export default function Header({ coins, unreadCount = 0, onNotificationsClick }: HeaderProps) {
    const bellLabel = unreadCount > 0 ? N.bellWithCount(unreadCount) : T.notifications

    return (
        <header className={styles.header}>
        <span className={styles.brand}>{APP_NAME}</span>

        <div className={styles.actions}>
            <Link to={ROUTES.profile} className={styles.iconButton} aria-label={T.profile} title={T.profile}>
            <CircleUser size={20} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <button
            type="button"
            className={styles.iconButton}
            aria-label={bellLabel}
            title={bellLabel}
            aria-haspopup="dialog"
            onClick={onNotificationsClick}
            >
            <Bell size={20} strokeWidth={1.75} aria-hidden="true" />
            <NotificationBadge count={unreadCount} />
            </button>
            {/* Баланс показываем, только если он известен */}
            {coins !== undefined && (
            <div className={styles.coins} title={T.coins}>
                <CircleDollarSign size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>{coins}</span>
            </div>
            )}
        </div>
        </header>
    )
}