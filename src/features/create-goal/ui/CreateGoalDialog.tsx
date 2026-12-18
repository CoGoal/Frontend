import type { ReactNode } from 'react'
import { CREATE_GOAL_TEXTS as T } from '../../../shared/config/texts'
import Modal from '../../../shared/ui/Modal'
import { useCategories, useCharities } from '../api/useDictionaries'
import CreateGoalForm from './CreateGoalForm'
import styles from './CreateGoalDialog.module.css'

interface CreateGoalDialogProps {
    inviteUsername?: string
    onClose: () => void
}

export default function CreateGoalDialog({ inviteUsername, onClose }: CreateGoalDialogProps) {
    const categories = useCategories()
    const charities = useCharities()

    let content: ReactNode
    if (categories.data && charities.data) {
        content = (
            <CreateGoalForm
                inviteUsername={inviteUsername}
                categories={categories.data}
                charities={charities.data}
                onClose={onClose}
            />
        )
    } else if (categories.isError || charities.isError) {
        content = (
            <div className={styles.state}>
                <p role="alert">{T.loadFailed}</p>
                <button
                    type="button"
                    className={styles.retry}
                    onClick={() => {
                        categories.refetch()
                        charities.refetch()
                    }}
                >
                    {T.retry}
                </button>
            </div>
        )
    } else {
        content = (
            <p className={styles.state} role="status">
                {T.loading}
            </p>
        )
    }

    return (
        <Modal title={T.dialogTitle} onClose={onClose}>
            {content}
        </Modal>
    )
}
