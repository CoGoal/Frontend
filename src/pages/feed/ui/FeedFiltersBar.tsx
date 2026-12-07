import { ArrowUpDown, ChevronDown, Search } from 'lucide-react'
import { FEED_TEXTS as T } from '../../../shared/config/texts'
import type { DeadlineFilter, DepositFilter, FeedFilters, SortKey } from '../model/filters'
import styles from './FeedFiltersBar.module.css'

interface Option {
    value: string
    label: string
}

// Первый пункт каждого списка называется так же, как сам список: на экране так и видно «Категория»
const DEADLINE_OPTIONS: Option[] = [
    { value: 'any', label: T.deadline },
    { value: 'week', label: T.deadlineWeek },
    { value: 'month', label: T.deadlineMonth },
]

const DEPOSIT_OPTIONS: Option[] = [
    { value: 'any', label: T.deposit },
    { value: 'low', label: T.depositLow },
    { value: 'medium', label: T.depositMedium },
    { value: 'high', label: T.depositHigh },
]

const SORT_OPTIONS: Option[] = [
    { value: 'deadlineAsc', label: T.sortDeadlineAsc },
    { value: 'deadlineDesc', label: T.sortDeadlineDesc },
    { value: 'newest', label: T.sortNewest },
]

interface FilterSelectProps {
    label: string
    value: string
    options: Option[]
    onChange: (value: string) => void
    withSortIcon?: boolean
}

function FilterSelect({ label, value, options, onChange, withSortIcon = false }: FilterSelectProps) {
    return (
        <div className={styles.selectWrap}>
        {withSortIcon && (
            <ArrowUpDown className={styles.leadingIcon} size={16} strokeWidth={1.75} aria-hidden="true" />
        )}
        <select
            className={`${styles.select} ${withSortIcon ? styles.selectSort : ''}`}
            aria-label={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
        >
            {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
        <ChevronDown className={styles.chevron} size={16} strokeWidth={1.75} aria-hidden="true" />
        </div>
    )
}

interface FeedFiltersBarProps {
    filters: FeedFilters
    categories: string[]
    onChange: (filters: FeedFilters) => void
}

export default function FeedFiltersBar({ filters, categories, onChange }: FeedFiltersBarProps) {
    const categoryOptions: Option[] = [
        { value: '', label: T.category },
        ...categories.map((category) => ({ value: category, label: category })),
    ]

    return (
        <div className={styles.bar}>
        <div className={styles.search}>
            <Search className={styles.searchIcon} size={18} strokeWidth={1.75} aria-hidden="true" />
            <input
            type="text"
            className={styles.searchInput}
            aria-label={T.searchLabel}
            placeholder={T.searchPlaceholder}
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            />
        </div>

        <FilterSelect
            label={T.category}
            value={filters.category}
            options={categoryOptions}
            onChange={(value) => onChange({ ...filters, category: value })}
        />
        <FilterSelect
            label={T.deadline}
            value={filters.deadline}
            options={DEADLINE_OPTIONS}
            onChange={(value) => onChange({ ...filters, deadline: value as DeadlineFilter })}
        />
        <FilterSelect
            label={T.deposit}
            value={filters.deposit}
            options={DEPOSIT_OPTIONS}
            onChange={(value) => onChange({ ...filters, deposit: value as DepositFilter })}
        />
        <FilterSelect
            label={T.sortLabel}
            value={filters.sort}
            options={SORT_OPTIONS}
            onChange={(value) => onChange({ ...filters, sort: value as SortKey })}
            withSortIcon
        />
        </div>
    )
}