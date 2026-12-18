import { INVITATION_TEXTS as T } from '../config/texts'

const isValid = (date: Date) => !Number.isNaN(date.getTime())

// «22 декабря» (год добавляем, только если он не текущий). Нет даты или она неправильная: пустой текст
export function formatDay(iso: string | null | undefined): string {
    if (!iso) return ''
    const date = new Date(iso)
    if (!isValid(date)) return ''

    const sameYear = date.getFullYear() === new Date().getFullYear()
    return date.toLocaleDateString(
        'ru-RU',
        sameYear ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' },
    )
}

// 22.12.2026
export function formatNumericDate(iso: string | null | undefined): string {
    if (!iso) return ''
    const date = new Date(iso)
    return isValid(date) ? date.toLocaleDateString('ru-RU') : ''
}

// Число и месяц для плашки: 15 и «дек»
export function dayAndMonth(iso: string): { day: string; month: string } | null {
    const date = new Date(iso)
    if (!isValid(date)) return null
    const month = date.toLocaleDateString('ru-RU', { month: 'short' }).replace('.', '')
    return { day: String(date.getDate()), month }
}

// Сумма строкой «500.00» в число 500
export function toCoins(amount: string | number): number {
    const value = Math.round(Number(amount))
    return Number.isFinite(value) ? value : 0
}

// Сколько осталось до даты: «23 ч 15 мин» или «45 мин». Если время вышло, «0 мин»
export function formatTimeLeft(iso: string, now: number): string {
    const end = new Date(iso).getTime()
    if (Number.isNaN(end)) return ''

    const minutes = Math.max(0, Math.ceil((end - now) / 60000))
    const hours = Math.floor(minutes / 60)
    const rest = minutes % 60
    return hours > 0 ? `${hours} ${T.hoursShort} ${rest} ${T.minutesShort}` : `${rest} ${T.minutesShort}`
}

// «13 декабря, 15:40»
export function formatDateTime(iso: string | null | undefined): string {
    if (!iso) return ''
    const date = new Date(iso)
    if (!isValid(date)) return ''

    const pad = (n: number) => String(n).padStart(2, '0')
    return `${formatDay(iso)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// Размер файла: «24,8 МБ»
export function formatFileSize(bytes: number): string {
    const number = (value: number) => value.toLocaleString('ru-RU', { maximumFractionDigits: 1 })
    if (bytes < 1024) return `${bytes} Б`
    if (bytes < 1024 * 1024) return `${number(bytes / 1024)} КБ`
    return `${number(bytes / (1024 * 1024))} МБ`
}