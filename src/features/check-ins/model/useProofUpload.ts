import { useCallback, useEffect, useRef, useState } from 'react'
import { PROOF_FILE_MAX_MB, PROOF_FILE_TYPES } from '../../../shared/config/limits'
import { PROOF_TEXTS as T } from '../../../shared/config/texts'
import { uploadErrorMessage, uploadProofFile } from '../api/uploader'

export type UploadState =
    | { status: 'idle' }
    | { status: 'uploading'; file: File; percent: number }
    | { status: 'uploaded'; file: File; url: string }
    | { status: 'error'; file: File; message: string; retryable: boolean }

export function useProofUpload() {
    const [state, setState] = useState<UploadState>({ status: 'idle' })
    const controller = useRef<AbortController | null>(null)

    const start = useCallback(async (file: File) => {
        controller.current?.abort()

        // Проверяем файл до отправки, чтобы не гонять по сети то, что сервер всё равно не примет
        if (file.size > PROOF_FILE_MAX_MB * 1024 * 1024) {
        setState({ status: 'error', file, message: T.fileTooBig(PROOF_FILE_MAX_MB), retryable: false })
        return
        }
        if (!(PROOF_FILE_TYPES as readonly string[]).includes(file.type)) {
        setState({ status: 'error', file, message: T.fileTypeNotAllowed, retryable: false })
        return
        }

        const current = new AbortController()
        controller.current = current
        setState({ status: 'uploading', file, percent: 0 })

        try {
        const uploaded = await uploadProofFile(
            file,
            (percent) =>
            setState((prev) =>
                prev.status === 'uploading' && prev.file === file ? { ...prev, percent } : prev,
            ),
            current.signal,
        )
        if (current.signal.aborted) return
        setState({ status: 'uploaded', file, url: uploaded.url })
        } catch (error) {
        if (current.signal.aborted) return
        setState({ status: 'error', file, message: uploadErrorMessage(error), retryable: true })
        }
    }, [])

    // Отменить загрузку или убрать уже загруженный файл
    const cancel = useCallback(() => {
        controller.current?.abort()
        setState({ status: 'idle' })
    }, [])

    const retry = useCallback(() => {
        if (state.status === 'error') void start(state.file)
    }, [state, start])

    // Если окно закрыли посреди загрузки, останавливаем её
    useEffect(() => () => controller.current?.abort(), [])

    return { state, start, cancel, retry }
}