export type DeadlineFilter = 'any' | 'week' | 'month'
export type DepositFilter = 'any' | 'low' | 'medium' | 'high'
export type SortKey = 'deadlineAsc' | 'deadlineDesc' | 'newest'

export interface FeedFilters {
    search: string
    category: string // пустая строка значит «любая»
    deadline: DeadlineFilter
    deposit: DepositFilter
    sort: SortKey
}

export const DEFAULT_FILTERS: FeedFilters = {
    search: '',
    category: '',
    deadline: 'any',
    deposit: 'any',
    sort: 'deadlineAsc',
}

export function feedPath(filters: FeedFilters, page: number, categoryId?: number) {
    const sort = { deadlineAsc: 'deadline_asc', deadlineDesc: 'deadline_desc', newest: 'created_desc' }
    const params = new URLSearchParams({ page: String(page), size: '12', sort: sort[filters.sort] })
    if (categoryId) params.set('categoryId', String(categoryId))
    if (filters.search.trim()) params.set('search', filters.search.trim().replace(/^@/, ''))
    if (filters.deadline !== 'any') params.set('withinDays', filters.deadline === 'week' ? '7' : '30')
    if (filters.deposit !== 'any') params.set('depositRange', filters.deposit)
    return '/goals?' + params
}
