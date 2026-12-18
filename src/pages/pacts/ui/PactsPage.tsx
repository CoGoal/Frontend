import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CircleAlert, CircleCheck, CircleX, Handshake, Mail } from 'lucide-react'
import { MainLayout } from '../../../widgets/main-layout'
import {
    ClosedInviteCard,
    PACT_STATUS_LABEL,
    IncomingRequestCard,
    OutgoingRequestCard,
    PactCard,
    PendingInviteCard,
    isOngoing,
    type PactInvitation,
    type PactSummary,
} from '../../../entities/pact'
import {
    InvitationDialog,
    useCancelInvitation,
    useDeclineInvitation,
    useInvitations,
    useOutgoingInvitations,
    usePacts,
    usePublishGoal,
} from '../../../features/pacts'
import type { Profile } from '../../../features/profile/model/types'
import { parseServerError } from '../../../shared/api/errors'
import { ROUTES } from '../../../shared/config/routes'
import { INVITATION_TEXTS as I, PACTS_TEXTS as T } from '../../../shared/config/texts'
import { pluralize } from '../../../shared/lib/plural'
import StatsRow, { type StatItem } from '../../../shared/ui/StatsRow'
import { summarize } from '../model/summary'
import PactsAside from './PactsAside'
import styles from './PactsPage.module.css'

type TabKey = 'all' | 'active' | 'invitations' | 'completed'

const TABS: { key: TabKey; label: string; empty: string }[] = [
    { key: 'all', label: T.tabAll, empty: T.emptyAll },
    { key: 'active', label: T.tabActive, empty: T.emptyActive },
    { key: 'invitations', label: T.tabInvitations, empty: T.emptyInvitations },
    { key: 'completed', label: T.tabCompleted, empty: T.emptyCompleted },
]

// Какие пакты попадают во вкладки (приглашения устроены отдельно)
const MATCH: Record<Exclude<TabKey, 'invitations'>, (pact: PactSummary) => boolean> = {
    all: () => true,
    active: (pact) => isOngoing(pact.status),
    completed: (pact) => !isOngoing(pact.status),
}

interface PactsPageProps {
    profile: Profile
    // Откуда строить ссылки на страницы пактов
    basePath?: string
}

export default function PactsPage({ profile, basePath = ROUTES.pacts }: PactsPageProps) {
    const pactsQuery = usePacts()
    const navigate = useNavigate()
    const incomingQuery = useInvitations()
    const pendingQuery = useOutgoingInvitations('PENDING')
    const expiredQuery = useOutgoingInvitations('EXPIRED')
    const declinedQuery = useOutgoingInvitations('DECLINED')
    const decline = useDeclineInvitation()
    const cancel = useCancelInvitation()
    const publish = usePublishGoal()

    const [tab, setTab] = useState<TabKey>('all')
    const [status, setStatus] = useState('')
    const [viewed, setViewed] = useState<PactInvitation | null>(null)

    const pacts = pactsQuery.data ?? []
    const incoming = incomingQuery.data ?? []
    const outgoingPending = pendingQuery.data ?? []
    const summary = summarize(pacts, incoming)
    // Пакт, в котором есть отчёт напарника, ожидающий моей проверки
    const reviewPact = pacts.find((pact) => pact.pendingReviewsCount > 0)

    // Мои отклики на чужие цели и мои приглашения, на которые ещё не ответили
    const outgoingRequests = outgoingPending.filter((item) => item.kind === 'JOIN_REQUEST')
    const outgoingInvites = outgoingPending.filter((item) => item.kind === 'INVITE')
    // Просроченные и отклонённые приглашения показываем, пока цель скрыта из ленты
    const closedInvites = [...(expiredQuery.data ?? []), ...(declinedQuery.data ?? [])].filter(
        (item) =>
            item.kind === 'INVITE' &&
            item.goal.visibility === 'INVITE_PENDING' &&
            !outgoingInvites.some((i) => i.goal.id === item.goal.id),
    )

    const invitationQueries = [incomingQuery, pendingQuery, expiredQuery, declinedQuery]
    const invitationsReady = invitationQueries.every((query) => query.data)
    const invitationsFailed = invitationQueries.some((query) => query.isError)
    const invitationsEmpty = incoming.length + outgoingPending.length + closedInvites.length === 0

    const stats: StatItem[] = [
        { label: T.statActive, value: summary.active, icon: Handshake, tone: 'primary' },
        { label: T.statInvitations, value: summary.invitations, icon: Mail, tone: 'warning' },
        { label: T.statCompleted, value: summary.completed, icon: CircleCheck, tone: 'success' },
        { label: T.statViolated, value: summary.violated, icon: CircleX, tone: 'danger' },
    ]

    // Строка под заголовком «Требуют твоего внимания»
    const attention: string[] = []
    if (summary.pendingReviews > 0) {
        attention.push(
            `${summary.pendingReviews} ${pluralize(summary.pendingReviews, T.evidenceForms)} ${T.onReview}`,
        )
    }
    if (summary.invitations > 0) {
        attention.push(`${summary.invitations} ${pluralize(summary.invitations, T.newInvitationForms)}`)
    }

    const busy = decline.isPending || cancel.isPending || publish.isPending
    const actionError = [decline, cancel, publish].find((mutation) => mutation.isError)?.error

    // У вкладки «Приглашения» в названии число входящих: «Приглашения (2)»
    const tabLabel = (key: TabKey, label: string) =>
        key === 'invitations' && summary.invitations > 0 ? `${label} (${summary.invitations})` : label

    const currentEmpty = TABS.find((item) => item.key === tab)?.empty ?? T.emptyAll

    const emptyBlock = (
        <div className={styles.empty}>
            <p>{currentEmpty}</p>
        </div>
    )
    const loading = (
        <p className={styles.state} role="status">
            {T.loading}
        </p>
    )
    const failed = (retry: () => void) => (
        <div className={styles.state}>
            <p role="alert">{T.loadFailed}</p>
            <button type="button" className={styles.retry} onClick={retry}>
                {T.retry}
            </button>
        </div>
    )

    const retryInvitations = () => {
        invitationQueries.forEach((query) => {
            if (query.isError) query.refetch()
        })
    }

    let content: ReactNode
    if (tab === 'invitations') {
        if (invitationsReady) {
            content = invitationsEmpty ? (
                emptyBlock
            ) : (
                <div className={styles.list}>
                    {incoming.map((invitation) => (
                        <IncomingRequestCard
                            key={invitation.id}
                            invitation={invitation}
                            busy={busy}
                            onView={setViewed}
                            onDecline={(id) => decline.mutate(id)}
                        />
                    ))}
                    {outgoingRequests.map((invitation) => (
                        <OutgoingRequestCard
                            key={invitation.id}
                            invitation={invitation}
                            busy={busy}
                            onCancel={(id) => cancel.mutate(id)}
                        />
                    ))}
                    {outgoingInvites.map((invitation) => (
                        <PendingInviteCard key={invitation.id} invitation={invitation} />
                    ))}
                    {closedInvites.map((invitation) => (
                        <ClosedInviteCard
                            key={invitation.id}
                            invitation={invitation}
                            busy={busy}
                            onPublish={(goalId) => publish.mutate(goalId)}
                        />
                    ))}
                </div>
            )
        } else if (invitationsFailed) {
            content = failed(retryInvitations)
        } else {
            content = loading
        }
    } else if (pactsQuery.data) {
        const visible = pacts
            .filter(MATCH[tab])
            .filter((pact) => tab !== 'all' || !status || pact.status === status)
        content =
            visible.length > 0 ? (
                <div className={styles.list}>
                    {visible.map((pact) => (
                        <PactCard
                            key={pact.id}
                            pact={pact}
                            myUsername={profile.username}
                            detailsPath={`${basePath}/${pact.id}`}
                        />
                    ))}
                </div>
            ) : (
                emptyBlock
            )
    } else if (pactsQuery.isError) {
        content = failed(() => pactsQuery.refetch())
    } else {
        content = loading
    }

    return (
        <MainLayout coins={profile.coins} activeItem="pacts">
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>{T.title}</h1>
                    <p className={styles.subtitle}>{T.subtitle}</p>
                </div>
                <div className="cg-row">
                    <Link className="cg-link" to={ROUTES.inbox}>
                        Все приглашения и отклики
                    </Link>
                    <Link to={ROUTES.feed} className={styles.findLink}>
                        {T.findPartner}
                    </Link>
                </div>
            </div>

            <StatsRow items={stats} ariaLabel={T.statsLabel} />

            {attention.length > 0 && (
                <section className={styles.attention} aria-label={T.attentionTitle}>
                    <CircleAlert
                        className={styles.attentionIcon}
                        size={24}
                        strokeWidth={1.75}
                        aria-hidden="true"
                    />
                    <div className={styles.attentionText}>
                        <h2 className={styles.attentionTitle}>{T.attentionTitle}</h2>
                        <p className={styles.attentionDetails}>{attention.join(' | ')}</p>
                    </div>
                    <button
                        type="button"
                        className={styles.attentionButton}
                        onClick={() => {
                            if (summary.invitations > 0) setTab('invitations')
                            else if (reviewPact) navigate(`${basePath}/${reviewPact.id}`)
                            else setTab('active')
                        }}
                    >
                        {T.view}
                    </button>
                </section>
            )}

            {tab === 'all' && (
                <div className="cg-form cg-row">
                    <select
                        aria-label="Статус пакта"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="">Все статусы</option>
                        {Object.entries(PACT_STATUS_LABEL).map(([key, label]) => (
                            <option key={key} value={key}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>
            )}
            <div className={styles.tabs} role="tablist" aria-label={T.tabsLabel}>
                {TABS.map(({ key, label }) => (
                    <button
                        key={key}
                        type="button"
                        role="tab"
                        id={`pacts-tab-${key}`}
                        aria-selected={tab === key}
                        aria-controls="pacts-panel"
                        className={`${styles.tab} ${tab === key ? styles.tabActive : ''}`}
                        onClick={() => {
                            setStatus('')
                            setTab(key)
                        }}
                    >
                        {tabLabel(key, label)}
                    </button>
                ))}
            </div>

            <div className={styles.columns}>
                <div
                    id="pacts-panel"
                    role="tabpanel"
                    aria-labelledby={`pacts-tab-${tab}`}
                    className={styles.panel}
                >
                    {actionError && (
                        <p className={styles.replyError} role="alert">
                            {parseServerError(actionError).form ?? I.actionFailed}
                        </p>
                    )}
                    {content}
                </div>
                <PactsAside deadlines={summary.deadlines} depositsTotal={summary.depositsTotal} />
            </div>

            {viewed && <InvitationDialog invitation={viewed} onClose={() => setViewed(null)} />}
        </MainLayout>
    )
}
