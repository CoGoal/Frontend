import { PACT_STATUS_LABEL, PACT_STATUS_TONE } from '../model/labels'
import type { PactStatus } from '../model/types'
import styles from './PactStatusChip.module.css'

interface PactStatusChipProps {
    status: PactStatus
}

// Цветная плашка со статусом: «Активен», «Завершён»…
export default function PactStatusChip({ status }: PactStatusChipProps) {
    return (
        <span className={`${styles.chip} ${styles[PACT_STATUS_TONE[status]]}`}>
        {PACT_STATUS_LABEL[status] ?? status}
        </span>
    )
}