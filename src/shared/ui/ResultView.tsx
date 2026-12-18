import { CircleCheck, CircleX, Clock, Mail } from 'lucide-react'
import styles from './ResultView.module.css'

export interface ResultRow {
    label: string
    value: string
    tone?: 'warning' | 'success' | 'primary'
    // Значение под подписью, а не справа
    stacked?: boolean
    // Дополнительная строка под значением
    extra?: string
    extraTone?: 'warning' | 'muted'
}

interface ResultViewProps {
    kind: 'success' | 'error' | 'pending' | 'mail'
    title: string
    text: string
    rows?: ResultRow[]
    // Серая заметка под текстом
    note?: string
    buttonText: string
    onButton: () => void
    // Ссылка под кнопкой, например «Отправить письмо повторно»
    link?: { text: string; onClick: () => void; disabled?: boolean }
    // Мелкий текст под ссылкой
    footnote?: string
}

const ICONS = { success: CircleCheck, error: CircleX, pending: Clock }
const ICON_CLASS = {
    success: styles.iconSuccess,
    error: styles.iconError,
    pending: styles.iconPending,
}
const TONE_CLASS = {
    warning: styles.toneWarning,
    success: styles.toneSuccess,
    primary: styles.tonePrimary,
}
const EXTRA_CLASS = { warning: styles.toneWarning, muted: styles.extraMuted }

// Итоговое окно: значок, заголовок, пояснение и одна кнопка
export default function ResultView({
    kind,
    title,
    text,
    rows,
    note,
    buttonText,
    onButton,
    link,
    footnote,
    }: ResultViewProps) {
    return (
        <div className={styles.view} role="status">
        {kind === 'mail' ? (
            <span className={styles.mailCircle}>
            <Mail size={24} strokeWidth={1.5} aria-hidden="true" />
            </span>
        ) : (
            (() => {
            const Icon = ICONS[kind]
            return <Icon className={ICON_CLASS[kind]} size={48} strokeWidth={1.5} aria-hidden="true" />
            })()
        )}
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.text}>{text}</p>

        {note && <p className={styles.note}>{note}</p>}

        {rows && rows.length > 0 && (
            <dl className={styles.rows}>
            {rows.map(({ label, value, tone, stacked, extra, extraTone }) => (
                <div key={label} className={`${styles.row} ${stacked ? styles.rowStacked : ''}`}>
                <dt>{label}</dt>
                <dd className={tone ? TONE_CLASS[tone] : ''}>{value}</dd>
                {extra && <dd className={`${styles.extra} ${EXTRA_CLASS[extraTone ?? 'muted']}`}>{extra}</dd>}
                </div>
            ))}
            </dl>
        )}

        <button type="button" className={styles.button} onClick={onButton}>{buttonText}</button>

        {link && (
            <button type="button" className={styles.link} disabled={link.disabled} onClick={link.onClick}>
            {link.text}
            </button>
        )}
        {footnote && <p className={styles.footnote}>{footnote}</p>}
        </div>
    )
}