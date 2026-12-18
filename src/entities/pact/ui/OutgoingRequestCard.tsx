import { INVITATION_TEXTS as T } from '../../../shared/config/texts'
import type { PactInvitation } from '../model/types'
import { InvitationFrame, InviteChip } from './InvitationFrame'
import styles from './InvitationCards.module.css'

interface OutgoingRequestCardProps {
    invitation: PactInvitation
    busy: boolean
    onCancel: (invitationId: number) => void
}

export default function OutgoingRequestCard({ invitation, busy, onCancel }: OutgoingRequestCardProps) {
    return (
        <InvitationFrame
        label={T.outgoingRequest}
        status={<InviteChip tone="warning">{T.waiting}</InviteChip>}
        title={invitation.goal.title}
        actions={
            <button
            type="button"
            className={styles.linkButton}
            disabled={busy}
            onClick={() => onCancel(invitation.id)}
            >
            {T.cancelRequest}
            </button>
        }
        >
        <p className={styles.text}>{T.requestSentTo} @{invitation.to.username}</p>
        </InvitationFrame>
    )
}