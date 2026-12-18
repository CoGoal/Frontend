import { PACTS_TEXTS as T } from '../../../shared/config/texts'
import { dayAndMonth } from '../../../shared/lib/format'
import type { DeadlineItem } from '../model/summary'
import styles from './PactsAside.module.css'

interface PactsAsideProps {
    deadlines: DeadlineItem[]
    depositsTotal: number
}

export default function PactsAside({ deadlines, depositsTotal }: PactsAsideProps) {
    return (
        <aside className={styles.column}>
        <section className={styles.card}>
            <h2 className={styles.title}>{T.deadlinesTitle}</h2>

            {deadlines.length > 0 ? (
            <ul className={styles.list}>
                {deadlines.map((item) => {
                const date = dayAndMonth(item.date)
                return (
                    <li key={item.pactId} className={styles.deadline}>
                    <span className={styles.date}>
                        {date && (
                        <>
                            <span className={styles.day}>{date.day}</span>
                            <span className={styles.month}>{date.month}</span>
                        </>
                        )}
                    </span>
                    <span className={styles.deadlineText}>
                        <span className={styles.deadlineTitle}>{item.title}</span>
                        <span className={styles.deadlineSub}>{item.category}</span>
                    </span>
                    </li>
                )
                })}
            </ul>
            ) : (
            <p className={styles.empty}>{T.deadlinesEmpty}</p>
            )}
        </section>

        <section className={styles.card}>
            <h2 className={styles.title}>{T.depositsTitle}</h2>
            <span className={styles.total}>{depositsTotal.toLocaleString('ru-RU')}</span>
            <span className={styles.caption}>{T.depositsCaption}</span>
        </section>
        </aside>
    )
}