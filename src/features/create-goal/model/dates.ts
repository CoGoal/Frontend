const pad = (n: number) => String(n).padStart(2, '0')

// Сегодняшняя дата в виде 2026-12-06, как её понимает поле выбора даты
export function todayInputValue(): string {
    const now = new Date()
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// Конец выбранного дня (23:59) по времени на компьютере
const endOfDay = (date: string) => new Date(`${date}T23:59:00`)

export const endOfDayIso = (date: string) => endOfDay(date).toISOString()

// Дата в будущем? Сегодняшний день считается будущим до 23:59
export const isFutureDate = (date: string) => endOfDay(date).getTime() > Date.now()