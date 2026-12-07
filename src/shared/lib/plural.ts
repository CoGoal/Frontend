// Выбирает правильную форму слова: 1 монета, 2 монеты, 5 монет
export function pluralize(count: number, forms: readonly [string, string, string]): string {
    const lastTwo = Math.abs(count) % 100
    const last = lastTwo % 10
    if (lastTwo > 10 && lastTwo < 20) return forms[2]
    if (last > 1 && last < 5) return forms[1]
    if (last === 1) return forms[0]
    return forms[2]
}