import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { Bell, CircleUser, Handshake, House, Settings, Target } from 'lucide-react'
import logoIcon from '../../../shared/ui/logo.svg'
import { ROUTES } from '../../../shared/config/routes'
import { APP_NAME, SIDEBAR_TEXTS as T } from '../../../shared/config/texts'
import styles from './Sidebar.module.css'

// Названия пунктов меню. Страница по ним говорит, какой пункт подсветить
export type NavKey = 'home' | 'goals' | 'pacts' | 'notifications' | 'profile' | 'settings'

interface NavItem {
    id: NavKey
    label: string
    icon: LucideIcon
    to: string
}

// Пункты вверху меню
const TOP_ITEMS: NavItem[] = [
    { id: 'home', label: T.home, icon: House, to: ROUTES.feed },
    { id: 'goals', label: T.goals, icon: Target, to: ROUTES.goals },
    { id: 'pacts', label: T.pacts, icon: Handshake, to: ROUTES.pacts },
    { id: 'notifications', label: T.notifications, icon: Bell, to: ROUTES.inbox },
]

// Пункты внизу меню
const BOTTOM_ITEMS: NavItem[] = [
    { id: 'profile', label: T.profile, icon: CircleUser, to: ROUTES.profile },
    { id: 'settings', label: T.settings, icon: Settings, to: ROUTES.settings },
]

interface NavButtonProps extends NavItem {
    active: boolean
}

function NavButton({ label, icon: Icon, to, active }: NavButtonProps) {
    const className = `${styles.item} ${active ? styles.itemActive : ''}`
    const current = active ? 'page' : undefined
    const icon = <Icon size={20} strokeWidth={1.75} aria-hidden="true" />

    if (to) {
        return (
            <Link to={to} className={className} aria-label={label} title={label} aria-current={current}>
                {icon}
            </Link>
        )
    }

    return (
        <button type="button" className={className} aria-label={label} title={label} aria-current={current}>
            {icon}
        </button>
    )
}

interface SidebarProps {
    activeItem?: NavKey
}

export default function Sidebar({ activeItem }: SidebarProps) {
    return (
        <aside className={styles.sidebar}>
            <img className={styles.logo} src={logoIcon} alt={APP_NAME} />

            <nav className={styles.nav} aria-label={T.navLabel}>
                <div className={styles.group}>
                    {TOP_ITEMS.map((item) => (
                        <NavButton key={item.id} {...item} active={item.id === activeItem} />
                    ))}
                </div>
                <div className={styles.group}>
                    {BOTTOM_ITEMS.map((item) => (
                        <NavButton key={item.id} {...item} active={item.id === activeItem} />
                    ))}
                </div>
            </nav>
        </aside>
    )
}
