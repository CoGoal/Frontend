import { useEffect, useRef } from 'react'
import { CircleCheck, X } from 'lucide-react'
import { TOAST_DURATION_MS } from '../config/limits'
import { EDIT_DIALOG_TEXTS as T } from '../config/texts'
import styles from './Toast.module.css'

interface ToastProps {
    title: string
    text: string
    onClose: () => void
}

// Сообщение в углу экрана: само исчезает через несколько секунд
export default function Toast({ title, text, onClose }: ToastProps) {
    // Держим свежую функцию закрытия, чтобы таймер не сбрасывался при обновлении страницы
    const closeRef = useRef(onClose)
    useEffect(() => { closeRef.current = onClose }, [onClose])

    useEffect(() => {
        const timer = window.setTimeout(() => closeRef.current(), TOAST_DURATION_MS)
        return () => window.clearTimeout(timer)
    }, [])

    return (
        <div className={styles.toast} role="status">
        <CircleCheck className={styles.icon} size={32} strokeWidth={1.5} aria-hidden="true" />
        <div className={styles.text}>
            <span className={styles.title}>{title}</span>
            <span className={styles.body}>{text}</span>
        </div>
        <button type="button" className={styles.close} onClick={onClose} aria-label={T.toastClose}>
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
        </div>
    )
    }
