import { api } from '../../../entities/session/api/client'
import { useAuthStore } from '../../../entities/session/model/authStore'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import type { ApiError, ServerProblem } from '../../../shared/api/types'
import { PROOF_FILE_MAX_MB } from '../../../shared/config/limits'
import { PROOF_TEXTS as T } from '../../../shared/config/texts'

export interface UploadedFile {
    url: string
    contentType: string
    sizeBytes: number
}

export type UploadFn = (
    file: File,
    onProgress: (percent: number) => void,
    signal: AbortSignal,
) => Promise<UploadedFile>

// Один запрос на загрузку файла
function send(file: File, onProgress: (percent: number) => void, signal: AbortSignal): Promise<UploadedFile> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', `/api/v1${ENDPOINTS.files}`)

        const token = useAuthStore.getState().accessToken
        if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)

        xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100))
        }

        xhr.onload = () => {
        let data: unknown = null
        try {
            data = xhr.responseText ? JSON.parse(xhr.responseText) : null
        } catch {
            // Сервер мог ответить не JSON
        }

        if (xhr.status >= 200 && xhr.status < 300 && data) {
            resolve(data as UploadedFile)
            return
        }
        const problem = data as ServerProblem | null
        reject(
            Object.assign(new Error(problem?.message ?? 'Не удалось загрузить файл'), {
            status: xhr.status,
            problem,
            }),
        )
        }

        xhr.onerror = () => reject(new Error('Нет связи с сервером'))
        xhr.onabort = () => reject(new DOMException('Загрузка отменена', 'AbortError'))
        signal.addEventListener('abort', () => xhr.abort(), { once: true })

        const form = new FormData()
        form.append('file', file)
        form.append('purpose', 'PROOF')
        xhr.send(form)
    })
}

// Настоящая загрузка. Если ключ входа устарел, обычный запрос его обновит, и мы повторим загрузку
const realUpload: UploadFn = async (file, onProgress, signal) => {
    try {
        return await send(file, onProgress, signal)
    } catch (error) {
        if ((error as ApiError).status !== 401) throw error
        await api(ENDPOINTS.account).catch(() => undefined)
        return send(file, onProgress, signal)
    }
}

let implementation: UploadFn = realUpload

// Позволяет подменить загрузчик, например для просмотра без сервера или для проверок
export function setUploader(next: UploadFn) {
    implementation = next
}

export const uploadProofFile: UploadFn = (file, onProgress, signal) =>
    implementation(file, onProgress, signal)

// Понятный текст ошибки загрузки
export function uploadErrorMessage(error: unknown): string {
    const status = (error as ApiError).status
    if (status === 413) return T.fileTooBig(PROOF_FILE_MAX_MB)
    if (status === 415) return T.fileTypeNotAllowed
    return T.uploadFailed
}