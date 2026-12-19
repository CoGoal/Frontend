import Chat from '../../pacts/Chat'
import Reports from '../../pacts/Reports'
import { GoalDetailsDialog } from '../../../features/goal-details'
import { useAction, useRead } from '../../../features/pacts/api'
import type { Deposit } from '../../../features/pacts/types'
import { ErrorLine, UserLink } from '../../../features/pacts/Shared'
import { rubles } from '../../../shared/lib/money'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { ArrowLeft, Circle, CircleCheck, CircleX, Clock, Info } from 'lucide-react'
import { MainLayout } from '../../../widgets/main-layout'
import {
    PactStatusChip,
    pactKind,
    pendingReviews,
    progressText,
    reportTarget,
    terminationState,
    type CheckIn,
    type CheckInStatus,
    type MilestoneStatus,
    type PactDetails,
    type ProofType,
    type PactParticipant,
} from '../../../entities/pact'
import { ReviewProofDialog, SubmitProofDialog } from '../../../features/check-ins'
import { TerminateRequestDialog, TerminationVoteDialog } from '../../../features/terminate-pact'
import { usePactDetails } from '../../../features/pacts'
import type { Profile } from '../../../features/profile/model/types'
import { LIMITS } from '../../../shared/config/limits'
import { ROUTES } from '../../../shared/config/routes'
import {
    GOAL_CARD_TEXTS as G,
    PACT_DETAILS_TEXTS as T,
    TERMINATION_TEXTS as TT,
} from '../../../shared/config/texts'
import { formatDay } from '../../../shared/lib/format'
import { pluralize } from '../../../shared/lib/plural'
import ProgressBar from '../../../shared/ui/ProgressBar'
import styles from './PactDetailsPage.module.css'

const MILESTONE_LABEL: Record<MilestoneStatus, string> = {
    COMPLETED: T.milestoneDone,
    IN_PROGRESS: T.milestoneInProgress,
    PENDING: T.milestonePending,
    FAILED: T.milestoneFailed,
}

const MILESTONE_ICON: Record<MilestoneStatus, LucideIcon> = {
    COMPLETED: CircleCheck,
    IN_PROGRESS: Clock,
    PENDING: Circle,
    FAILED: CircleX,
}

const MILESTONE_TONE: Record<MilestoneStatus, string> = {
    COMPLETED: styles.toneSuccess,
    IN_PROGRESS: styles.tonePrimary,
    PENDING: styles.toneMuted,
    FAILED: styles.toneDanger,
}

const CHECKIN_LABEL: Record<CheckInStatus, string> = {
    PENDING: T.checkInPending,
    APPROVED: T.checkInApproved,
    AUTO_APPROVED: T.milestoneAutoApproved,
    REJECTED: T.checkInRejected,
}

const PROOF_LABEL: Record<ProofType, string> = {
    FILE: T.proofFile,
    LINK: T.proofLink,
    TEXT: T.proofText,
}

const time = (iso: string) => new Date(iso).getTime()

// Отчёты по этапу, которые отправила я
const myReports = (checkIns: CheckIn[], milestoneId: number, myId: number) =>
    checkIns.filter((item) => item.participantId === myId && item.milestone?.id === milestoneId)

// Все попытки использованы: отклонён отчёт, который был последней разрешённой попыткой
const attemptsExhausted = (reports: CheckIn[]) =>
    reports.some((item) => item.status === 'REJECTED' && item.attemptNumber >= LIMITS.checkInAttempts)

// Этап принят автоматически: за 48 часов никто не проверил отчёт
const wasAutoApproved = (reports: CheckIn[]) => reports.some((item) => item.status === 'AUTO_APPROVED')

interface CardProps {
    title: string
    children: ReactNode
}

// Белая карточка с заголовком
function Card({ title, children }: CardProps) {
    return (
        <section className={styles.card}>
            <h2 className={styles.cardTitle}>{title}</h2>
            {children}
        </section>
    )
}

function PactDetailsContent({ details, onToPacts }: { details: PactDetails; onToPacts: () => void }) {
    const { goal, participants, financialTerms, termination } = details
    const total = goal.milestones.length
    const isActive = details.status === 'ACTIVE'
    const myId = details.myParticipantId
    const me = participants.find((participant) => participant.participantId === myId)
    const deposit = rubles(financialTerms.depositAmount)
    const reward = financialTerms.rewardCoins
    const [section, setSection] = useState<'overview' | 'reports' | 'chat'>('overview')
    const [editing, setEditing] = useState(false)
    const action = useAction()
    const path = '/pacts/' + details.id
    const depositPath = path + '/deposits/me'
    const payment = useRead<Deposit>(depositPath, 20000, !!me?.depositStatus)
    const confirmDeposit = useAction<PactDetails>()
    const confirmed = participants.filter((participant) => participant.depositStatus === 'PAID').length
    const canConfirm = payment.data?.canConfirmDemo && me?.depositStatus === 'PENDING_PAYMENT'

    // Окно отчёта можно открыть и по ссылке с карточки пакта (?report=1)
    const [searchParams, setSearchParams] = useSearchParams()
    const [reportOpen, setReportOpen] = useState(() => searchParams.get('report') === '1')
    const [reviewId, setReviewId] = useState<number | null>(null)
    const [terminateOpen, setTerminateOpen] = useState(false)
    const [voteFrom, setVoteFrom] = useState<PactParticipant | null>(null)
    const termState = terminationState(details)

    const target = reportTarget(details)
    const reviewIds = new Set(pendingReviews(details).map((item) => item.id))

    function closeReport() {
        setReportOpen(false)
        if (searchParams.has('report')) {
            const next = new URLSearchParams(searchParams)
            next.delete('report')
            setSearchParams(next, { replace: true })
        }
    }

    // Почему нельзя расторгнуть пакт (или null, если можно)
    const blockedReason = !termination.canTerminate
        ? 'Расторжение недоступно после дедлайна или нарушения условий.'
        : !isActive
          ? T.terminateBlockedStatus
          : null

    // Сначала я, потом остальные
    const ordered = [...participants].sort(
        (a, b) => Number(b.participantId === myId) - Number(a.participantId === myId),
    )
    const history = [...details.recentCheckIns].sort((a, b) => time(b.submittedAt) - time(a.submittedAt))

    return (
        <>
            <div className={styles.header}>
                <div className={styles.headerMain}>
                    <div className={styles.chips}>
                        <PactStatusChip status={details.status} />
                        <span className={styles.kind}>
                            {goal.category.name} | {pactKind(goal.participantLimit)}
                        </span>
                    </div>
                    <h1 className={styles.title}>{goal.title}</h1>
                    <p className={styles.deadline}>
                        {T.deadline}: {formatDay(goal.deadline)}
                    </p>
                </div>
                {/* Кнопка есть, только если сейчас можно отправить отчёт */}
                {target && (
                    <button type="button" className={styles.reportButton} onClick={() => setReportOpen(true)}>
                        {T.sendReport}
                    </button>
                )}
            </div>

            <div className={styles.columns}>
                <div className={styles.main}>
                    <nav className="cg-tabs" aria-label="Разделы пакта">
                        <button aria-pressed={section === 'overview'} onClick={() => setSection('overview')}>
                            Обзор
                        </button>
                        <button aria-pressed={section === 'reports'} onClick={() => setSection('reports')}>
                            Все отчёты
                        </button>
                        <button aria-pressed={section === 'chat'} onClick={() => setSection('chat')}>
                            Чат
                        </button>
                    </nav>
                    {section === 'chat' && me && <Chat pactId={details.id} userId={me.user.id} />}
                    {section === 'reports' && me && <Reports pact={details} me={me} />}
                    {section === 'overview' && (
                        <>
                            {goal.description && (
                                <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                                    {goal.description}
                                </p>
                            )}
                            <Card title={T.participantsTitle}>
                                <div className={styles.progressList}>
                                    {ordered.map((participant) => {
                                        const mine = participant.participantId === myId
                                        const label = mine
                                            ? T.yourProgress
                                            : T.progressOf(participant.user.username)
                                        const percent =
                                            total > 0 ? (participant.completedMilestones / total) * 100 : 0
                                        return (
                                            <div
                                                key={participant.participantId}
                                                className={styles.progressRow}
                                            >
                                                <div className={styles.progressHead}>
                                                    <span>{label}</span>
                                                    <span className={styles.progressCount}>
                                                        {progressText(participant.completedMilestones, total)}
                                                    </span>
                                                </div>
                                                <div className="cg-between">
                                                    <UserLink user={participant.user} />
                                                    <small>{participant.depositStatusLabel}</small>
                                                </div>
                                                <ProgressBar
                                                    percent={percent}
                                                    label={label}
                                                    tone={mine ? 'primary' : 'accent'}
                                                />
                                            </div>
                                        )
                                    })}
                                </div>
                            </Card>

                            <Card title={T.milestonesTitle}>
                                {total > 0 ? (
                                    <ol className={styles.rows}>
                                        {goal.milestones.map((milestone) => {
                                            const Icon = MILESTONE_ICON[milestone.status] ?? Circle
                                            const tone = MILESTONE_TONE[milestone.status] ?? styles.toneMuted
                                            const reports = myReports(
                                                details.recentCheckIns,
                                                milestone.id,
                                                myId,
                                            )
                                            const auto =
                                                milestone.status === 'COMPLETED' && wasAutoApproved(reports)
                                            const exhausted =
                                                milestone.status === 'FAILED' && attemptsExhausted(reports)

                                            return (
                                                <li key={milestone.id} className={styles.row}>
                                                    <Icon
                                                        className={tone}
                                                        size={24}
                                                        strokeWidth={1.75}
                                                        aria-hidden="true"
                                                    />
                                                    <span className={styles.rowText}>
                                                        <span className={styles.rowTitle}>
                                                            {milestone.title}
                                                        </span>
                                                        <span className={styles.rowSub}>
                                                            {formatDay(milestone.deadline)}
                                                        </span>
                                                    </span>
                                                    {auto ? (
                                                        <span className={styles.autoChip}>
                                                            {T.milestoneAutoApproved}
                                                        </span>
                                                    ) : (
                                                        <span className={`${styles.rowStatus} ${tone}`}>
                                                            {MILESTONE_LABEL[milestone.status] ??
                                                                milestone.status}
                                                        </span>
                                                    )}
                                                    {exhausted && (
                                                        <div className={styles.alert}>
                                                            <span className={styles.alertTitle}>
                                                                {T.attemptsUsedTitle}
                                                            </span>
                                                            <span className={styles.alertText}>
                                                                {T.attemptsUsedText}
                                                            </span>
                                                        </div>
                                                    )}
                                                </li>
                                            )
                                        })}
                                    </ol>
                                ) : (
                                    <p className={styles.empty}>{T.noMilestones}</p>
                                )}
                            </Card>

                            <Card title={T.historyTitle}>
                                {history.length > 0 ? (
                                    <ul className={styles.rows}>
                                        {history.map((checkIn) => {
                                            const parts = [
                                                formatDay(checkIn.submittedAt),
                                                ...Array.from(
                                                    new Set(
                                                        checkIn.proofs.map(
                                                            (proof) => PROOF_LABEL[proof.type] ?? proof.type,
                                                        ),
                                                    ),
                                                ),
                                            ]
                                            if (checkIn.participantId !== myId)
                                                parts.push(`@${checkIn.author.username}`)
                                            return (
                                                <li key={checkIn.id} className={styles.row}>
                                                    <span className={styles.rowText}>
                                                        <span className={styles.rowTitle}>
                                                            {checkIn.milestone?.title ?? T.wholeGoal}
                                                        </span>
                                                        <span className={styles.rowSub}>
                                                            {parts.filter(Boolean).join(' | ')}
                                                        </span>
                                                    </span>
                                                    {reviewIds.has(checkIn.id) && (
                                                        <button
                                                            type="button"
                                                            className={styles.reviewButton}
                                                            onClick={() => setReviewId(checkIn.id)}
                                                        >
                                                            {T.review}
                                                        </button>
                                                    )}
                                                    <span
                                                        className={`${styles.rowStatus} ${
                                                            checkIn.status === 'REJECTED'
                                                                ? styles.toneDanger
                                                                : styles.toneSuccess
                                                        }`}
                                                    >
                                                        {CHECKIN_LABEL[checkIn.status] ?? checkIn.status}
                                                    </span>
                                                </li>
                                            )
                                        })}
                                    </ul>
                                ) : (
                                    <p className={styles.empty}>{T.historyEmpty}</p>
                                )}
                            </Card>
                        </>
                    )}
                </div>

                <aside className={styles.aside}>
                    <Card title={T.termsTitle}>
                        <dl className={styles.terms}>
                            <div>
                                <dt>{T.charity}</dt>
                                <dd>{financialTerms.charity.name}</dd>
                            </div>
                            <div>
                                <dt>{T.reward}</dt>
                                <dd>
                                    {reward} {pluralize(reward, G.coinForms)}
                                </dd>
                            </div>
                            <div>
                                <dt>{T.endDate}</dt>
                                <dd>{formatDay(goal.deadline)}</dd>
                            </div>
                        </dl>
                    </Card>

                    <Card title={T.yourDeposit}>
                        <span className={styles.deposit}>{deposit}</span>
                        <span className={styles.depositStatus}>
                            {payment.data?.statusLabel ?? me?.depositStatusLabel ?? 'Залог не выставлен'}
                        </span>
                        <ErrorLine error={payment.error} />
                        {details.status === 'AWAITING_DEPOSITS' && (
                            <>
                                <span role="status" className={styles.hint}>
                                    Внесли залог {confirmed} из {participants.length}. Пакт начнётся, когда
                                    все участники подтвердят свои залоги.
                                </span>
                                {canConfirm && (
                                    <>
                                        <button
                                            type="button"
                                            className="cg-btn"
                                            disabled={confirmDeposit.isPending}
                                            onClick={() => confirmDeposit.mutate({ path: depositPath + '/demo' })}
                                        >
                                            {confirmDeposit.isPending ? 'Подтверждаем…' : 'Внести тестовый залог'}
                                        </button>
                                        <p className={styles.hint}>Деньги и монеты не списываются.</p>
                                    </>
                                )}
                                {me?.depositStatus === 'PENDING_PAYMENT' && payment.data && !canConfirm && (
                                    <p className={styles.hint}>Внесение залога сейчас недоступно.</p>
                                )}
                                <ErrorLine error={confirmDeposit.error} />
                            </>
                        )}
                        {confirmDeposit.isSuccess && (
                            <span role="status" className="cg-note">
                                Тестовый залог внесён. {isActive ? 'Пакт активен.' : ''}
                            </span>
                        )}
                        <details className="cg-stack">
                            <summary>{T.refundTerms}</summary>
                            <p>
                                Если вы выполнили цель или все участники согласились расторгнуть пакт, залог
                                ожидает возврата. При пропуске срока или трёх отклонённых попытках он
                                предназначен для перечисления в фонд.
                            </p>
                        </details>
                    </Card>

                    <Card title={T.manageTitle}>
                        <ErrorLine error={action.error} />
                        {details.status === 'FORMING' && (
                            <div className="cg-stack">
                                <p>
                                    В пакте {participants.length} из {goal.participantLimit} участников
                                </p>
                                {me?.isAuthor && (
                                    <>
                                        <button className="cg-btn" onClick={() => setEditing(true)}>
                                            {goal.editable ? 'Управление целью' : 'Пригласить напарника'}
                                        </button>
                                        <Link className="cg-link" to={ROUTES.inbox}>
                                            Приглашения и отклики
                                        </Link>
                                        {participants.length > 1 && (
                                            <button
                                                className="cg-btn ghost"
                                                disabled={action.isPending}
                                                onClick={() =>
                                                    confirm(
                                                        'Завершить набор? Заявки без ответа будут отклонены.',
                                                    ) && action.mutate({ path: path + '/close-recruitment' })
                                                }
                                            >
                                                Завершить набор
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        )}
                        {isActive && (
                            <>
                                {termState.kind === 'waiting' && (
                                    <button
                                        className="cg-link"
                                        disabled={action.isPending}
                                        onClick={() =>
                                            action.mutate({
                                                path: path + '/termination-votes',
                                                method: 'DELETE',
                                            })
                                        }
                                    >
                                        Отозвать голос
                                    </button>
                                )}
                                {termState.kind === 'incoming' && termState.from && (
                                    <div className={styles.incoming}>
                                        <p className={styles.incomingText}>
                                            {TT.incomingBanner(termState.from.user.username)}
                                        </p>
                                        <button
                                            type="button"
                                            className={styles.incomingButton}
                                            onClick={() => setVoteFrom(termState.from ?? null)}
                                        >
                                            {TT.viewRequest}
                                        </button>
                                    </div>
                                )}
                                {termState.canRequest && (
                                    <button
                                        type="button"
                                        className={styles.terminateButton}
                                        disabled={!termState.canRequest}
                                        onClick={() => setTerminateOpen(true)}
                                    >
                                        {T.terminate}
                                    </button>
                                )}
                                {termState.kind === 'waiting' && (
                                    <p className={styles.hint}>{TT.requestSentHint}</p>
                                )}
                                {termState.kind === 'none' && blockedReason && (
                                    <p className={styles.blocked}>
                                        <Info size={14} strokeWidth={1.75} aria-hidden="true" />
                                        <span>{blockedReason}</span>
                                    </p>
                                )}
                                {termination.votedParticipantIds.length > 0 && (
                                    <p className={styles.hint}>
                                        {T.votes(
                                            termination.votedParticipantIds.length,
                                            termination.requiredVotes,
                                        )}
                                    </p>
                                )}
                            </>
                        )}
                        {!isActive && details.status !== 'FORMING' && (
                            <Link className="cg-link" to={ROUTES.pacts}>
                                Все пакты
                            </Link>
                        )}
                    </Card>
                </aside>
            </div>

            {editing && (
                <GoalDetailsDialog
                    goalId={goal.id}
                    onClose={() => setEditing(false)}
                    onDeleted={onToPacts}
                    inPact
                />
            )}
            {reportOpen && <SubmitProofDialog details={details} onClose={closeReport} />}
            {reviewId !== null && (
                <ReviewProofDialog
                    checkInId={reviewId}
                    goalTitle={goal.title}
                    onClose={() => setReviewId(null)}
                />
            )}
            {terminateOpen && (
                <TerminateRequestDialog details={details} onClose={() => setTerminateOpen(false)} />
            )}
            {voteFrom && (
                <TerminationVoteDialog
                    details={details}
                    initiator={voteFrom}
                    onClose={() => setVoteFrom(null)}
                    onToPacts={onToPacts}
                />
            )}
        </>
    )
}

interface PactDetailsPageProps {
    profile: Profile
    pactId: number
    // Куда вести ссылку «Назад к моим пактам»
    basePath?: string
}

export default function PactDetailsPage({ profile, pactId, basePath = ROUTES.pacts }: PactDetailsPageProps) {
    const pact = usePactDetails(pactId)
    const navigate = useNavigate()

    let content: ReactNode
    if (pact.data) {
        content = <PactDetailsContent key={pactId} details={pact.data} onToPacts={() => navigate(basePath)} />
    } else if (pact.isError) {
        content = (
            <div className={styles.state}>
                <p role="alert">{T.loadFailed}</p>
                <button type="button" className={styles.retry} onClick={() => pact.refetch()}>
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
        <MainLayout coins={profile.coins} activeItem="pacts">
            <Link to={basePath} className={styles.back}>
                <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
                {T.back}
            </Link>
            {content}
        </MainLayout>
    )
}
