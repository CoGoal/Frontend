import type { ReactNode } from 'react'
import { Clock } from 'lucide-react'
import { INVITATION_TEXTS as T } from '../../../shared/config/texts'
import { formatTimeLeft } from '../../../shared/lib/format'
import { useNow } from '../../../shared/lib/useNow'
import styles from './InvitationCards.module.css'

interface InvitationFrameProps {
    label: string        // вид карточки, слева вверху
    status?: ReactNode   // статус, справа вверху
    title: string        // название цели
    note?: string        // примечание под линией
    actions?: ReactNode  // кнопки внизу справа
    children?: ReactNode // серая строка пояснения
}

// Рамка, по которой построены все карточки приглашений. Благодаря ей они выглядят одинаково
export function InvitationFrame({ label, status, title, note, actions, children }: InvitationFrameProps) {
    return (
        <article className={styles.card}>
        <div className={styles.head}>
            <span className={styles.label}>{label}</span>
            {status && <div className={styles.status}>{status}</div>}
        </div>

        <h3 className={styles.title}>{title}</h3>
        {children}

        {note && (
            <>
            <hr className={styles.divider} />
            <p className={styles.note}>{note}</p>
            </>
        )}
        {actions && <div className={styles.actions}>{actions}</div>}
        </article>
    )
}

interface InviteChipProps {
    tone: 'warning' | 'danger'
    children: ReactNode
}

// Цветная плашка статуса
export function InviteChip({ tone, children }: InviteChipProps) {
    return (
        <span className={`${styles.chip} ${tone === 'danger' ? styles.chipDanger : styles.chipWarning}`}>
        {children}
        </span>
    )
}

// Часы с оставшимся временем на ответ. Обновляются раз в минуту
export function InviteTimer({ expiresAt }: { expiresAt: string }) {
    const now = useNow()
    const left = formatTimeLeft(expiresAt, now)
    if (!left) return null

    return (
        <span className={styles.timer} title={T.timeLeft}>
        <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
        <span className={styles.srOnly}>{T.timeLeft}: </span>
        {left}
        </span>
    )
}