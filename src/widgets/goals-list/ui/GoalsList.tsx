import { useId, useState } from 'react'
import {
    GoalCard,
    GoalRowCard,
    matchesFilter,
    type GoalFilter,
    type GoalSummary,
} from '../../../entities/goal'
import { GoalDetailsDialog } from '../../../features/goal-details'
import { GOALS_TEXTS as T } from '../../../shared/config/texts'
import styles from './GoalsList.module.css'

// Одна вкладка: по какому правилу отбираем, как называется и что писать, если пусто
export interface GoalsTab {
    key: GoalFilter
    label: string
    empty: string
}

interface GoalsListProps {
    title: string
    tabs: GoalsTab[]
    goals: GoalSummary[]
    inviteUsername?: string
    // tiles: плитки по три в ряд (профиль), rows: широкие карточки друг под другом («Мои цели»)
    variant?: 'tiles' | 'rows'
}

export default function GoalsList({ title, tabs, goals, inviteUsername, variant = 'tiles' }: GoalsListProps) {
    const [activeKey, setActiveKey] = useState<GoalFilter>(tabs[0]?.key ?? 'all')
    const [details, setDetails] = useState<{ id: number; focus?: boolean }>()
    const panelId = useId()
    const current = tabs.find((tab) => tab.key === activeKey) ?? tabs[0]
    const visible = goals.filter((goal) => matchesFilter(goal, activeKey))

    return (
        <section className={styles.section}>
            <h2 className={styles.title}>{title}</h2>

            <div className={styles.tabs} role="tablist" aria-label={T.tabsLabel}>
                {tabs.map(({ key, label }) => (
                    <button
                        key={key}
                        type="button"
                        role="tab"
                        id={`${panelId}-tab-${key}`}
                        aria-selected={activeKey === key}
                        aria-controls={panelId}
                        className={`${styles.tab} ${activeKey === key ? styles.tabActive : ''}`}
                        onClick={() => setActiveKey(key)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            <div id={panelId} role="tabpanel" aria-labelledby={`${panelId}-tab-${activeKey}`}>
                {visible.length > 0 ? (
                    <div className={variant === 'rows' ? styles.rows : styles.list}>
                        {visible.map((goal) =>
                            variant === 'rows' ? (
                                <GoalRowCard
                                    key={goal.id}
                                    goal={goal}
                                    onDetails={(id) => setDetails({ id })}
                                />
                            ) : (
                                <GoalCard
                                    key={goal.id}
                                    goal={goal}
                                    onDetails={(id, focus) => setDetails({ id, focus })}
                                />
                            ),
                        )}
                    </div>
                ) : (
                    <div className={styles.empty}>
                        <p>{current?.empty}</p>
                    </div>
                )}
            </div>

            {details && (
                <GoalDetailsDialog
                    goalId={details.id}
                    inviteUsername={inviteUsername}
                    focusAction={details.focus || !!inviteUsername}
                    onClose={() => setDetails(undefined)}
                />
            )}
        </section>
    )
}
