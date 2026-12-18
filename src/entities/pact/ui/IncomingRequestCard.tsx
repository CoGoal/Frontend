import { INVITATION_TEXTS as T } from '../../../shared/config/texts'
import Avatar from '../../../shared/ui/Avatar'
import type { PactInvitation } from '../model/types'
import { InvitationFrame, InviteTimer } from './InvitationFrame'
import styles from './InvitationCards.module.css'

interface IncomingRequestCardProps {
    invitation: PactInvitation
    busy: boolean
    onView: (invitation: PactInvitation) => void
    onDecline: (invitationId: number) => void
}

export default function IncomingRequestCard({ invitation, busy, onView, onDecline }: IncomingRequestCardProps) {
    // Отклик на мою цель или приглашение в чужой пакт
    const isRequest = invitation.kind === 'JOIN_REQUEST'

    return (
        <InvitationFrame
        label={isRequest ? T.incomingRequest : T.incomingInvite}
        status={<InviteTimer expiresAt={invitation.expiresAt} />}
        title={invitation.goal.title}
        actions={
            <>
            <button
                type="button"
                className={styles.outlineButton}
                disabled={busy}
                onClick={() => onDecline(invitation.id)}
            >
                {T.decline}
            </button>
            <button type="button" className={styles.primaryButton} onClick={() => onView(invitation)}>
                {T.view}
            </button>
            </>
        }
        >
        <div className={styles.person}>
            <Avatar url={invitation.from.avatarUrl} size={24} />
            <p className={styles.text}>
            <span className={styles.username}>@{invitation.from.username}</span>{' '}
            {isRequest ? T.wantsToJoin : T.invitesYou}
            </p>
        </div>
        </InvitationFrame>
    )
}