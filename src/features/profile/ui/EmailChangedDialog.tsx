import { CHANGE_EMAIL_TEXTS as T } from '../../../shared/config/texts'
import Modal from '../../../shared/ui/Modal'
import ResultView from '../../../shared/ui/ResultView'

interface EmailChangedDialogProps {
    onClose: () => void
    onToProfile: () => void
}

// Показывается, когда новый email подтверждён по ссылке из письма
export default function EmailChangedDialog({ onClose, onToProfile }: EmailChangedDialogProps) {
    return (
        <Modal title={T.changedTitle} onClose={onClose} size="narrow" hideHeader>
        <ResultView
            kind="success"
            title={T.changedTitle}
            text={T.changedText}
            buttonText={T.toProfile}
            onButton={onToProfile}
        />
        </Modal>
    )
}