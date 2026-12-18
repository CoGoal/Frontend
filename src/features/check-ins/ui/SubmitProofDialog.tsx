import { useId, useState, type SubmitEvent } from 'react'
import { reportTarget, type PactDetails } from '../../../entities/pact'
import { parseServerError } from '../../../shared/api/errors'
import { LIMITS } from '../../../shared/config/limits'
import { PROOF_TEXTS as T } from '../../../shared/config/texts'
import { formatDay } from '../../../shared/lib/format'
import auth from '../../../shared/ui/auth.module.css'
import Modal from '../../../shared/ui/Modal'
import ResultView from '../../../shared/ui/ResultView'
import { useCreateCheckIn } from '../api/useCheckIns'
import type { CreateCheckInBody, ProofInput, ProofKind } from '../model/types'
import { useProofUpload } from '../model/useProofUpload'
import FileDropzone from './FileDropzone'
import styles from './SubmitProofDialog.module.css'

const KINDS: { key: ProofKind; label: string }[] = [
    { key: 'FILE', label: T.kindFile },
    { key: 'LINK', label: T.kindLink },
    { key: 'TEXT', label: T.kindText },
]

interface SubmitProofDialogProps {
    details: PactDetails
    onClose: () => void
}

export default function SubmitProofDialog({ details, onClose }: SubmitProofDialogProps) {
    // Запоминаем, за какой этап отчитываемся, в момент открытия окна: после отправки данные пакта обновятся
    const [target] = useState(() => reportTarget(details))

    const uid = useId()
    const create = useCreateCheckIn(details.id)
    const upload = useProofUpload()
    const [kind, setKind] = useState<ProofKind>('TEXT')
    const [link, setLink] = useState('')
    const [linkTouched, setLinkTouched] = useState(false)
    const [text, setText] = useState('')
    const [comment, setComment] = useState('')
    const [error, setError] = useState<string | undefined>()
    const [sent, setSent] = useState(false)

    if (!target) return null

    const { milestone, rejected } = target
    const stageName = milestone?.title ?? T.wholeGoal
    const stageDeadline = milestone?.deadline ?? details.goal.deadline
    const rejection = rejected?.reviews?.find((item) => item.status === 'REJECTED')
    const attemptsLeft = rejected ? Math.max(0, LIMITS.checkInAttempts - rejected.attemptNumber) : null

    const uploadState = upload.state
    const linkValue = link.trim()
    const textValue = text.trim()
    const linkValid = /^https?:\/\/\S+$/i.test(linkValue) && linkValue.length <= LIMITS.proofLinkMax

    // Можно ли отправлять: доказательство выбранного вида готово
    const proofReady =
        kind === 'FILE'
            ? uploadState.status === 'uploaded'
            : kind === 'LINK'
              ? linkValid
              : textValue.length > 0 && textValue.length <= LIMITS.proofTextMax
    const canSubmit = proofReady && !create.isPending

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        if (!canSubmit) return

        let proof: ProofInput
        if (kind === 'FILE' && uploadState.status === 'uploaded') {
            proof = { type: 'FILE', fileUrl: uploadState.url }
        } else if (kind === 'LINK') {
            proof = { type: 'LINK', externalUrl: linkValue }
        } else {
            proof = { type: 'TEXT', description: textValue }
        }

        const body: CreateCheckInBody = { milestoneId: milestone?.id ?? null, proofs: [proof] }
        const note = comment.trim()
        if (note) body.comment = note

        setError(undefined)
        create.mutate(body, {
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
                    rows={[
                        { label: T.rowMilestone, value: stageName },
                        { label: T.rowStatus, value: T.statusOnReview, tone: 'warning' },
                    ]}
                    buttonText={T.backToPact}
                    onButton={onClose}
                />
            </Modal>
        )
    }

    return (
        <Modal title={rejected ? T.resubmitTitle : T.submitTitle} onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                {rejected ? (
                    <div className={styles.rejected} role="alert">
                        <span className={styles.rejectedTitle}>{T.previousRejected}</span>
                        {rejection && (
                            <>
                                <span className={styles.rejectedLabel}>
                                    {T.rejectedBy(rejection.reviewer.username)}
                                </span>
                                {rejection.comment && (
                                    <span className={styles.rejectedReason}>{rejection.comment}</span>
                                )}
                            </>
                        )}
                        {attemptsLeft !== null && (
                            <span className={styles.rejectedLabel}>{T.attemptsLeft(attemptsLeft)}</span>
                        )}
                    </div>
                ) : (
                    <section className={styles.info}>
                        <h3 className={styles.goalTitle}>{details.goal.title}</h3>
                        <div className={styles.infoRow}>
                            <div className={styles.infoCol}>
                                <span className={styles.infoLabel}>{T.currentMilestone}</span>
                                <span className={styles.infoValue}>{stageName}</span>
                            </div>
                            <div className={`${styles.infoCol} ${styles.infoEnd}`}>
                                <span className={styles.infoLabel}>{T.milestoneDeadline}</span>
                                <span className={styles.infoValue}>{formatDay(stageDeadline)}</span>
                            </div>
                        </div>
                    </section>
                )}

                <div className={styles.proof}>
                    <span className={auth.label} id={`${uid}-kind`}>
                        {T.proofLabel}
                    </span>
                    <div className={styles.kinds} role="radiogroup" aria-labelledby={`${uid}-kind`}>
                        {KINDS.filter(
                            ({ key }) =>
                                key !== 'FILE' || import.meta.env.VITE_FILE_UPLOAD_ENABLED === 'true',
                        ).map(({ key, label }) => (
                            <button
                                key={key}
                                type="button"
                                role="radio"
                                aria-checked={kind === key}
                                className={`${styles.kind} ${kind === key ? styles.kindActive : ''}`}
                                onClick={() => setKind(key)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {kind === 'FILE' && (
                        <FileDropzone
                            state={uploadState}
                            onSelect={(file) => void upload.start(file)}
                            onCancel={upload.cancel}
                            onRetry={upload.retry}
                            title={rejected ? T.dropTitleNew : T.dropTitle}
                            hint={rejected ? T.dropHintNew : T.dropHint}
                        />
                    )}

                    {kind === 'LINK' && (
                        <div className={auth.field}>
                            <label className={auth.label} htmlFor={`${uid}-link`}>
                                {T.linkLabel}
                            </label>
                            <input
                                id={`${uid}-link`}
                                type="url"
                                className={`${auth.input} ${linkTouched && linkValue && !linkValid ? auth.inputError : ''}`}
                                placeholder={T.linkPlaceholder}
                                maxLength={LIMITS.proofLinkMax}
                                value={link}
                                onChange={(e) => setLink(e.target.value)}
                                onBlur={() => setLinkTouched(true)}
                            />
                            {linkTouched && linkValue && !linkValid ? (
                                <span className={auth.errorText}>{T.linkInvalid}</span>
                            ) : (
                                <span className={styles.hint}>{T.linkHint}</span>
                            )}
                        </div>
                    )}

                    {kind === 'TEXT' && (
                        <div className={auth.field}>
                            <label className={auth.label} htmlFor={`${uid}-text`}>
                                {T.textLabel}
                            </label>
                            <textarea
                                id={`${uid}-text`}
                                className={`${auth.input} ${styles.textarea}`}
                                placeholder={T.textPlaceholder}
                                maxLength={LIMITS.proofTextMax}
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                            />
                        </div>
                    )}
                </div>

                <div className={auth.field}>
                    <label className={auth.label} htmlFor={`${uid}-comment`}>
                        {T.commentLabel}
                    </label>
                    <textarea
                        id={`${uid}-comment`}
                        className={`${auth.input} ${styles.textarea}`}
                        placeholder={T.commentPlaceholder}
                        maxLength={LIMITS.proofCommentMax}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                </div>

                {error && (
                    <div className={auth.formError} role="alert">
                        {error}
                    </div>
                )}

                <div className={styles.actions}>
                    <button type="button" className={styles.cancel} onClick={onClose}>
                        {T.cancel}
                    </button>
                    <button type="submit" className={styles.submit} disabled={!canSubmit}>
                        {create.isPending ? T.submitting : rejected ? T.resubmit : T.submit}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
