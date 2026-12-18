import { INVITATION_TEXTS as T } from '../../../shared/config/texts'
import type { PactInvitation } from '../model/types'
import { InvitationFrame, InviteChip, InviteTimer } from './InvitationFrame'
import styles from './InvitationCards.module.css'

interface PendingInviteCardProps {
    invitation: PactInvitation
}

export default function PendingInviteCard({ invitation }: PendingInviteCardProps) {
    return (
        <InvitationFrame
        label={T.outgoingInvite}
        status={
            <>
            <InviteChip tone="warning">{T.waiting}</InviteChip>
            <InviteTimer expiresAt={invitation.expiresAt} />
            </>
        }
        title={invitation.goal.title}
        note={T.hiddenFromFeed}
        >
        <p className={styles.text}>{T.inviteSentTo} @{invitation.to.username}</p>
        </InvitationFrame>
    )
}