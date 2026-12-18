import { type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Handshake } from 'lucide-react'
import { ProfileGate } from '../../widgets/profile-gate'
import { MainLayout } from '../../widgets/main-layout'
import type { NavKey } from '../../widgets/main-layout/ui/Sidebar'
import { ROUTES } from '../../shared/config/routes'
import { useAction, useRead } from '../../features/pacts/api'
import { ErrorLine } from '../../features/pacts/Shared'
import { useAccount, useProfile } from '../../features/profile/api'
import type { ProfileStats } from '../../features/profile/model/types'
import StatsRow from '../../shared/ui/StatsRow'
import Invitations from './Invitations'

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
                    { label: 'Завершённые пакты', value: p.stats.completedPacts ?? 0 },
                    { label: 'Пропущено целей', value: p.stats.failedGoals },
                ]}
            />
        </>
    )
}

export function AccountTools() {
    const account = useAccount()
    const roles = useAction()
    const check = useAction<string>()
    const admin = account.data?.roles?.includes('ADMIN') || account.data?.role === 'ADMIN'
    return (
        <>
            <ErrorLine error={account.error} />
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
