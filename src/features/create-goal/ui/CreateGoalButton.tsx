import { useState } from 'react'
import { CirclePlus } from 'lucide-react'
import { CREATE_GOAL_TEXTS as T } from '../../../shared/config/texts'
import CreateGoalDialog from './CreateGoalDialog'
import styles from './CreateGoalButton.module.css'

export default function CreateGoalButton({ inviteUsername }: { inviteUsername?: string }) {
    const [open, setOpen] = useState(false)

    return (
        <>
            <button type="button" className={styles.button} onClick={() => setOpen(true)}>
                <CirclePlus size={20} strokeWidth={1.75} aria-hidden="true" />
                {T.label}
            </button>
            {open && <CreateGoalDialog inviteUsername={inviteUsername} onClose={() => setOpen(false)} />}
        </>
    )
}
