import { NOTIFICATIONS_TEXTS as T } from '../../../shared/config/texts'

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// Браузер сам подбирает правильные окончания: «5 минут назад», «3 часа назад», «вчера»
const rtf = new Intl.RelativeTimeFormat('ru', { numeric: 'auto' })

// Когда это было: «только что», «12 минут назад», «вчера» или дата, если прошло больше недели
export function formatRelative(iso: string, now: number = Date.now()): string {
    const time = new Date(iso).getTime()
    if (Number.isNaN(time)) return ''

    const diff = now - time
    if (diff < MINUTE) return T.justNow
    if (diff < HOUR) return rtf.format(-Math.floor(diff / MINUTE), 'minute')
    if (diff < DAY) return rtf.format(-Math.floor(diff / HOUR), 'hour')
    if (diff < 7 * DAY) return rtf.format(-Math.floor(diff / DAY), 'day')
    return new Date(time).toLocaleDateString('ru-RU')
}