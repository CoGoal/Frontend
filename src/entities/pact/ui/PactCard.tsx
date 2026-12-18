import { rubles } from '../../../shared/lib/money'
import { Link } from 'react-router-dom'
import { Calendar, CircleDollarSign } from 'lucide-react'
import { PACT_CARD_TEXTS as T } from '../../../shared/config/texts'
import { formatNumericDate } from '../../../shared/lib/format'
import Avatar from '../../../shared/ui/Avatar'
import ProgressBar from '../../../shared/ui/ProgressBar'
import { pactKind, progressText } from '../model/labels'
import type { PactSummary } from '../model/types'
import PactStatusChip from './PactStatusChip'
import styles from './PactCard.module.css'

interface PactCardProps {
    pact: PactSummary
    myUsername: string
    detailsPath: string
}

export default function PactCard({ pact, myUsername, detailsPath }: PactCardProps) {
    const partners = pact.participants
        .filter((user) => user.username !== myUsername)
        .map((user) => `@${user.username}`)
    const who = partners.length > 0 ? `${partners.join(', ')} ${T.andYou}` : T.onlyYou

    const done = pact.myCompletedMilestones
    const total = pact.goal.milestonesCount
    const percent = total > 0 ? (done / total) * 100 : 0
    const canReport = pact.status === 'ACTIVE' && pact.myStatus === 'ACTIVE'

    return (
        <article className={styles.card}>
        <PactStatusChip status={pact.status} />

        <h3 className={styles.title}>{pact.goal.title}</h3>
        <p className={styles.meta}>
            {pact.goal.category.name} | {pactKind(pact.goal.participantLimit)}
        </p>

        <div className={styles.people}>
            <span className={styles.avatars}>
            {pact.participants.slice(0, 3).map((user) => (
                <Avatar key={user.id} url={user.avatarUrl} size={20} />
            ))}
            </span>
            <span>{who}</span>
        </div>

        <div className={styles.progress}>
            <div className={styles.progressText}>
            <span>{T.yourProgress}</span>
            <span className={styles.progressCount}>{progressText(done, total)}</span>
            </div>
            <ProgressBar percent={percent} label={T.yourProgress} />
        </div>

        <div className={styles.footer}>
            <div className={styles.facts}>
            <span className={styles.fact}>
                <Calendar size={14} strokeWidth={1.75} aria-hidden="true" />
                {formatNumericDate(pact.goal.deadline)}
            </span>
            <span className={styles.fact}>
                <CircleDollarSign size={14} strokeWidth={1.75} aria-hidden="true" />
                {T.deposit}: {rubles(pact.goal.depositAmount)}
            </span>
            </div>

            <div className={styles.actions}>
                <Link to={detailsPath} className={styles.detailsLink}>{T.details}</Link>
                {/* Ведёт на страницу пакта, где сразу откроется окно отчёта */}
                {canReport && (
                    <Link to={`${detailsPath}?report=1`} className={styles.reportButton}>{T.sendReport}</Link>
                )}
            </div>
        </div>
        </article>
    )
}
