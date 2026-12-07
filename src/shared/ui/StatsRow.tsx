import styles from './StatsRow.module.css'

export interface StatItem {
    label: string
    value: number | string
}

interface StatsRowProps {
    items: StatItem[]
    ariaLabel?: string
}

// Ряд белых карточек: число и подпись под ним
export default function StatsRow({ items, ariaLabel }: StatsRowProps) {
    return (
        <section className={styles.stats} aria-label={ariaLabel}>
        {items.map(({ label, value }) => (
            <div key={label} className={styles.card}>
            <span className={styles.value}>{value}</span>
            <span className={styles.label}>{label}</span>
            </div>
        ))}
        </section>
    )
}