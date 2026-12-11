import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { MODAL_TEXTS as T } from '../config/texts'
import styles from './Modal.module.css'

interface ModalProps {
    title: string
    onClose: () => void
    // center: окно посередине, right: выдвигающаяся панель справа
    placement?: 'center' | 'right'
    children: ReactNode
}

export default function Modal({ title, onClose, placement = 'center', children }: ModalProps) {
    const ref = useRef<HTMLDialogElement>(null)
    const titleId = useId()

    // Открываем окно как модальное: фон затемняется, Esc закрывает
    useEffect(() => {
        const dialog = ref.current
        if (dialog && !dialog.open) dialog.showModal()
    }, [])

    // Клик по затемнённому фону попадает в сам элемент dialog
    function handleClick(e: MouseEvent<HTMLDialogElement>) {
        if (e.target === e.currentTarget) onClose()
    }

    return (
        <dialog
        ref={ref}
        className={`${styles.dialog} ${placement === 'right' ? styles.right : ''}`}
        aria-labelledby={titleId}
        onClose={onClose}
        onClick={handleClick}
        >
        <div className={styles.panel}>
            <header className={styles.header}>
            <h2 className={styles.title} id={titleId}>{title}</h2>
            <button type="button" className={styles.close} onClick={onClose} aria-label={T.close}>
                <X size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
            </header>
            <div className={styles.body}>{children}</div>
        </div>
        </dialog>
    )
}