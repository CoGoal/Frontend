import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { Bell, CircleUser, Handshake, House, Settings, Target } from 'lucide-react'
import logoIcon from '../../../shared/ui/logo.svg'
import { ROUTES } from '../../../shared/config/routes'
import { APP_NAME, NOTIFICATIONS_TEXTS as N, SIDEBAR_TEXTS as T } from '../../../shared/config/texts'
import NotificationBadge from './NotificationBadge'
import styles from './Sidebar.module.css'

// Названия пунктов меню. Страница по ним говорит, какой пункт подсветить
export type NavKey = 'home' | 'goals' | 'pacts' | 'notifications' | 'profile' | 'settings'

interface NavItem {
    id: NavKey
    label: string
    icon: LucideIcon
    to?: string          // куда ведёт пункт. Если не указано, пункт пока ни к чему не ведёт
    onClick?: () => void // действие вместо перехода, например открыть панель
    badge?: number       // число на значке
}

// Пункты вверху меню
const TOP_ITEMS: NavItem[] = [
    { id: 'home', label: T.home, icon: House, to: ROUTES.feed },
    { id: 'goals', label: T.goals, icon: Target, to: ROUTES.goals },
    { id: 'pacts', label: T.pacts, icon: Handshake, to: ROUTES.pacts },
    { id: 'notifications', label: T.notifications, icon: Bell },
]

// Пункты внизу меню
const BOTTOM_ITEMS: NavItem[] = [
    { id: 'profile', label: T.profile, icon: CircleUser, to: ROUTES.profile },
    { id: 'settings', label: T.settings, icon: Settings, to: ROUTES.settings },
]

interface NavButtonProps extends NavItem {
  active: boolean   // подсветить пункт
  current: boolean  // страница сейчас открыта (для программ чтения с экрана)
}

function NavButton({ label, icon: Icon, to, onClick, badge, active, current }: NavButtonProps) {
    const className = `${styles.item} ${active ? styles.itemActive : ''}`
    const ariaCurrent = current ? 'page' : undefined
    const content = (
        <>
        <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
        {badge ? <NotificationBadge count={badge} /> : null}
        </>
    )

    if (to) {
        return (
        <Link to={to} className={className} aria-label={label} title={label} aria-current={ariaCurrent}>
            {content}
        </Link>
        )
    }

    return (
        <button
        type="button"
        className={className}
        aria-label={label}
        title={label}
        aria-current={ariaCurrent}
        aria-haspopup={onClick ? 'dialog' : undefined}
        onClick={onClick}
        >
        {content}
        </button>
    )
}

interface SidebarProps {
    activeItem?: NavKey
    unreadCount?: number
    notificationsOpen?: boolean
    onNotificationsClick?: () => void
}

export default function Sidebar({
    activeItem,
    unreadCount = 0,
    notificationsOpen = false,
    onNotificationsClick,
    }: SidebarProps) {
    // Колокольчику добавляем число и открытие панели
    const prepare = (item: NavItem): NavItem =>
        item.id === 'notifications'
        ? {
            ...item,
            label: unreadCount > 0 ? N.bellWithCount(unreadCount) : item.label,
            badge: unreadCount,
            onClick: onNotificationsClick,
            }
        : item

    const renderItem = (source: NavItem) => {
        const item = prepare(source)
        return (
        <NavButton
            key={item.id}
            {...item}
            active={item.id === activeItem || (item.id === 'notifications' && notificationsOpen)}
            current={item.id === activeItem}
        />
        )
    }

    return (
        <aside className={styles.sidebar}>
        <img className={styles.logo} src={logoIcon} alt={APP_NAME} />

        <nav className={styles.nav} aria-label={T.navLabel}>
            <div className={styles.group}>{TOP_ITEMS.map(renderItem)}</div>
            <div className={styles.group}>{BOTTOM_ITEMS.map(renderItem)}</div>
        </nav>
        </aside>
    )
}