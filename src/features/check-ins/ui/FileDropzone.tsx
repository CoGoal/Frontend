import { useRef, useState, type DragEvent } from 'react'
import { CircleAlert, CircleCheck, CloudUpload, FolderDown, X } from 'lucide-react'
import { PROOF_FILE_TYPES } from '../../../shared/config/limits'
import { PROOF_TEXTS as T } from '../../../shared/config/texts'
import { formatFileSize } from '../../../shared/lib/format'
import ProgressBar from '../../../shared/ui/ProgressBar'
import type { UploadState } from '../model/useProofUpload'
import styles from './FileDropzone.module.css'

const ACCEPT = PROOF_FILE_TYPES.join(',')

interface FileDropzoneProps {
    state: UploadState
    onSelect: (file: File) => void
    onCancel: () => void
    onRetry: () => void
    title: string
    hint: string
}

export default function FileDropzone({ state, onSelect, onCancel, onRetry, title, hint }: FileDropzoneProps) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [dragging, setDragging] = useState(false)

    const openPicker = () => inputRef.current?.click()

    const pick = (files: FileList | null) => {
        const file = files?.[0]
        if (file) onSelect(file)
    }

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        setDragging(false)
        pick(e.dataTransfer.files)
    }

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        setDragging(true)
    }

    return (
        <>
        <input
            ref={inputRef}
            type="file"
            hidden
            accept={ACCEPT}
            onChange={(e) => {
            pick(e.target.files)
            e.target.value = ''
            }}
        />

        {state.status === 'idle' && (
            <div
            role="button"
            tabIndex={0}
            className={`${styles.dropzone} ${dragging ? styles.dropzoneActive : ''}`}
            onClick={openPicker}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                openPicker()
                }
            }}
            onDragOver={handleDragOver}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            >
            <CloudUpload className={styles.uploadIcon} size={28} strokeWidth={1.5} aria-hidden="true" />
            <span className={styles.dropTitle}>{title}</span>
            <span className={styles.dropHint}>{hint}</span>
            </div>
        )}

        {state.status === 'uploading' && (
            <div className={styles.card}>
            <div className={styles.fileRow}>
                <span className={styles.fileIcon}><FolderDown size={20} strokeWidth={1.75} aria-hidden="true" /></span>
                <span className={styles.fileText}>
                <span className={styles.fileName}>{state.file.name}</span>
                <span className={styles.fileSize}>{formatFileSize(state.file.size)}</span>
                </span>
                <button type="button" className={styles.iconButton} onClick={onCancel} aria-label={T.cancelUpload}>
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
                </button>
            </div>
            <ProgressBar percent={state.percent} label={T.uploading(state.percent)} />
            <span className={styles.progressText} role="status">{T.uploading(state.percent)}</span>
            </div>
        )}

        {state.status === 'uploaded' && (
            <div className={`${styles.card} ${styles.cardLoaded}`}>
            <div className={styles.fileRow}>
                <span className={styles.fileIcon}><FolderDown size={20} strokeWidth={1.75} aria-hidden="true" /></span>
                <span className={styles.fileText}>
                <span className={styles.fileName}>{state.file.name}</span>
                <span className={styles.fileSize}>{formatFileSize(state.file.size)}</span>
                </span>
                <CircleCheck className={styles.ok} size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className={styles.footer}>
                <span className={styles.ok} role="status">{T.uploaded}</span>
                <button type="button" className={styles.removeButton} onClick={onCancel}>{T.remove}</button>
            </div>
            </div>
        )}

        {state.status === 'error' && (
            <div className={styles.card}>
            <div className={styles.fileRow}>
                <span className={styles.fileIcon}><FolderDown size={20} strokeWidth={1.75} aria-hidden="true" /></span>
                <span className={styles.fileText}>
                <span className={styles.fileName}>{state.file.name}</span>
                <span className={styles.fileSize}>{formatFileSize(state.file.size)}</span>
                </span>
                <CircleAlert className={styles.bad} size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className={styles.errorText} role="alert">{state.message}</p>
            <button
                type="button"
                className={styles.retryButton}
                onClick={state.retryable ? onRetry : openPicker}
            >
                {state.retryable ? T.retryUpload : T.pickAnother}
            </button>
            </div>
        )}
        </>
    )
}