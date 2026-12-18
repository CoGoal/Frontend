import { useId, useState, type SubmitEvent } from 'react'
import { Clock } from 'lucide-react'
import type { CheckInStatus } from '../../../entities/pact'
import { parseServerError } from '../../../shared/api/errors'
import { LIMITS } from '../../../shared/config/limits'
import { REVIEW_TEXTS as T } from '../../../shared/config/texts'
import { formatDateTime, formatDay, formatTimeLeft } from '../../../shared/lib/format'
import { useNow } from '../../../shared/lib/useNow'
import auth from '../../../shared/ui/auth.module.css'
import Avatar from '../../../shared/ui/Avatar'
import Modal from '../../../shared/ui/Modal'
import ResultView from '../../../shared/ui/ResultView'
import { useCheckIn, useReviewCheckIn } from '../api/useCheckIns'
import ProofViewer from './ProofViewer'
import styles from './ReviewProofDialog.module.css'

type Step = 'review' | 'reject' | 'approved' | 'rejected'

const STATUS_LABEL: Record<CheckInStatus, string> = {
    PENDING: T.statusPending,
    APPROVED: T.statusApproved,
    AUTO_APPROVED: T.statusApproved,
    REJECTED: T.statusRejected,
}

// Оранжевый блок с часами до автоматического принятия
function AutoApproveBanner({ at }: { at: string }) {
    const now = useNow()
    const left = formatTimeLeft(at, now)
    if (!left) return null

    return (
        <div className={styles.banner}>
        <Clock className={styles.bannerIcon} size={20} strokeWidth={1.75} aria-hidden="true" />
        <div className={styles.bannerBody}>
            <span className={styles.bannerTitle}>{T.autoApproveTitle}</span>
            <span className={styles.bannerTime}>{left}</span>
            <span className={styles.bannerText}>{T.autoApproveText}</span>
        </div>
        </div>
    )
}

interface ReviewProofDialogProps {
    checkInId: number
    goalTitle: string
    onClose: () => void
}

export default function ReviewProofDialog({ checkInId, goalTitle, onClose }: ReviewProofDialogProps) {
    const reasonId = useId()
    const checkIn = useCheckIn(checkInId)
    const review = useReviewCheckIn(checkInId)
    const [step, setStep] = useState<Step>('review')
    const [reason, setReason] = useState('')
    const [reasonError, setReasonError] = useState<string | undefined>()
    const [error, setError] = useState<string | undefined>()

    if (step === 'approved' || step === 'rejected') {
        const approved = step === 'approved'
        return (
        <Modal title={approved ? T.approvedTitle : T.rejectedTitle} onClose={onClose} size="narrow" hideHeader>
            <ResultView
            kind={approved ? 'success' : 'error'}
            title={approved ? T.approvedTitle : T.rejectedTitle}
            text={approved ? T.approvedText : T.rejectedText}
            buttonText={T.backToPact}
            onButton={onClose}
            />
        </Modal>
        )
    }

    const data = checkIn.data
    if (!data) {
        return (
        <Modal title={T.title} onClose={onClose}>
            {checkIn.isError ? (
            <div className={styles.state}>
                <p role="alert">{T.loadFailed}</p>
                <button type="button" className={styles.outlineButton} onClick={() => checkIn.refetch()}>
                {T.retry}
                </button>
            </div>
            ) : (
            <p className={styles.state} role="status">{T.loading}</p>
            )}
        </Modal>
        )
    }

    const stageName = data.milestone?.title ?? T.wholeGoal
    const stageDeadline = formatDay(data.milestone?.deadline)
    const canDecide = data.status === 'PENDING' && data.canReview !== false

    function approve() {
        setError(undefined)
        review.mutate(
        { status: 'APPROVED' },
        {
            onSuccess: () => setStep('approved'),
            onError: (err) => setError(parseServerError(err, { fallback: T.failed }).form),
        },
        )
    }

    function handleReject(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        const comment = reason.trim()
        if (!comment) {
        setReasonError(T.reasonRequired)
        return
        }

        setError(undefined)
        review.mutate(
        { status: 'REJECTED', comment },
        {
            onSuccess: () => setStep('rejected'),
            onError: (err) => setError(parseServerError(err, { fallback: T.failed }).form),
        },
        )
    }

    // Окно «Отклонить отчет»: просим указать причину
    if (step === 'reject') {
        return (
        <Modal title={T.rejectTitle} onClose={onClose}>
            <form className={styles.view} onSubmit={handleReject} noValidate>
            <p className={styles.subtitle}>{T.rejectSubtitle}</p>

            <section className={styles.info}>
                <h3 className={styles.goalTitle}>{goalTitle}</h3>
                <div className={styles.infoRow}>
                <div className={styles.infoCol}>
                    <span className={styles.infoLabel}>{T.participant}</span>
                    <span className={styles.infoValue}>@{data.author.username}</span>
                </div>
                <div className={`${styles.infoCol} ${styles.infoEnd}`}>
                    <span className={styles.infoLabel}>{T.milestone}</span>
                    <span className={styles.infoValue}>{stageName}</span>
                </div>
                </div>
            </section>

            <div className={auth.field}>
                <label className={auth.label} htmlFor={reasonId}>{T.reasonLabel}</label>
                <textarea
                id={reasonId}
                className={`${auth.input} ${styles.textarea} ${reasonError ? auth.inputError : ''}`}
                placeholder={T.reasonPlaceholder}
                maxLength={LIMITS.rejectReasonMax}
                value={reason}
                onChange={(e) => {
                    setReason(e.target.value)
                    setReasonError(undefined)
                }}
                aria-invalid={Boolean(reasonError)}
                />
                {reasonError && <span className={auth.errorText}>{reasonError}</span>}
            </div>

            {error && <div className={auth.formError} role="alert">{error}</div>}

            <div className={styles.actions}>
                <button type="button" className={styles.outlineButton} onClick={() => setStep('review')}>
                {T.cancel}
                </button>
                <button type="submit" className={styles.rejectButton} disabled={!reason.trim() || review.isPending}>
                {review.isPending ? T.rejecting : T.submitReject}
                </button>
            </div>
            </form>
        </Modal>
        )
    }

    // Окно «Проверка отчета»
    return (
        <Modal title={T.title} onClose={onClose}>
        <div className={styles.view}>
            <p className={styles.subtitle}>{T.subtitle}</p>

            <section className={styles.info}>
            <h3 className={styles.goalTitle}>{goalTitle}</h3>

            <div className={styles.authorRow}>
                <div className={styles.author}>
                <Avatar url={data.author.avatarUrl} size={40} />
                <div className={styles.authorText}>
                    <span className={styles.username}>@{data.author.username}</span>
                    <span className={styles.sentOn}>{T.sentOn(formatDateTime(data.submittedAt))}</span>
                </div>
                </div>
                <span className={styles.statusChip}>{STATUS_LABEL[data.status] ?? data.status}</span>
            </div>

            <div className={styles.infoRow}>
                <div className={styles.infoCol}>
                <span className={styles.infoLabel}>{T.milestone}</span>
                <span className={styles.infoValue}>{stageName}</span>
                </div>
                {stageDeadline && (
                <div className={`${styles.infoCol} ${styles.infoEnd}`}>
                    <span className={styles.infoLabel}>{T.deadline}</span>
                    <span className={styles.infoValue}>{stageDeadline}</span>
                </div>
                )}
            </div>
            </section>

            {canDecide && data.autoApproveAt && <AutoApproveBanner at={data.autoApproveAt} />}

            <section className={styles.block}>
            <h4 className={styles.sectionTitle}>{T.proofLabel}</h4>
            {data.proofs.map((proof) => <ProofViewer key={proof.id} proof={proof} />)}
            </section>

            {data.comment && (
            <section className={styles.block}>
                <h4 className={styles.sectionTitle}>{T.commentLabel}</h4>
                <p className={styles.comment}>{data.comment}</p>
            </section>
            )}

            {!canDecide && data.status !== 'PENDING' && <p className={styles.note}>{T.alreadyReviewed}</p>}
            {error && <div className={auth.formError} role="alert">{error}</div>}

            <div className={styles.actions}>
            {canDecide ? (
                <>
                <button type="button" className={styles.outlineButton} onClick={() => setStep('reject')}>
                    {T.reject}
                </button>
                <button type="button" className={styles.approveButton} disabled={review.isPending} onClick={approve}>
                    {review.isPending ? T.approving : T.approve}
                </button>
                </>
            ) : (
                <button type="button" className={styles.outlineButton} onClick={onClose}>{T.close}</button>
            )}
            </div>
        </div>
        </Modal>
    )
}