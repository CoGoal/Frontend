// Не преобразуем рубли в Number, чтобы не потерять копейки на больших суммах.
export function moneyInput(input: string) {
    const value = input.trim().replace(',', '.')
    if (!/^\d{1,17}(\.\d{1,2})?$/.test(value) || !/[1-9]/.test(value)) return null
    const [whole, fraction = ''] = value.split('.')
    return whole.replace(/^0+(?=\d)/, '') + '.' + fraction.padEnd(2, '0')
}

export function rubles(amount: string) {
    const [whole, fraction] = amount.split('.')
    return (
        whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') +
        (fraction && fraction !== '00' ? ',' + fraction : '') +
        ' ₽'
    )
}

// API передаёт залог в рублях с двумя знаками после точки.
export function sumDeposits(amounts: string[]) {
    const total = amounts.reduce((sum, amount) => sum + BigInt(amount.replace('.', '')), 0n)
    return rubles(String(total / 100n) + '.' + String(total % 100n).padStart(2, '0'))
}
