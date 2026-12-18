import { useState, type ReactNode } from 'react'
import { NotificationsPanel, useUnreadCount } from '../../../features/notifications'
import Header from './Header'
import Sidebar, { type NavKey } from './Sidebar'
import styles from './MainLayout.module.css'

interface MainLayoutProps {
    coins?: number
    activeItem?: NavKey
    children: ReactNode
}

// Общая рамка: меню слева, шапка сверху, а внутри то, что передаст страница.
// Панель уведомлений открывается поверх любой страницы
export default function MainLayout({ coins, activeItem, children }: MainLayoutProps) {
    const [panelOpen, setPanelOpen] = useState(false)
    const unreadCount = useUnreadCount()
    const openPanel = () => setPanelOpen(true)

    return (
        <div className={styles.layout}>
        <Sidebar
            activeItem={activeItem}
            unreadCount={unreadCount}
            notificationsOpen={panelOpen}
            onNotificationsClick={openPanel}
        />
        <div className={styles.column}>
            <Header coins={coins} unreadCount={unreadCount} onNotificationsClick={openPanel} />
            <main className={styles.content}>{children}</main>
        </div>
        {panelOpen && <NotificationsPanel onClose={() => setPanelOpen(false)} />}
        </div>
    )
}