import { MainLayout } from '../../../widgets/main-layout'
import { GoalsList, type GoalsTab } from '../../../widgets/goals-list'
import { SideCards } from '../../../widgets/side-cards'
import type { GoalSummary } from '../../../entities/goal'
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
    goals?: GoalSummary[]
    }

    export default function GoalsPage({ profile, goals = [] }: GoalsPageProps) {
    // Числа считаем по самому списку целей, поля от сервера не нужны
    const completed = goals.filter((goal) => goal.completed).length
    const stats = [
        { label: T.total, value: goals.length },
        { label: T.inProgress, value: goals.length - completed },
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

            <CreateGoalButton />
        </div>

        <StatsRow items={stats} ariaLabel={T.statsLabel} />

        <div className={styles.columns}>
            <GoalsList title={T.listTitle} tabs={TABS} goals={goals} variant="rows" />
            <SideCards achievements={profile.achievements ?? []} />
        </div>
        </MainLayout>
    )
}