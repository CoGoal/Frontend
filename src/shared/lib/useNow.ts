import { useEffect, useState } from 'react'

// Текущее время, которое обновляется раз в заданное число миллисекунд
export function useNow(intervalMs: number = 60 * 1000): number {
    const [now, setNow] = useState(() => Date.now())

    useEffect(() => {
        const id = window.setInterval(() => setNow(Date.now()), intervalMs)
        return () => window.clearInterval(id)
    }, [intervalMs])

    return now
}