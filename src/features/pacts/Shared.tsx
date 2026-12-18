import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react'
import { ROUTES } from '../../shared/config/routes'
import { parseServerError } from '../../shared/api/errors'
import type { Person } from './types'

export function ErrorLine({ error }: { error: unknown }) {
    if (!error) return null
    return (
        <p role="alert" className="cg-error">
            {parseServerError(error).form}
        </p>
    )
}

export function Empty({ children }: { children: React.ReactNode }) {
    return (
        <div className="cg-empty">
            <Inbox size={32} />
            {children}
        </div>
    )
}

export function UserLink({ user }: { user: Person }) {
    return (
        <Link to={ROUTES.user(user.username)} className="cg-user">
            {user.avatarUrl && /^https?:\/\//i.test(user.avatarUrl) ? (
                <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />
            ) : (
                <span>{(user.name || user.username).slice(0, 1).toUpperCase()}</span>
            )}
            @{user.username}
        </Link>
    )
}

export function Pager({
    page,
    total,
    change,
}: {
    page: number
    total: number
    change: (page: number) => void
}) {
    if (total < 2 && !page) return null
    return (
        <nav className="cg-pager" aria-label="Страницы">
            <button type="button" aria-label="Назад" disabled={!page} onClick={() => change(page - 1)}>
                <ChevronLeft size={18} />
            </button>
            {page + 1} из {Math.max(page + 1, total)}
            <button
                type="button"
                aria-label="Далее"
                disabled={page + 1 >= total}
                onClick={() => change(page + 1)}
            >
                <ChevronRight size={18} />
            </button>
        </nav>
    )
}
