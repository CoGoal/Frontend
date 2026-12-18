import { api } from '../../../entities/session/api/client'
import { useAuthStore } from '../../../entities/session/model/authStore'
import { ENDPOINTS } from '../../../shared/api/endpoints'

function send(file: File): Promise<Response> {
    const token = useAuthStore.getState().accessToken
    const form = new FormData()
    form.append('file', file)
    form.append('purpose', 'AVATAR')

    return fetch(`/api/v1${ENDPOINTS.files}`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
    })
    }

    // Загружает фото профиля и возвращает ссылку на него
    export async function uploadAvatar(file: File): Promise<string> {
    let response = await send(file)

    // Ключ входа мог устареть: обычный запрос его обновит, и мы повторим загрузку
    if (response.status === 401) {
        await api(ENDPOINTS.account).catch(() => undefined)
        response = await send(file)
    }

    if (!response.ok) throw new Error('Не удалось загрузить фото')
    const data = (await response.json()) as { url: string }
    return data.url
}