import { useState } from 'react'
import { CirclePlay, ExternalLink, FileText } from 'lucide-react'
import type { Proof } from '../../../entities/pact'
import { REVIEW_TEXTS as T } from '../../../shared/config/texts'
import styles from './ProofViewer.module.css'

const VIDEO = /\.(mp4|mov|webm|m4v)(\?.*)?$/i
const IMAGE = /\.(jpe?g|png|webp|gif)(\?.*)?$/i

// Ссылки разрешаем только на http(s) и на файлы нашего сервера
const isSafeUrl = (url: string) => /^https?:\/\//i.test(url) || url.startsWith('/files/')

// Имя файла из адреса
function fileNameOf(url: string): string {
    const last = url.split('?')[0].split('/').pop() ?? ''
    try {
        return decodeURIComponent(last)
    } catch {
        return last
    }
}

interface ProofViewerProps {
    proof: Proof
}

export default function ProofViewer({ proof }: ProofViewerProps) {
    const [broken, setBroken] = useState(false)

    if (proof.type === 'TEXT') {
        return <p className={styles.text}>{proof.description}</p>
    }

    if (proof.type === 'LINK') {
        const url = proof.externalUrl ?? ''
        return /^https?:\/\//i.test(url) ? (
        <a className={styles.link} href={url} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{url}</span>
        </a>
        ) : (
        <p className={styles.text}>{url}</p>
        )
    }

    const url = proof.fileUrl ?? ''
    if (import.meta.env.VITE_FILE_UPLOAD_ENABLED !== 'true') return <code>{url}</code>
    const name = fileNameOf(url)
    if (!isSafeUrl(url)) return <p className={styles.text}>{name}</p>

    if (IMAGE.test(url) && !broken) {
        return <img className={styles.image} src={url} alt={name} onError={() => setBroken(true)} />
    }

    if (VIDEO.test(url)) {
        return (
        <div className={styles.video}>
            {!broken ? (
            <video
                className={styles.videoElement}
                src={url}
                controls
                preload="metadata"
                onError={() => setBroken(true)}
            />
            ) : (
            <div className={styles.videoFallback}>
                <CirclePlay size={40} strokeWidth={1.5} aria-hidden="true" />
                <span className={styles.videoName}>{name}</span>
            </div>
            )}
        </div>
        )
    }

    return (
        <a className={styles.fileLink} href={url} target="_blank" rel="noopener noreferrer">
        <FileText size={18} strokeWidth={1.75} aria-hidden="true" />
        <span>{name || T.openFile}</span>
        </a>
    )
}
