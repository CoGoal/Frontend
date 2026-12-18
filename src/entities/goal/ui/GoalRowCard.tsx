import { ArrowRight, Users } from 'lucide-react'
import { rubles } from '../../../shared/lib/money'
import { GOAL_ROW_TEXTS as T } from '../../../shared/config/texts'
import { pluralize } from '../../../shared/lib/plural'
import type { GoalSummary } from '../model/types'
import styles from './GoalRowCard.module.css'

interface GoalRowCardProps {
    goal: GoalSummary
    onDetails?: (goalId: number) => void
}

// Дата в виде «10 ноября» (год добавляем, только если он не текущий).
// Если даты нет или она записана неправильно, возвращаем пустой текст
function formatDay(iso: string | undefined): string {
    if (!iso) return ''
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return ''

    const sameYear = date.getFullYear() === new Date().getFullYear()
    return date.toLocaleDateString(
        'ru-RU',
        sameYear ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' },
    )
}

export default function GoalRowCard({ goal, onDetails }: GoalRowCardProps) {
    const done = goal.milestonesDone
    const total = goal.milestonesTotal
    const percent = total > 0 ? Math.round((done / total) * 100) : goal.completed ? 100 : 0

    const hasPact = goal.partners.length > 0
    const pactText = hasPact ? (goal.completed ? T.pactDone : T.pactActive) : T.noPact

    const created = formatDay(goal.createdAt)
    const deadline = formatDay(goal.deadline)
    return (
        <article className={styles.card}>
            <span className={`${styles.chip} ${goal.completed ? styles.chipDone : ''}`}>
                {goal.status === 'CANCELLED'
                    ? 'Отменена'
                    : goal.completed
                      ? T.statusCompleted
                      : T.statusInProgress}
            </span>

            <h3 className={styles.title}>{goal.title}</h3>
            <p className={styles.meta}>
                {created ? `${goal.category} | ${T.createdOn} ${created}` : goal.category}
            </p>

            <div className={styles.progress}>
                <div className={styles.progressText}>
                    <span>{T.progress}</span>
                    <span className={styles.progressCount}>
                        {total > 0
                            ? `${done} ${T.of} ${total} ${pluralize(total, T.milestoneForms)}`
                            : T.noMilestones}
                    </span>
                </div>
                <div
                    className={styles.track}
                    role="progressbar"
                    aria-label={T.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                >
                    <div className={styles.fill} style={{ width: `${percent}%` }} />
                </div>
            </div>

            <div className={styles.row}>
                <span>
                    {T.deadline}: {deadline || '—'}
                </span>
                <span>
                    {T.deposit}: {rubles(goal.depositAmount)}
                </span>
            </div>

            <div className={styles.row}>
                <span className={styles.pact}>
                    <Users size={14} strokeWidth={1.75} aria-hidden="true" />
                    {goal.pactStatus === 'CANCELLED'
                        ? 'Пакт отменён'
                        : goal.pactStatus === 'AWAITING_DEPOSITS'
                          ? 'Ожидаются залоги'
                          : goal.pactStatus === 'FORMING' && hasPact
                            ? 'Идёт набор'
                            : pactText}
                </span>
                <button type="button" className={styles.details} onClick={() => onDetails?.(goal.id)}>
                    {T.details}
                    <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                </button>
            </div>
        </article>
    )
}
