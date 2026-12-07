import { useMemo, useState } from 'react'
import { MainLayout } from '../../../widgets/main-layout'
import { FeedGoalCard, type FeedGoal } from '../../../entities/goal'
import { CreateGoalButton } from '../../../features/create-goal'
import type { Profile } from '../../../features/profile/model/types'
import { FEED_TEXTS as T } from '../../../shared/config/texts'
import { DEFAULT_FILTERS, applyFilters, type FeedFilters } from '../model/filters'
import FeedFiltersBar from './FeedFiltersBar'
import styles from './FeedPage.module.css'
import { GoalDetailsDialog } from '../../../features/goal-details'

interface FeedPageProps {
    profile: Profile
    goals?: FeedGoal[]
}

export default function FeedPage({ profile, goals = [] }: FeedPageProps) {
    const [filters, setFilters] = useState<FeedFilters>(DEFAULT_FILTERS)
    const [detailsId, setDetailsId] = useState<number | null>(null)

    // Список категорий берём из самих целей
    const categories = useMemo(() => Array.from(new Set(goals.map((goal) => goal.category))), [goals])
    const visible = useMemo(() => applyFilters(goals, filters), [goals, filters])

    return (
        <MainLayout coins={profile.coins} activeItem="home">
        <div className={styles.header}>
            <h1 className={styles.title}>{T.title}</h1>
            <CreateGoalButton />
        </div>

        <FeedFiltersBar filters={filters} categories={categories} onChange={setFilters} />

        {visible.length > 0 ? (
            <div className={styles.list}>
            {visible.map((goal) => <FeedGoalCard key={goal.id} goal={goal} onDetails={setDetailsId} />)}
            </div>
        ) : (
            <div className={styles.empty}>
            <p>{goals.length === 0 ? T.emptyAll : T.emptyFiltered}</p>
            </div>
        )}
        {detailsId !== null && (
            <GoalDetailsDialog goalId={detailsId} onClose={() => setDetailsId(null)} />
        )}
        </MainLayout>
    )
}