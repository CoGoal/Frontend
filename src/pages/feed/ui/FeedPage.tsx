import { JoinPactDialog } from '../../../features/join-pact'
import { pactKind } from '../../../entities/pact'
import { useOutgoingInvitations } from '../../../features/pacts'
import { useEffect, useState } from 'react'
import { useCategories } from '../../../features/create-goal/api/useDictionaries'
import { useRead } from '../../../features/pacts/api'
import { ErrorLine, Pager } from '../../../features/pacts/Shared'
import type { Card, Page } from '../../../features/pacts/types'
import { MainLayout } from '../../../widgets/main-layout'
import { FeedGoalCard, type FeedGoal } from '../../../entities/goal'
import { CreateGoalButton } from '../../../features/create-goal'
import type { Profile } from '../../../features/profile/model/types'
import { FEED_TEXTS as T } from '../../../shared/config/texts'
import { DEFAULT_FILTERS, feedPath, type FeedFilters } from '../model/filters'
import FeedFiltersBar from './FeedFiltersBar'
import styles from './FeedPage.module.css'
import { GoalDetailsDialog } from '../../../features/goal-details'

interface FeedPageProps {
    profile: Profile
}

export default function FeedPage({ profile }: FeedPageProps) {
    const [joinGoal, setJoinGoal] = useState<FeedGoal>()
    const outgoing = useOutgoingInvitations('PENDING')
    const [filters, setFilters] = useState<FeedFilters>(DEFAULT_FILTERS)
    const [details, setDetails] = useState<{ id: number; focus?: boolean }>()

    const [page, setPage] = useState(0)
    const [search, setSearch] = useState('')
    useEffect(() => {
        const timer = setTimeout(() => setSearch(filters.search), 250)
        return () => clearTimeout(timer)
    }, [filters.search])
    const dictionary = useCategories()
    const categories = dictionary.data?.map((c) => c.name) ?? []
    const categoryId = dictionary.data?.find((c) => c.name === filters.category)?.id
    const feed = useRead<Page<Card>>(feedPath({ ...filters, search }, page, categoryId))
    const visible: FeedGoal[] = (feed.data?.items ?? []).map((g) => ({
        ...g,
        category: g.category.name,
        description: g.description ?? '',
        authorUsername: g.author.username,
        authorAvatarUrl: g.author.avatarUrl,
    }))

    return (
        <MainLayout coins={profile.coins} activeItem="home">
            <div className={styles.header}>
                <h1 className={styles.title}>{T.title}</h1>
                <CreateGoalButton />
            </div>

            <FeedFiltersBar
                filters={filters}
                categories={categories}
                onChange={(next) => {
                    setPage(0)
                    setFilters(next)
                }}
            />

            <ErrorLine error={dictionary.error || feed.error} />
            {feed.isPending ? (
                <p role="status">Загружаем ленту…</p>
            ) : feed.isError ? (
                <button className="cg-btn" onClick={() => feed.refetch()}>
                    Повторить
                </button>
            ) : visible.length > 0 ? (
                <div className={styles.list}>
                    {visible.map((goal) => (
                        <FeedGoalCard
                            key={goal.id}
                            goal={goal}
                            onDetails={(id, focus) => {
                                if (focus && !outgoing.data?.some((i) => i.goal.id === id)) setJoinGoal(goal)
                                else setDetails({ id, focus })
                            }}
                        />
                    ))}
                </div>
            ) : (
                <div className={styles.empty}>
                    <p>
                        {!search &&
                        !categoryId &&
                        filters.deadline === 'any' &&
                        filters.deposit === 'any' &&
                        !page
                            ? T.emptyAll
                            : T.emptyFiltered}
                    </p>
                </div>
            )}
            <Pager page={page} total={feed.data?.totalPages ?? 0} change={setPage} />
            {joinGoal && (
                <JoinPactDialog
                    goal={{
                        id: joinGoal.id,
                        title: joinGoal.title,
                        categoryName: joinGoal.category,
                        pactType: pactKind(joinGoal.participantLimit),
                        deadline: joinGoal.deadline,
                        depositAmount: joinGoal.depositAmount,
                        author: { username: joinGoal.authorUsername, avatarUrl: joinGoal.authorAvatarUrl },
                    }}
                    onClose={() => setJoinGoal(undefined)}
                />
            )}
            {details && (
                <GoalDetailsDialog
                    goalId={details.id}
                    focusAction={details.focus}
                    onClose={() => setDetails(undefined)}
                />
            )}
        </MainLayout>
    )
}
