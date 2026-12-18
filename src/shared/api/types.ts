export interface Tokens {
    accessToken: string
    refreshToken: string
}

export interface ServerProblem {
    code?: string
    message?: string
    detail?: string
    details?: { field: string; message: string }[]
}

export interface ApiError extends Error {
    status?: number
    problem?: ServerProblem | null
    accessToken?: string | null
}

// Страница списка, как её отдаёт сервер
export interface Page<T> {
    items: T[]
    page: number
    size: number
    totalItems: number
    totalPages: number
}