import styles from './ProgressBar.module.css'

interface ProgressBarProps {
    percent: number
    label: string
    tone?: 'primary' | 'accent'
}

export default function ProgressBar({ percent, label, tone = 'primary' }: ProgressBarProps) {
    const value = Math.max(0, Math.min(100, Math.round(percent)))

    return (
        <div
        className={styles.track}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        >
        <div className={`${styles.fill} ${tone === 'accent' ? styles.accent : ''}`} style={{ width: `${value}%` }} />
        </div>
    )
}