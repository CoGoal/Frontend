import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ArrowRight, Inbox, Medal, Handshake, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../shared/config/routes'
import { useInvitations } from '../../../features/pacts/api/usePacts'
import type { Achievement } from '../../../features/profile/model/types'
import { SIDE_CARDS_TEXTS as T } from '../../../shared/config/texts'
import styles from './SideCards.module.css'

interface SideCardProps {
    icon: LucideIcon
    title: string
    linkText?: string
    to?: string
    children: ReactNode
}

// Одна карточка: значок, заголовок, содержимое и ссылка внизу.
function SideCard({ icon: Icon, title, linkText, to, children }: SideCardProps) {
    return (
        <section className={styles.card}>
            <Icon className={styles.icon} size={20} strokeWidth={1.75} aria-hidden="true" />
            <h2 className={styles.title}>{title}</h2>
            {children}
            {to && (
                <Link to={to} className={styles.link}>
                    {linkText}
                    <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                </Link>
            )}
        </section>
    )
}

interface SideCardsProps {
    achievements: Achievement[]
}

export default function SideCards({ achievements }: SideCardsProps) {
    const incoming = useInvitations()
    return (
        <aside className={styles.column}>
            <SideCard icon={Inbox} title="Приглашения" to={ROUTES.inbox} linkText="Все заявки">
                <p className={styles.text}>
                    {incoming.data
                        ? 'Ждут вашего ответа · ' + incoming.data.length
                        : 'Приглашения и отклики на ваши цели'}
                </p>
            </SideCard>

            <SideCard icon={Trophy} title={T.achievementsTitle}>
                {achievements.length > 0 ? (
                    <ul className={styles.list}>
                        {achievements.slice(0, 2).map((item) => (
                            <li key={item.code} className={styles.listItem}>
                                <Medal
                                    className={styles.listIcon}
                                    size={16}
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                />
                                {item.title}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className={styles.text}>{T.achievementsEmpty}</p>
                )}
            </SideCard>

            <SideCard icon={Handshake} title="Мои пакты" to={ROUTES.pacts} linkText="К пактам">
                <p className={styles.text}>Участники, условия, отчёты и чат с напарниками.</p>
            </SideCard>
        </aside>
    )
}
