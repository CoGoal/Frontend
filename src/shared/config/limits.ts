export const LIMITS = {
    passwordMin: 8,
    passwordMaxBytes: 72,
    usernameMin: 3,
    usernameMax: 32,
    nameMax: 100,
    emailMax: 255,
    avatarUrlMax: 2048,
    goalTitleMax: 200,
    goalDescriptionMax: 5000,
    ticketSubjectMax: 200,
    ticketDescriptionMax: 5000,
    invitationHours: 48,
    checkInAttempts: 3,
    proofCommentMax: 2000,
    proofTextMax: 2000,
    proofLinkMax: 2048,
    rejectReasonMax: 2000,
    joinMessageMax: 500,
    profileNameMax: 100,
    profileUsernameMax: 32,
    profileEmailMax: 255,
} as const

// Как часто спрашивать сервер, готов ли профиль (в миллисекундах)
export const PROFILE_POLL_INTERVAL_MS = 2000

// Списки категорий и фондов почти не меняются, поэтому держим их в памяти дольше
export const DICTIONARY_STALE_MS = 10 * 60 * 1000

// Открытую цель считаем свежей одну минуту
export const GOAL_DETAILS_STALE_MS = 60 * 1000

// Как часто спрашивать сервер, есть ли новые уведомления (в миллисекундах)
export const NOTIFICATIONS_POLL_MS = 60 * 1000

// Файл-доказательство: допустимый размер и типы. Эти значения нужно согласовать с бэкендером
export const PROOF_FILE_MAX_MB = 50
export const PROOF_FILE_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'video/mp4',
    'video/quicktime',
    'video/webm',
] as const

// Фото профиля: допустимый размер и типы (нужно согласовать с бэкендером)
export const AVATAR_MAX_MB = 5
export const AVATAR_TYPES = ['image/jpeg', 'image/png']

// Сколько миллисекунд висит всплывающее сообщение
export const TOAST_DURATION_MS = 5000