import { useMemo, useState } from 'react'
import { MainLayout } from '../../../widgets/main-layout'
import { FeedGoalCard, type FeedGoal } from '../../../entities/goal'
import { CreateGoalButton } from '../../../features/create-goal'
import { GoalDetailsDialog } from '../../../features/goal-details'
import { JoinPactDialog, type JoinGoalInfo } from '../../../features/join-pact'
import type { Profile } from '../../../features/profile/model/types'
import { FEED_TEXTS as T, JOIN_TEXTS } from '../../../shared/config/texts'
import { DEFAULT_FILTERS, applyFilters, type FeedFilters } from '../model/filters'
import FeedFiltersBar from './FeedFiltersBar'
import styles from './FeedPage.module.css'

interface FeedPageProps {
    profile: Profile
    goals?: FeedGoal[]
}

export default function FeedPage({ profile, goals = [] }: FeedPageProps) {
    const [filters, setFilters] = useState<FeedFilters>(DEFAULT_FILTERS)
    const [detailsId, setDetailsId] = useState<number | null>(null)
    const [joinGoal, setJoinGoal] = useState<JoinGoalInfo | null>(null)

    // Список категорий берём из самих целей
    const categories = useMemo(() => Array.from(new Set(goals.map((goal) => goal.category))), [goals])
    const visible = useMemo(() => applyFilters(goals, filters), [goals, filters])

    function handleJoin(item: FeedGoal) {
        setJoinGoal({
            id: item.id,
            title: item.title,
            categoryName: item.category,
            pactType: JOIN_TEXTS.pairPact,
            deadline: item.deadline,
            depositAmount: item.depositAmount,
            author: { username: item.authorUsername, avatarUrl: item.authorAvatarUrl },
        })
    }

    return (
        <MainLayout coins={profile.coins} activeItem="home">
            <div className={styles.header}>
                <h1 className={styles.title}>{T.title}</h1>
                <CreateGoalButton />
            </div>

            <FeedFiltersBar filters={filters} categories={categories} onChange={setFilters} />

            {visible.length > 0 ? (
                <div className={styles.list}>
                    {visible.map((goal) => (
                        <FeedGoalCard
                            key={goal.id}
                            goal={goal}
                            onDetails={setDetailsId}
                            onJoin={handleJoin}
                        />
                    ))}
                </div>
            ) : (
                <div className={styles.empty}>
                    <p>{goals.length === 0 ? T.emptyAll : T.emptyFiltered}</p>
                </div>
            )}

            {detailsId !== null && (
                <GoalDetailsDialog goalId={detailsId} onClose={() => setDetailsId(null)} />
            )}

            {joinGoal && <JoinPactDialog goal={joinGoal} onClose={() => setJoinGoal(null)} />}
        </MainLayout>
    )
}