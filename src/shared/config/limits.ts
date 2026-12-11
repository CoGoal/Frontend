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
} as const

// Как часто спрашивать сервер, готов ли профиль (в миллисекундах)
export const PROFILE_POLL_INTERVAL_MS = 2000

// Списки категорий и фондов почти не меняются, поэтому держим их в памяти дольше
export const DICTIONARY_STALE_MS = 10 * 60 * 1000

// Открытую цель считаем свежей одну минуту
export const GOAL_DETAILS_STALE_MS = 60 * 1000

// Как часто спрашивать сервер, есть ли новые уведомления (в миллисекундах)
export const NOTIFICATIONS_POLL_MS = 60 * 1000