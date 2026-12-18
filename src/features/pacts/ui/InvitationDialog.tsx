import { ArrowRight } from 'lucide-react'
import type { PactInvitation } from '../../../entities/pact'
import { reliabilityPercent } from '../../../entities/user'
import { parseServerError } from '../../../shared/api/errors'
import { INVITATION_TEXTS as T } from '../../../shared/config/texts'
import Avatar from '../../../shared/ui/Avatar'
import Modal from '../../../shared/ui/Modal'
import { useAcceptInvitation, useDeclineInvitation } from '../api/usePacts'
import { usePublicProfile } from '../api/usePublicProfile'
import styles from './InvitationDialog.module.css'

interface InvitationDialogProps {
    invitation: PactInvitation
    onClose: () => void
}

// Окно «Запрос на участие»: кто просится, что о нём известно и что он написал
export default function InvitationDialog({ invitation, onClose }: InvitationDialogProps) {
    const accept = useAcceptInvitation()
    const decline = useDeclineInvitation()
    const sender = usePublicProfile(invitation.from.username)

    const busy = accept.isPending || decline.isPending
    const error = accept.isError ? accept.error : decline.isError ? decline.error : null
    const isRequest = invitation.kind === 'JOIN_REQUEST'

    const stats = sender.data?.stats
    const reliability = reliabilityPercent(stats)
    const name = sender.data?.name || invitation.from.name || invitation.from.username
    const avatarUrl = sender.data?.avatarUrl ?? invitation.from.avatarUrl

    // Пока числа грузятся, показываем «…», а если их нет, «—»
    const placeholder = sender.isPending ? '…' : '—'
    const goalsValue = stats ? stats.completedGoals : placeholder
    const pactsValue = stats?.completedPacts ?? placeholder

    return (
        <Modal title={isRequest ? T.titleRequest : T.titleInvite} onClose={onClose} size="narrow">
        <div className={styles.view}>
            <p className={styles.subtitle}>{isRequest ? T.subtitleRequest : T.subtitleInvite}</p>

            <section className={styles.user}>
            <div className={styles.person}>
                <Avatar url={avatarUrl} size={40} />
                <div className={styles.personText}>
                <span className={styles.name}>{name}</span>
                <span className={styles.username}>@{invitation.from.username}</span>
                {reliability !== null && (
                    <span className={styles.reliability}>{T.reliability} {reliability}%</span>
                )}
                </div>
            </div>

            <div className={styles.stats}>
                <div className={styles.stat}>
                <span className={styles.statValue}>{goalsValue}</span>
                <span className={styles.statLabel}>{T.completedGoals}</span>
                </div>
                <div className={styles.stat}>
                <span className={styles.statValue}>{pactsValue}</span>
                <span className={styles.statLabel}>{T.completedPacts}</span>
                </div>
            </div>

            {/* Страницы чужого профиля пока нет, поэтому это кнопка */}
            <button type="button" className={styles.profileLink}>
                {T.viewProfile}
                <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </button>
            </section>

            <div>
            <span className={styles.label}>{T.goalLabel}</span>
            <h3 className={styles.goalTitle}>{invitation.goal.title}</h3>
            </div>

            {invitation.message && (
            <div>
                <h4 className={styles.messageTitle}>{T.messageTitle}</h4>
                <p className={styles.message}>{invitation.message}</p>
            </div>
            )}

            {error && (
            <p className={styles.error} role="alert">
                {parseServerError(error).form ?? T.actionFailed}
            </p>
            )}

            <div className={styles.actions}>
            <button
                type="button"
                className={styles.outlineButton}
                disabled={busy}
                onClick={() => decline.mutate(invitation.id, { onSuccess: onClose })}
            >
                {T.decline}
            </button>
            <button
                type="button"
                className={styles.acceptButton}
                disabled={busy}
                onClick={() => accept.mutate(invitation.id, { onSuccess: onClose })}
            >
                {accept.isPending ? T.accepting : isRequest ? T.acceptRequest : T.acceptInvite}
            </button>
            </div>
        </div>
        </Modal>
    )
}