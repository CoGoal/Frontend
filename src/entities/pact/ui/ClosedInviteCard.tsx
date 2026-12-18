import { INVITATION_TEXTS as T } from '../../../shared/config/texts'
import type { PactInvitation } from '../model/types'
import { InvitationFrame, InviteChip } from './InvitationFrame'
import styles from './InvitationCards.module.css'

interface ClosedInviteCardProps {
    invitation: PactInvitation
    busy: boolean
    onPublish: (goalId: number) => void
}

export default function ClosedInviteCard({ invitation, busy, onPublish }: ClosedInviteCardProps) {
    const declined = invitation.status === 'DECLINED'
    const username = invitation.to.username

    return (
        <InvitationFrame
        label={T.outgoingInvite}
        status={<InviteChip tone="danger">{declined ? T.declined : T.expired}</InviteChip>}
        title={invitation.goal.title}
        actions={
            <button
            type="button"
            className={styles.primaryButton}
            disabled={busy}
            onClick={() => onPublish(invitation.goal.id)}
            >
            {T.publish}
            </button>
        }
        >
        <p className={styles.text}>{declined ? T.declinedBy(username) : T.noReply(username)}</p>
        </InvitationFrame>
    )
}