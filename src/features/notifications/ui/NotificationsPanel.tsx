import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../../shared/config/routes'
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { CircleDollarSign, ClipboardCheck, Handshake, Info, UserPlus } from 'lucide-react'
import { NOTIFICATIONS_TEXTS as T } from '../../../shared/config/texts'
import Modal from '../../../shared/ui/Modal'
import { useMarkRead, useNotifications } from '../api/useNotifications'
import { formatRelative } from '../model/time'
import type { AppNotification, NotificationKind } from '../model/types'
import styles from './NotificationsPanel.module.css'

const ICONS: Record<NotificationKind, LucideIcon> = {
    invitation: UserPlus,
    review: ClipboardCheck,
    deposit: CircleDollarSign,
    pact: Handshake,
    system: Info,
}

interface NotificationItemProps {
    item: AppNotification
    onOpen: (item: AppNotification) => void
}

function NotificationItem({ item, onOpen }: NotificationItemProps) {
    // Если сервер пришлёт неизвестный вид, покажем значок «информация»
    const Icon = ICONS[item.kind] ?? Info
    const time = formatRelative(item.createdAt)

    return (
        <li>
        <button
            type="button"
            className={`${styles.item} ${item.read ? '' : styles.itemUnread}`}
            onClick={() => onOpen(item)}
        >
            <span className={styles.icon}>
            <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className={styles.content}>
            <span className={styles.itemTitle}>
                {!item.read && <span className={styles.srOnly}>{T.unread} </span>}
                {item.title}
            </span>
            <span className={styles.itemText}>{item.text}</span>
            {time && <span className={styles.time}>{time}</span>}
            </span>
            {!item.read && <span className={styles.dot} aria-hidden="true" />}
        </button>
        </li>
    )
}

interface NotificationsPanelProps {
    onClose: () => void
}

export default function NotificationsPanel({ onClose }: NotificationsPanelProps) {
    const notifications = useNotifications()
    const markRead = useMarkRead()
    const navigate = useNavigate()

    const items = notifications.data
    const unread = items ? items.filter((item) => !item.read).length : 0

    function open(item: AppNotification) {
        if (!item.read) markRead.mutate([item.id])
        navigate(ROUTES.inbox + '?id=' + item.id)
        onClose()
    }

    let content: ReactNode
    if (items) {
        // Новые уведомления сверху
        const sorted = [...items].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )

        content =
        sorted.length > 0 ? (
            <>
            <div className={styles.toolbar}>
                <button
                type="button"
                className={styles.markAll}
                disabled={unread === 0 || markRead.isPending}
                onClick={() => markRead.mutate(sorted.map(item => item.id))}
                >
                {T.markAllRead}
                </button>
            </div>
            <ul className={styles.list}>
                {sorted.map((item) => (
                <NotificationItem key={item.id} item={item} onOpen={open} />
                ))}
            </ul>
            </>
        ) : (
            <p className={styles.state}>{T.empty}</p>
        )
    } else if (notifications.isError) {
        content = (
        <div className={styles.state}>
            <p role="alert">{T.loadFailed}</p>
            <button type="button" className={styles.retry} onClick={() => notifications.refetch()}>
            {T.retry}
            </button>
        </div>
        )
    } else {
        content = <p className={styles.state} role="status">{T.loading}</p>
    }

    return (
        <Modal title={T.title} onClose={onClose} placement="right">
        <Link to={ROUTES.inbox} onClick={onClose} className="cg-link">Все приглашения и отклики →</Link>
        {content}
        </Modal>
    )
}
