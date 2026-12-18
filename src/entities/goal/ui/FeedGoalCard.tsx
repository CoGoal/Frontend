import { rubles } from '../../../shared/lib/money'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../shared/config/routes'
import { Calendar, CircleDollarSign, Users } from 'lucide-react'
import { FEED_TEXTS as T, GOAL_CARD_TEXTS as G } from '../../../shared/config/texts'
import { pluralize } from '../../../shared/lib/plural'
import type { FeedGoal } from '../model/types'
import styles from './FeedGoalCard.module.css'

interface FeedGoalCardProps {
    goal: FeedGoal
    onDetails?: (goalId: number, focus?: boolean) => void
}

// Дата в виде 22.12.2026
const formatDate = (iso: string) => new Date(iso).toLocaleDateString('ru-RU')

export default function FeedGoalCard({ goal, onDetails }: FeedGoalCardProps) {
    const hasAvatar = /^https?:\/\//i.test(goal.authorAvatarUrl ?? '')

    return (
        <article className={styles.card}>
            <div className={styles.top}>
                <Link to={ROUTES.user(goal.authorUsername)} className={styles.author}>
                    {hasAvatar ? (
                        <img
                            className={styles.avatar}
                            src={goal.authorAvatarUrl ?? undefined}
                            alt=""
                            referrerPolicy="no-referrer"
                        />
                    ) : (
                        <span className={styles.avatar} aria-hidden="true">
                            {goal.authorUsername[0]?.toUpperCase()}
                        </span>
                    )}
                    <span className={styles.username}>@{goal.authorUsername}</span>
                </Link>
                <span className={styles.category}>{goal.category}</span>
            </div>

            <h3 className={styles.title}>{goal.title}</h3>
            <p className={styles.description}>{goal.description}</p>

            <ul className={styles.facts}>
                <li className={styles.fact}>
                    <Calendar size={16} strokeWidth={1.75} aria-hidden="true" />
                    {formatDate(goal.deadline)}
                </li>
                <li className={styles.fact}>
                    <CircleDollarSign size={16} strokeWidth={1.75} aria-hidden="true" />
                    {rubles(goal.depositAmount)}
                </li>
                <li className={styles.fact}>
                    <Users size={16} strokeWidth={1.75} aria-hidden="true" />
                    {goal.participantsCount} {pluralize(goal.participantsCount, T.participantForms)}
                </li>
            </ul>

            <div className={styles.actions}>
                <button
                    type="button"
                    className={styles.primaryButton}
                    onClick={() => onDetails?.(goal.id, true)}
                >
                    Откликнуться
                </button>
                <button type="button" className={styles.outlineButton} onClick={() => onDetails?.(goal.id)}>
                    {G.details}
                </button>
            </div>
        </article>
    )
}
