import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Calendar, Handshake, Inbox, Users, Wallet } from 'lucide-react'
import { ProfileGate } from '../../widgets/profile-gate'
import { MainLayout } from '../../widgets/main-layout'
import type { NavKey } from '../../widgets/main-layout/ui/Sidebar'
import { ROUTES } from '../../shared/config/routes'
import { useAction, useRead } from '../../features/pacts/api'
import type { PactRow, Page, Pact, PactStatus } from '../../features/pacts/types'
import { ErrorLine, Empty, Pager, UserLink } from '../../features/pacts/Shared'
import { rubles } from '../../shared/lib/money'
import { useAccount, useProfile } from '../../features/profile/api'
import type { ProfileStats } from '../../features/profile/model/types'
import StatsRow from '../../shared/ui/StatsRow'
import Invitations from './Invitations'
import PactView from './PactView'
import { labels, statusText, when } from './format'

function Screen({ tab, children }: { tab: NavKey; children: ReactNode }) {
    return (
        <ProfileGate>
            {(p) => (
                <MainLayout coins={p.coins} activeItem={tab}>
                    <div className="cg-screen">{children}</div>
                </MainLayout>
            )}
        </ProfileGate>
    )
}

export function PactsScreen() {
    return (
        <Screen tab="pacts">
            <Pacts />
        </Screen>
    )
}

function Pacts() {
    const [filter, setFilter] = useState('')
    const [page, setPage] = useState(0)
    const result = useRead<Page<PactRow>>(
        '/pacts?size=12&page=' + page + (filter ? '&status=' + filter : ''),
        20000,
    )
    return (
        <>
            <div className="cg-between cg-form">
                <h1>Мои пакты</h1>
                <Link to={ROUTES.inbox} className="cg-btn ghost">
                    <Inbox size={17} />
                    Приглашения
                </Link>
            </div>
            <div className="cg-tabs">
                {['', ...Object.keys(labels)].map((k) => (
                    <button
                        key={k}
                        aria-pressed={filter === k}
                        onClick={() => {
                            setFilter(k)
                            setPage(0)
                        }}
                    >
                        {k ? labels[k as PactStatus] : 'Все'}
                    </button>
                ))}
            </div>
            <ErrorLine error={result.error} />
            {result.isPending && <p role="status">Загружаем пакты…</p>}
            {result.data?.items.length === 0 && (
                <Empty>
                    Здесь пока нет пактов
                    <Link to={ROUTES.feed} className="cg-btn">
                        Найти напарника
                    </Link>
                </Empty>
            )}
            <div className="cg-grid">
                {result.data?.items.map(
                    ({ id, goal, status, participants, nextDeadline, pendingReviewsCount }) => (
                        <section key={id} className="cg-card cg-stack">
                            <div className="cg-between">
                                <span className="cg-chip">{goal.category.name}</span>
                                <span className="cg-chip accent">{statusText[status]}</span>
                            </div>
                            <h2>{goal.title}</h2>
                            <div className="cg-row cg-muted">
                                <Users size={16} />
                                {participants.length} из {goal.participantLimit}
                                <Wallet size={16} />
                                {rubles(goal.depositAmount)}
                            </div>
                            <div className="cg-row">
                                {participants.map((p) => (
                                    <UserLink key={p.id} user={p} />
                                ))}
                            </div>
                            {nextDeadline && (
                                <span className="cg-row cg-muted">
                                    <Calendar size={16} />
                                    Ближайший срок · {when(nextDeadline)}
                                </span>
                            )}
                            {pendingReviewsCount > 0 && <strong>На проверке · {pendingReviewsCount}</strong>}
                            <Link className="cg-link cg-end" to={ROUTES.pact(id)}>
                                Открыть пакт <ArrowRight size={16} />
                            </Link>
                        </section>
                    ),
                )}
            </div>
            <Pager page={page} total={result.data?.totalPages ?? 0} change={setPage} />
        </>
    )
}

export function PactScreen() {
    const { id } = useParams()
    return (
        <Screen tab="pacts">
            <Detail key={id} id={Number(id)} />
        </Screen>
    )
}

function Detail({ id }: { id: number }) {
    const pact = useRead<Pact>('/pacts/' + id, 15000)
    return (
        <>
            <Link to={ROUTES.pacts} className="cg-link">
                ← Мои пакты
            </Link>
            {pact.isPending && <p role="status">Открываем пакт…</p>}
            <ErrorLine error={pact.error} />
            {pact.data && <PactView pact={pact.data} />}
        </>
    )
}

export function InboxScreen() {
    return (
        <Screen tab="notifications">
            <Invitations />
        </Screen>
    )
}

export function PublicScreen() {
    const { username } = useParams()
    return (
        <Screen tab="profile">
            <PublicProfile username={username ?? ''} />
        </Screen>
    )
}

function PublicProfile({ username }: { username: string }) {
    const me = useProfile().data
    const profile = useRead<{
        name: string
        avatarUrl: string | null
        username: string
        memberSince: string
        stats: ProfileStats
    }>('/users/' + encodeURIComponent(username))
    const p = profile.data
    if (!p) return profile.error ? <ErrorLine error={profile.error} /> : <p>Загружаем профиль…</p>
    return (
        <>
            <div className="cg-card cg-row">
                {p.avatarUrl && /^https?:\/\//i.test(p.avatarUrl) ? (
                    <img className="cg-avatar" alt="" referrerPolicy="no-referrer" src={p.avatarUrl} />
                ) : (
                    <div className="cg-avatar">{p.name.slice(0, 1)}</div>
                )}
                <div className="cg-grow">
                    <h1>{p.name}</h1>
                    <span className="cg-muted">
                        @{p.username} · С нами с {new Date(p.memberSince).toLocaleDateString('ru')}
                    </span>
                </div>
                {me?.username === p.username ? (
                    <Link to={ROUTES.profile} className="cg-btn ghost">
                        Мой профиль
                    </Link>
                ) : (
                    <Link
                        to={ROUTES.goals + '?invite=' + encodeURIComponent(p.username)}
                        className="cg-btn ghost"
                    >
                        <Handshake size={17} />
                        Выбрать цель для приглашения
                    </Link>
                )}
            </div>
            <StatsRow
                ariaLabel="Статистика"
                items={[
                    { label: 'Выполнено целей', value: p.stats.completedGoals },
                    { label: 'Активные пакты', value: p.stats.activePacts },
                    { label: 'Пропущено целей', value: p.stats.failedGoals },
                ]}
            />
        </>
    )
}

export function SettingsScreen() {
    return (
        <Screen tab="settings">
            <Settings />
        </Screen>
    )
}

function Settings() {
    const account = useAccount()
    const roles = useAction()
    const check = useAction<string>()
    const admin = account.data?.roles?.includes('ADMIN') || account.data?.role === 'ADMIN'
    return (
        <>
            <h1>Настройки</h1>
            <section className="cg-card cg-stack">
                <h2>Личные данные и безопасность</h2>
                <p className="cg-muted">Имя и аватар, логин, почта, пароль и завершение сеансов.</p>
                <Link className="cg-link" to={ROUTES.profileEdit}>
                    Изменить профиль <ArrowRight size={16} />
                </Link>
                <ErrorLine error={account.error} />
            </section>
            {admin && (
                <form
                    className="cg-card cg-form cg-stack"
                    onSubmit={(e) => {
                        e.preventDefault()
                        const data = new FormData(e.currentTarget)
                        const id = String(data.get('id'))
                        const grant = data.get('role') === 'ADMIN'
                        if (
                            confirm(
                                (grant ? 'Назначить администратором' : 'Снять права администратора у') +
                                    ' пользователя №' +
                                    id +
                                    '?',
                            )
                        )
                            roles.mutate({
                                path: '/auth/admin/users/' + id + '/roles',
                                method: 'PUT',
                                body: { roles: grant ? ['USER', 'ADMIN'] : ['USER'] },
                            })
                    }}
                >
                    <h2>Управление ролями</h2>
                    <label>
                        ID пользователя
                        <input name="id" required pattern="[1-9][0-9]*" inputMode="numeric" />
                    </label>
                    <label>
                        Роль
                        <select name="role">
                            <option value="USER">Пользователь</option>
                            <option value="ADMIN">Администратор</option>
                        </select>
                    </label>
                    <button className="cg-btn" disabled={roles.isPending}>
                        Изменить роль
                    </button>
                    <ErrorLine error={roles.error} />
                    {roles.isSuccess && (
                        <span role="status">
                            Роль сохранена. Права обновятся при следующем входе или обновлении токена.
                        </span>
                    )}
                </form>
            )}
            <div className="cg-card cg-between">
                <button
                    className="cg-link"
                    disabled={check.isPending}
                    onClick={() => check.mutate({ path: '/HelloWorld', method: 'GET' })}
                >
                    Проверить связь с сервером
                </button>
                {check.isSuccess && (
                    <span className="cg-chip accent" role="status">
                        Сервер доступен
                    </span>
                )}
                <ErrorLine error={check.error} />
            </div>
        </>
    )
}
