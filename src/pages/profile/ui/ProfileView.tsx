import { Link } from 'react-router-dom'
import { User } from 'lucide-react'
import { MainLayout } from '../../../widgets/main-layout'
import { GoalsList, type GoalsTab } from '../../../widgets/goals-list'
import { SideCards } from '../../../widgets/side-cards'
import { useMyGoals } from '../../../features/pacts/api'
import { ErrorLine } from '../../../features/pacts/Shared'
import type { Profile } from '../../../features/profile/model/types'
import { ROUTES } from '../../../shared/config/routes'
import { GOALS_TEXTS as G, PROFILE_VIEW_TEXTS as T } from '../../../shared/config/texts'
import StatsRow from '../../../shared/ui/StatsRow'
import styles from './ProfileView.module.css'

// Вкладки блока «Мои цели и пакты» в профиле
const GOAL_TABS: GoalsTab[] = [
    { key: 'all', label: G.tabAll, empty: G.emptyAll },
    { key: 'inPact', label: G.tabInPact, empty: G.emptyInPact },
    { key: 'completed', label: G.tabCompleted, empty: G.emptyCompleted },
]

interface ProfileViewProps {
    profile: Profile
}

// Аватар показываем, только если это настоящая ссылка
const isHttpUrl = (url: string | null) => /^https?:\/\//i.test(url ?? '')

export default function ProfileView({ profile }: ProfileViewProps) {
    const query = useMyGoals(profile.id)
    const goals = query.data?.goals ?? []
    const stats = [
        { label: T.completedGoals, value: profile.stats?.completedGoals ?? 0 },
        { label: T.activeGoals, value: profile.stats?.activePacts ?? 0 },
        { label: T.completedPacts, value: query.data?.finished ?? 0 },
        { label: T.coins, value: profile.coins },
    ]

    return (
        <MainLayout coins={profile.coins} activeItem="profile">
            <h1 className={styles.title}>{T.pageTitle}</h1>

            <section className={styles.user}>
                <div className={styles.userInfo}>
                    {isHttpUrl(profile.avatarUrl) ? (
                        <img
                            className={styles.avatar}
                            src={profile.avatarUrl ?? undefined}
                            alt={T.avatarAlt}
                            referrerPolicy="no-referrer"
                        />
                    ) : (
                        <div className={`${styles.avatar} ${styles.avatarEmpty}`} aria-label={T.avatarAlt}>
                            <User size={32} strokeWidth={1.5} aria-hidden="true" />
                        </div>
                    )}

                    <div>
                        <h2 className={styles.name}>{profile.name || profile.username}</h2>
                        <p className={styles.username}>@{profile.username}</p>
                    </div>
                </div>

                <Link to={ROUTES.profileEdit} className={styles.editButton}>
                    {T.edit}
                </Link>
            </section>

            <StatsRow items={stats} ariaLabel={T.statsLabel} />

            <div className={styles.columns}>
                {query.isPending ? (
                    <p role="status">Загрузка…</p>
                ) : query.error ? (
                    <ErrorLine error={query.error} />
                ) : (
                    <GoalsList title={G.title} tabs={GOAL_TABS} goals={goals} />
                )}
                <SideCards achievements={profile.achievements ?? []} />
            </div>
        </MainLayout>
    )
}
