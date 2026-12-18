import { useState, type SubmitEvent } from 'react'
import { parseServerError, type FormErrors } from '../../../shared/api/errors'
import { LIMITS } from '../../../shared/config/limits'
import { SUPPORT_TEXTS as T } from '../../../shared/config/texts'
import auth from '../../../shared/ui/auth.module.css'
import { useCreateTicket, useMyTickets } from '../api/useTickets'
import type { SupportTicket, TicketStatus } from '../model/types'
import styles from './SupportSection.module.css'

const STATUS_LABEL: Record<TicketStatus, string> = {
    OPEN: T.statusOpen,
    IN_PROGRESS: T.statusInProgress,
    RESOLVED: T.statusResolved,
    REJECTED: T.statusRejected,
}

const STATUS_CLASS: Record<TicketStatus, string> = {
    OPEN: styles.statusOpen,
    IN_PROGRESS: styles.statusInProgress,
    RESOLVED: styles.statusResolved,
    REJECTED: styles.statusRejected,
}

// Как поля из ответа сервера соответствуют полям нашей формы
const ERROR_OPTIONS = {
    fieldMap: { subject: 'subject', description: 'description' },
    fallback: T.failed,
}

// Дата в виде 22.12.2026. Если даты нет или она неправильная, возвращаем пустой текст
function formatDate(iso: string): string {
    const date = new Date(iso)
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('ru-RU')
}

function TicketForm() {
    const create = useCreateTicket()
    const [values, setValues] = useState({ subject: '', description: '' })
    const [errors, setErrors] = useState<FormErrors>({})
    const [sent, setSent] = useState(false)

    function change(field: 'subject' | 'description', value: string) {
        setValues((prev) => ({ ...prev, [field]: value }))
        setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }))
        setSent(false)
    }

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        setSent(false)

        const subject = values.subject.trim()
        const description = values.description.trim()

        const found: FormErrors = {}
        if (!subject) found.subject = T.subjectRequired
        else if (subject.length > LIMITS.ticketSubjectMax) found.subject = T.subjectTooLong
        if (!description) found.description = T.descriptionRequired
        else if (description.length > LIMITS.ticketDescriptionMax) found.description = T.descriptionTooLong
        setErrors(found)
        if (Object.keys(found).length > 0) return

        create.mutate(
        { subject, description },
        {
            onSuccess: () => {
            setValues({ subject: '', description: '' })
            setSent(true)
            },
            onError: (err) => setErrors(parseServerError(err, ERROR_OPTIONS)),
        },
        )
    }

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={auth.field}>
            <label className={auth.label} htmlFor="support-subject">{T.subjectLabel}</label>
            <input
            id="support-subject"
            name="subject"
            type="text"
            className={`${auth.input} ${errors.subject ? auth.inputError : ''}`}
            placeholder={T.subjectPlaceholder}
            maxLength={LIMITS.ticketSubjectMax}
            value={values.subject}
            onChange={(e) => change('subject', e.target.value)}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? 'support-subject-error' : undefined}
            />
            {errors.subject && (
            <span className={auth.errorText} id="support-subject-error">{errors.subject}</span>
            )}
        </div>

        <div className={auth.field}>
            <label className={auth.label} htmlFor="support-description">{T.descriptionLabel}</label>
            <textarea
            id="support-description"
            name="description"
            className={`${auth.input} ${styles.textarea} ${errors.description ? auth.inputError : ''}`}
            placeholder={T.descriptionPlaceholder}
            maxLength={LIMITS.ticketDescriptionMax}
            value={values.description}
            onChange={(e) => change('description', e.target.value)}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'support-description-error' : undefined}
            />
            {errors.description && (
            <span className={auth.errorText} id="support-description-error">{errors.description}</span>
            )}
        </div>

        {errors.form && <div className={auth.formError} role="alert">{errors.form}</div>}
        {sent && <p className={styles.success} role="status">{T.sent}</p>}

        <button type="submit" className={styles.submit} disabled={create.isPending}>
            {create.isPending ? T.submitting : T.submit}
        </button>
        </form>
    )
}

function TicketItem({ ticket }: { ticket: SupportTicket }) {
    const date = formatDate(ticket.createdAt)

    return (
        <li className={styles.ticket}>
        <div className={styles.ticketHead}>
            <h4 className={styles.ticketSubject}>{ticket.subject}</h4>
            <span className={`${styles.status} ${STATUS_CLASS[ticket.status] ?? ''}`}>
            {STATUS_LABEL[ticket.status] ?? ticket.status}
            </span>
        </div>
        {date && <span className={styles.date}>{date}</span>}
        <p className={styles.ticketText}>{ticket.description}</p>
        {ticket.adminComment && (
            <p className={styles.reply}>
            <span className={styles.replyLabel}>{T.adminComment}</span>
            {ticket.adminComment}
            </p>
        )}
        </li>
    )
}

function TicketList() {
    const tickets = useMyTickets()

    if (tickets.data) {
        if (tickets.data.length === 0) return <p className={styles.state}>{T.listEmpty}</p>

        // Новые обращения сверху
        const sorted = [...tickets.data].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        return (
        <ul className={styles.list}>
            {sorted.map((ticket) => <TicketItem key={ticket.id} ticket={ticket} />)}
        </ul>
        )
    }

    if (tickets.isError) {
        return (
        <div className={styles.state}>
            <p role="alert">{T.listFailed}</p>
            <button type="button" className={styles.retry} onClick={() => tickets.refetch()}>
            {T.retry}
            </button>
        </div>
        )
    }

    return <p className={styles.state} role="status">{T.listLoading}</p>
}

export default function SupportSection() {
    return (
        <section className={styles.card}>
        <h2 className={styles.title}>{T.title}</h2>
        <p className={styles.description}>{T.description}</p>

        <TicketForm />

        <h3 className={styles.listTitle}>{T.listTitle}</h3>
        <TicketList />
        </section>
    )
}