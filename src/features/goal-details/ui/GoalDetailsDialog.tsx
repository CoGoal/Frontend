import type { ReactNode } from 'react'
import { Calendar, CircleDollarSign, Clock, Heart } from 'lucide-react'
import type { GoalDetails, GoalStatus, MilestoneStatus } from '../../../entities/goal'
import { GOAL_DETAILS_TEXTS as T } from '../../../shared/config/texts'
import { rubles } from '../../../shared/lib/money'
import { UserLink } from '../../pacts/Shared'
import GoalActions from './GoalActions'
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
    onDeleted?: () => void
    inPact?: boolean
    focusAction?: boolean
    inviteUsername?: string
}

function GoalDetailsView({ goal, ...actions }: GoalDetailsViewProps) {
    return (
        <div className={styles.view}>
            <div className={styles.meta}>
                <span className={styles.chip}>{goal.category.name}</span>
                <span className={`${styles.chip} ${styles.chipStatus}`}>{GOAL_STATUS[goal.status]}</span>
            </div>

            <h3 className={styles.goalTitle}>{goal.title}</h3>

            <div className={styles.author}>
                <UserLink user={goal.author} />
            </div>

            <small>До {goal.participantLimit} участников вместе с автором</small>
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
                    <dd className={styles.factValue}>{rubles(goal.depositAmount)}</dd>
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
                                    {milestone.description && <p>{milestone.description}</p>}
                                    <div className={styles.milestoneDate}>
                                        {formatDate(milestone.deadline)}
                                    </div>
                                </div>
                                <span
                                    className={`${styles.milestoneStatus} ${
                                        milestone.status === 'COMPLETED'
                                            ? styles.done
                                            : milestone.status === 'FAILED'
                                              ? styles.failed
                                              : ''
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

            <GoalActions goal={goal} {...actions} />
        </div>
    )
}

interface GoalDetailsDialogProps {
    goalId: number
    onClose: () => void
    onDeleted?: () => void
    inPact?: boolean
    focusAction?: boolean
    inviteUsername?: string
}

export default function GoalDetailsDialog({ goalId, onClose, ...options }: GoalDetailsDialogProps) {
    const goal = useGoalDetails(goalId)

    let content: ReactNode
    if (goal.data) {
        content = <GoalDetailsView goal={goal.data} onClose={onClose} {...options} />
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
        content = (
            <p className={styles.state} role="status">
                {T.loading}
            </p>
        )
    }

    return (
        <Modal title={T.dialogTitle} onClose={onClose}>
            {content}
        </Modal>
    )
}
