import { useMutation } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import { ENDPOINTS } from '../../../shared/api/endpoints'

interface ChangePasswordBody {
    currentPassword: string
    newPassword: string
}

    // Сменить пароль
    export function useChangePassword() {
    return useMutation({
        mutationFn: (body: ChangePasswordBody) =>
        api<unknown>(ENDPOINTS.changePassword, { method: 'POST', body }),
    })
}