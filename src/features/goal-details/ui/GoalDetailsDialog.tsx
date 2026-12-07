import type { ReactNode } from 'react'
import { Calendar, CircleDollarSign, Clock, Heart } from 'lucide-react'
import type { GoalDetails, GoalStatus, MilestoneStatus } from '../../../entities/goal'
import { GOAL_CARD_TEXTS as G, GOAL_DETAILS_TEXTS as T } from '../../../shared/config/texts'
import { pluralize } from '../../../shared/lib/plural'
import Modal from '../../../shared/ui/Modal'
import { useGoalDetails } from '../api/useGoalDetails'
import styles from './GoalDetailsDialog.module.css'

const GOAL_STATUS: Record<GoalStatus, string> = {
    ACTIVE: T.statusActive,
    COMPLETED: T.statusCompleted,
    CANCELLED: T.statusCancelled,
}

const MILESTONE_STATUS: Record<MilestoneStatus, string> = {
    PENDING: T.milestonePending,
    IN_PROGRESS: T.milestoneInProgress,
    COMPLETED: T.milestoneCompleted,
    FAILED: T.milestoneFailed,
}

// Дата в виде 22.12.2026
const formatDate = (iso: string) => new Date(iso).toLocaleDateString('ru-RU')

interface GoalDetailsViewProps {
    goal: GoalDetails
    onClose: () => void
}

function GoalDetailsView({ goal, onClose }: GoalDetailsViewProps) {
    const deposit = Math.round(Number(goal.depositAmount))
    const hasAvatar = /^https?:\/\//i.test(goal.author.avatarUrl ?? '')
    const canMakePact = goal.visibility === 'PUBLIC' && goal.status === 'ACTIVE'

    return (
        <div className={styles.view}>
        <div className={styles.meta}>
            <span className={styles.chip}>{goal.category.name}</span>
            <span className={`${styles.chip} ${styles.chipStatus}`}>{GOAL_STATUS[goal.status]}</span>
        </div>

        <h3 className={styles.goalTitle}>{goal.title}</h3>

        <div className={styles.author}>
            {hasAvatar ? (
            <img
                className={styles.avatar}
                src={goal.author.avatarUrl ?? undefined}
                alt=""
                referrerPolicy="no-referrer"
            />
            ) : (
            <span className={styles.avatar} aria-hidden="true" />
            )}
            <span>@{goal.author.username}</span>
        </div>

        <p className={styles.description}>{goal.description || T.noDescription}</p>

        <dl className={styles.facts}>
            <div className={styles.fact}>
            <dt className={styles.factLabel}>
                <Calendar size={14} strokeWidth={1.75} aria-hidden="true" />
                {T.deadline}
            </dt>
            <dd className={styles.factValue}>{formatDate(goal.deadline)}</dd>
            </div>
            <div className={styles.fact}>
            <dt className={styles.factLabel}>
                <CircleDollarSign size={14} strokeWidth={1.75} aria-hidden="true" />
                {T.deposit}
            </dt>
            <dd className={styles.factValue}>{deposit} {pluralize(deposit, G.coinForms)}</dd>
            </div>
            <div className={styles.fact}>
            <dt className={styles.factLabel}>
                <Heart size={14} strokeWidth={1.75} aria-hidden="true" />
                {T.charity}
            </dt>
            <dd className={styles.factValue}>{goal.charity.name}</dd>
            </div>
            <div className={styles.fact}>
            <dt className={styles.factLabel}>
                <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                {T.created}
            </dt>
            <dd className={styles.factValue}>{formatDate(goal.createdAt)}</dd>
            </div>
        </dl>

        <section>
            <h4 className={styles.sectionTitle}>{T.milestones}</h4>
            {goal.milestones.length > 0 ? (
            <ol className={styles.milestones}>
                {goal.milestones.map((milestone) => (
                <li key={milestone.id} className={styles.milestone}>
                    <div>
                    <div className={styles.milestoneTitle}>{milestone.title}</div>
                    <div className={styles.milestoneDate}>{formatDate(milestone.deadline)}</div>
                    </div>
                    <span
                    className={`${styles.milestoneStatus} ${
                        milestone.status === 'COMPLETED' ? styles.done : milestone.status === 'FAILED' ? styles.failed : ''
                    }`}
                    >
                    {MILESTONE_STATUS[milestone.status]}
                    </span>
                </li>
                ))}
            </ol>
            ) : (
            <p className={styles.empty}>{T.noMilestones}</p>
            )}
        </section>

        {/* Страницы пактов пока нет, поэтому кнопка ни к чему не ведёт */}
        <div className={styles.actions}>
            {canMakePact && <button type="button" className={styles.primaryButton}>{G.makePact}</button>}
            <button type="button" className={styles.outlineButton} onClick={onClose}>{T.close}</button>
        </div>
        </div>
    )
}

interface GoalDetailsDialogProps {
    goalId: number
    onClose: () => void
}

export default function GoalDetailsDialog({ goalId, onClose }: GoalDetailsDialogProps) {
    const goal = useGoalDetails(goalId)

    let content: ReactNode
    if (goal.data) {
        content = <GoalDetailsView goal={goal.data} onClose={onClose} />
    } else if (goal.isError) {
        content = (
        <div className={styles.state}>
            <p role="alert">{T.loadFailed}</p>
            <button type="button" className={styles.outlineButton} onClick={() => goal.refetch()}>
            {T.retry}
            </button>
        </div>
        )
    } else {
        content = <p className={styles.state} role="status">{T.loading}</p>
    }

    return (
        <Modal title={T.dialogTitle} onClose={onClose}>
        {content}
        </Modal>
    )
}