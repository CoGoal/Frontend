import { useSearchParams } from 'react-router-dom'
import { MainLayout } from '../../../widgets/main-layout'
import { GoalsList, type GoalsTab } from '../../../widgets/goals-list'
import { SideCards } from '../../../widgets/side-cards'
import { useMyGoals } from '../../../features/pacts/api'
import { ErrorLine } from '../../../features/pacts/Shared'
import type { Profile } from '../../../features/profile/model/types'
import { GOALS_PAGE_TEXTS as T } from '../../../shared/config/texts'
import StatsRow from '../../../shared/ui/StatsRow'
import styles from './GoalsPage.module.css'
import { CreateGoalButton } from '../../../features/create-goal'

// Пять вкладок: как называются и что писать, когда в них пусто
const TABS: GoalsTab[] = [
    { key: 'all', label: T.tabAll, empty: T.emptyAll },
    { key: 'inProgress', label: T.tabInProgress, empty: T.emptyInProgress },
    { key: 'completed', label: T.tabCompleted, empty: T.emptyCompleted },
    { key: 'inPact', label: T.tabInPact, empty: T.emptyInPact },
    { key: 'personal', label: T.tabPersonal, empty: T.emptyPersonal },
]

interface GoalsPageProps {
    profile: Profile
}

export default function GoalsPage({ profile }: GoalsPageProps) {
    const [params, setParams] = useSearchParams()
    const name = params.get('invite') ?? ''
    const invite = /^[a-zA-Z0-9_]{3,32}$/.test(name) ? name : undefined
    const query = useMyGoals()
    const goals = query.data?.goals ?? []
    // Числа считаем по самому списку целей, поля от сервера не нужны
    const completed = goals.filter((goal) => goal.completed).length
    const stats = [
        { label: T.total, value: goals.length },
        { label: T.inProgress, value: goals.filter((g) => g.status === 'ACTIVE').length },
        { label: T.completed, value: completed },
        { label: T.coins, value: profile.coins },
    ]

    return (
        <MainLayout coins={profile.coins} activeItem="goals">
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>{T.title}</h1>
                    <p className={styles.subtitle}>{T.subtitle}</p>
                </div>

                <CreateGoalButton inviteUsername={invite} />
            </div>

            <StatsRow items={stats} ariaLabel={T.statsLabel} />

            {invite && (
                <div className="cg-note cg-between">
                    Откройте цель с набором участников, чтобы пригласить @{invite}
                    <button className="cg-link" onClick={() => setParams({})}>
                        Отмена
                    </button>
                </div>
            )}
            <div className={styles.columns}>
                {query.isPending ? (
                    <p role="status">Загружаем цели…</p>
                ) : query.error ? (
                    <ErrorLine error={query.error} />
                ) : (
                    <GoalsList
                        title={T.listTitle}
                        tabs={TABS}
                        goals={goals}
                        variant="rows"
                        inviteUsername={invite}
                    />
                )}
                <SideCards achievements={profile.achievements ?? []} />
            </div>
        </MainLayout>
    )
}
