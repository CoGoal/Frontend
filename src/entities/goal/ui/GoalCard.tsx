import { Calendar, CircleDollarSign } from 'lucide-react'
import { GOAL_CARD_TEXTS as T } from '../../../shared/config/texts'
import { pluralize } from '../../../shared/lib/plural'
import type { GoalSummary } from '../model/types'
import styles from './GoalCard.module.css'

interface GoalCardProps {
    goal: GoalSummary
    onDetails?: (goalId: number) => void
}

    // Дата в виде 22.12.2026
const formatDate = (iso: string) => new Date(iso).toLocaleDateString('ru-RU')

export default function GoalCard({ goal, onDetails }: GoalCardProps) {    const inPact = goal.partners.length > 0

    return (
        <article className={styles.card}>
        <span className={styles.category}>{goal.category}</span>

        <p className={styles.partners}>
            {inPact
            ? `${T.inPactWith} ${goal.partners.map((name) => `@${name}`).join(', ')}`
            : T.noPact}
        </p>

        <h3 className={styles.title}>{goal.title}</h3>

        <div className={styles.facts}>
            <span className={styles.fact}>
            <Calendar size={16} strokeWidth={1.75} aria-hidden="true" />
            {formatDate(goal.deadline)}
            </span>
            <span className={styles.fact}>
            <CircleDollarSign size={16} strokeWidth={1.75} aria-hidden="true" />
            {goal.depositAmount} {pluralize(goal.depositAmount, T.coinForms)}
            </span>
        </div>

        {/* Пока кнопки ни к чему не ведут, потому что страниц пактов и целей ещё нет */}
        <div className={styles.actions}>
            {!inPact && !goal.completed && (
            <button type="button" className={styles.primaryButton}>{T.makePact}</button>
            )}
            <button type="button" className={styles.outlineButton} onClick={() => onDetails?.(goal.id)}>
                {T.details}
            </button>
        </div>
        </article>
    )
}