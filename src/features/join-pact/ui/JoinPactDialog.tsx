import { rubles } from '../../../shared/lib/money'
import { useId, useState, type SubmitEvent } from 'react'
import { reliabilityPercent } from '../../../entities/user'
import { usePublicProfile } from '../../pacts'
import { parseServerError } from '../../../shared/api/errors'
import { LIMITS } from '../../../shared/config/limits'
import { JOIN_TEXTS as T } from '../../../shared/config/texts'
import { formatDay } from '../../../shared/lib/format'
import auth from '../../../shared/ui/auth.module.css'
import Avatar from '../../../shared/ui/Avatar'
import Modal from '../../../shared/ui/Modal'
import ResultView from '../../../shared/ui/ResultView'
import { useJoinRequest } from '../api/useJoinRequest'
import styles from './JoinPactDialog.module.css'

// Данные цели, нужные окну. Их собирает тот, кто открывает окно
export interface JoinGoalInfo {
    id: number
    title: string
    categoryName: string
    pactType: string
    deadline: string
    depositAmount: string
    author: { username: string; avatarUrl: string | null }
    frequency?: string
    proofKind?: string
}

interface JoinPactDialogProps {
    goal: JoinGoalInfo
    onClose: () => void
}

export default function JoinPactDialog({ goal, onClose }: JoinPactDialogProps) {
    const uid = useId()
    const join = useJoinRequest(goal.id)
    const profile = usePublicProfile(goal.author.username)
    const [message, setMessage] = useState('')
    const [agreed, setAgreed] = useState(false)
    const [error, setError] = useState<string | undefined>()
    const [sent, setSent] = useState(false)

    const reliability = profile.data ? reliabilityPercent(profile.data.stats) : null
    const rows: { label: string; value: string }[] = [
        { label: T.category, value: goal.categoryName },
        { label: T.pactType, value: goal.pactType },
    ]
    if (goal.frequency) rows.push({ label: T.frequency, value: goal.frequency })
    rows.push({ label: T.deadline, value: formatDay(goal.deadline) })
    if (goal.proofKind) rows.push({ label: T.proof, value: goal.proofKind })

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        if (!agreed || join.isPending) return

        const text = message.trim()
        setError(undefined)
        join.mutate(text ? { message: text } : {}, {
            onSuccess: () => setSent(true),
            onError: (err) => setError(parseServerError(err, { fallback: T.failed }).form),
        })
    }

    if (sent) {
        return (
            <Modal title={T.sentTitle} onClose={onClose} size="narrow" hideHeader>
                <ResultView
                    kind="success"
                    title={T.sentTitle}
                    text={T.sentText}
                    buttonText={T.keepBrowsing}
                    onButton={onClose}
                />
            </Modal>
        )
    }

    return (
        <Modal title={T.title} onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <p className={styles.subtitle}>{T.subtitle}</p>

                <section className={styles.info}>
                    <div className={styles.author}>
                        <Avatar url={goal.author.avatarUrl} size={40} />
                        <div className={styles.authorText}>
                            <span className={styles.username}>@{goal.author.username}</span>
                            {reliability !== null && (
                                <span className={styles.reliability}>{T.reliability(reliability)}</span>
                            )}
                        </div>
                    </div>

                    <h3 className={styles.goalTitle}>{goal.title}</h3>

                    <dl className={styles.rows}>
                        {rows.map(({ label, value }) => (
                            <div key={label} className={styles.row}>
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section className={styles.deposit}>
                    <div className={styles.depositHead}>
                        <h4 className={styles.depositTitle}>{T.depositTitle}</h4>
                        <span className={styles.depositAmount}>{rubles(goal.depositAmount)}</span>
                    </div>
                    <p className={styles.depositText}>{T.depositText}</p>
                    <details className="cg-stack">
                        <summary>{T.refundTerms}</summary>
                        <p>
                            Если вы выполнили цель или все участники согласились расторгнуть пакт, залог
                            ожидает возврата. При пропуске срока или трёх отклонённых попытках он предназначен
                            для перечисления в фонд.
                        </p>
                    </details>
                </section>

                <div className={auth.field}>
                    <label className={auth.label} htmlFor={`${uid}-message`}>
                        {T.messageLabel}
                    </label>
                    <textarea
                        id={`${uid}-message`}
                        className={`${auth.input} ${styles.textarea}`}
                        placeholder={T.messagePlaceholder}
                        maxLength={LIMITS.joinMessageMax}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                </div>

                <label className={styles.agree}>
                    <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                    <span>{T.agree}</span>
                </label>

                {error && (
                    <div className={auth.formError} role="alert">
                        {error}
                    </div>
                )}

                <div className={styles.actions}>
                    <button type="button" className={styles.cancel} onClick={onClose}>
                        {T.cancel}
                    </button>
                    <button type="submit" className={styles.submit} disabled={!agreed || join.isPending}>
                        {join.isPending ? T.sending : T.send}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
