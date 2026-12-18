import { useInbox } from '../../../features/pacts/api'
import { Bell, CircleDollarSign, CircleUser } from 'lucide-react'
import { APP_NAME, HEADER_TEXTS as T } from '../../../shared/config/texts'
import styles from './Header.module.css'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../shared/config/routes'

interface HeaderProps {
    coins?: number
}

export default function Header({ coins }: HeaderProps) {
    const count = useInbox().data?.length ?? 0
    return (
        <header className={styles.header}>
            <Link to={ROUTES.feed} className={styles.brand}>
                {APP_NAME}
            </Link>

            <div className={styles.actions}>
                <Link
                    to={ROUTES.profile}
                    className={styles.iconButton}
                    aria-label={T.profile}
                    title={T.profile}
                >
                    <CircleUser size={20} strokeWidth={1.75} aria-hidden="true" />
                </Link>
                <Link
                    to={ROUTES.inbox}
                    className={styles.iconButton}
                    aria-label={T.notifications}
                    title={T.notifications}
                >
                    <Bell size={20} strokeWidth={1.75} aria-hidden="true" />
                    {count > 0 && <span className="cg-count">{count}</span>}
                </Link>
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
