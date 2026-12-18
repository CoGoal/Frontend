import { useState } from 'react'
import { Info } from 'lucide-react'
import type { PactDetails } from '../../../entities/pact'
import { parseServerError } from '../../../shared/api/errors'
import { TERMINATION_TEXTS as T } from '../../../shared/config/texts'
import { toCoins } from '../../../shared/lib/format'
import auth from '../../../shared/ui/auth.module.css'
import Modal from '../../../shared/ui/Modal'
import ResultView from '../../../shared/ui/ResultView'
import { useRequestTermination } from '../api/useTermination'
import styles from './TerminationDialogs.module.css'

interface TerminateRequestDialogProps {
    details: PactDetails
    onClose: () => void
}

export default function TerminateRequestDialog({ details, onClose }: TerminateRequestDialogProps) {
    const request = useRequestTermination(details.id)
    const [sent, setSent] = useState(false)
    const [error, setError] = useState<string | undefined>()

    const others = details.participants.filter((item) => item.participantId !== details.myParticipantId)
    const deposit = toCoins(details.financialTerms.depositAmount)

    function send() {
        setError(undefined)
        request.mutate(undefined, {
        onSuccess: () => setSent(true),
        onError: (err) => setError(parseServerError(err, { fallback: T.failed }).form),
        })
    }

    if (sent) {
        return (
        <Modal title={T.sentTitle} onClose={onClose} size="narrow" hideHeader>
            <ResultView
            kind="pending"
            title={T.sentTitle}
            text={T.sentText}
            rows={[{ label: T.statusLabel, value: T.statusWaiting, tone: 'warning' }]}
            buttonText={T.backToPact}
            onButton={onClose}
            />
        </Modal>
        )
    }

    return (
        <Modal title={T.requestTitle} onClose={onClose}>
        <div className={styles.view}>
            <p className={styles.question}>{T.requestQuestion}</p>

            <section className={styles.info}>
            <h3 className={styles.goalTitle}>{details.goal.title}</h3>
            <div className={styles.row}>
                <span className={styles.label}>{others.length > 1 ? T.partners : T.partner}</span>
                <span className={styles.value}>{others.map((item) => `@${item.user.username}`).join(', ')}</span>
            </div>
            <div className={styles.row}>
                <span className={styles.label}>{T.yourDeposit}</span>
                <span className={styles.value}>{deposit}</span>
            </div>
            </section>

            <p className={styles.warning}>
            <Info size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>{T.warning}</span>
            </p>

            {error && <div className={auth.formError} role="alert">{error}</div>}

            <div className={styles.actions}>
            <button type="button" className={styles.outlineButton} onClick={onClose}>{T.cancel}</button>
            <button type="button" className={styles.dangerButton} disabled={request.isPending} onClick={send}>
                {request.isPending ? T.sending : T.sendRequest}
            </button>
            </div>
        </div>
        </Modal>
    )
}