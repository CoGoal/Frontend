import { rubles } from '../../../shared/lib/money'
import { useState } from 'react'
import type { PactDetails, PactParticipant } from '../../../entities/pact'
import { parseServerError } from '../../../shared/api/errors'
import { TERMINATION_TEXTS as T } from '../../../shared/config/texts'
import { formatDay } from '../../../shared/lib/format'
import auth from '../../../shared/ui/auth.module.css'
import Avatar from '../../../shared/ui/Avatar'
import Modal from '../../../shared/ui/Modal'
import ResultView from '../../../shared/ui/ResultView'
import { useRequestTermination } from '../api/useTermination'
import styles from './TerminationDialogs.module.css'

type Outcome = 'terminated' | 'voted'

interface TerminationVoteDialogProps {
    details: PactDetails
    // Кто прислал запрос. Запоминается при открытии окна: после ответа данные пакта обновятся
    initiator: PactParticipant
    onClose: () => void
    onToPacts: () => void
}

export default function TerminationVoteDialog({
    details,
    initiator,
    onClose,
    onToPacts,
    }: TerminationVoteDialogProps) {
    const answer = useRequestTermination(details.id)
    const [outcome, setOutcome] = useState<Outcome | null>(null)
    const [error, setError] = useState<string | undefined>()

    const deposit = rubles(details.financialTerms.depositAmount)

    function reply() {
        setError(undefined)
        answer.mutate(undefined, {
        onSuccess: state => setOutcome(state.votedParticipantIds.length >= state.requiredVotes ? 'terminated' : 'voted'),
        onError: (err) => setError(parseServerError(err, { fallback: T.failed }).form),
        })
    }

    if (outcome === 'terminated') {
        return (
        <Modal title={T.terminatedTitle} onClose={onToPacts} size="narrow" hideHeader>
            <ResultView
            kind="success"
            title={T.terminatedTitle}
            text={T.terminatedText}
            rows={[
                {
                label: T.refund,
                value: String(deposit),
                tone: 'primary',
                stacked: true,
                extra: T.refundWaiting,
                extraTone: 'warning',
                },
            ]}
            buttonText={T.toPacts}
            onButton={onToPacts}
            />
        </Modal>
        )
    }

    if (outcome === 'voted') {
        return (
        <Modal title={T.votedTitle} onClose={onClose} size="narrow" hideHeader>
            <ResultView
            kind="pending"
            title={T.votedTitle}
            text={T.votedText}
            rows={[{ label: T.statusLabel, value: T.statusWaiting, tone: 'warning' }]}
            buttonText={T.backToPact}
            onButton={onClose}
            />
        </Modal>
        )
    }

    return (
        <Modal title={T.incomingTitle} onClose={onClose}>
        <div className={styles.view}>
            <div className={styles.person}>
            <Avatar url={initiator.user.avatarUrl} size={40} />
            <div className={styles.personText}>
                <span className={styles.username}>@{initiator.user.username}</span>
                <span className={styles.sub}>{T.proposes}</span>
            </div>
            </div>

            <section className={styles.info}>
            <h3 className={styles.goalTitle}>{details.goal.title}</h3>
            <span className={styles.sub}>{T.deadline}: {formatDay(details.goal.deadline)}</span>
            <div className={`${styles.row} ${styles.rowDivided}`}>
                <span className={styles.label}>{T.yourDeposit}</span>
                <span className={`${styles.value} ${styles.valuePrimary}`}>{deposit}</span>
            </div>
            </section>

            <p className={styles.note}>{T.incomingText}</p>

            {error && <div className={auth.formError} role="alert">{error}</div>}

            <div className={styles.actions}>
            <button
                type="button"
                className={styles.outlineButton}
                disabled={answer.isPending}
                onClick={onClose}
            >
                {T.cancel}
            </button>
            <button
                type="button"
                className={styles.dangerButton}
                disabled={answer.isPending}
                onClick={reply}
            >
                {T.confirm}
            </button>
            </div>
        </div>
        </Modal>
    )
}
