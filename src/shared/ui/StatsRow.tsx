import type { LucideIcon } from 'lucide-react'
import styles from './StatsRow.module.css'

export interface StatItem {
    label: string
    value: number | string
    icon?: LucideIcon
    tone?: 'primary' | 'warning' | 'success' | 'danger'
}

interface StatsRowProps {
    items: StatItem[]
    ariaLabel?: string
}

// Ряд белых карточек: число, подпись под ним и (по желанию) значок в углу
export default function StatsRow({ items, ariaLabel }: StatsRowProps) {
    return (
        <section className={styles.stats} aria-label={ariaLabel}>
        {items.map(({ label, value, icon: Icon, tone = 'primary' }) => (
            <div key={label} className={styles.card}>
            <div className={styles.top}>
                <span className={styles.value}>{value}</span>
                {Icon && (
                <Icon className={`${styles.icon} ${styles[tone]}`} size={20} strokeWidth={1.75} aria-hidden="true" />
                )}
            </div>
            <span className={styles.label}>{label}</span>
            </div>
        ))}
        </section>
    )
}