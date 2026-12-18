import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useAction, useRead } from '../../features/pacts/api'
import { ErrorLine, Empty, Pager, UserLink } from '../../features/pacts/Shared'
import type { Member, Page, Pact, Report } from '../../features/pacts/types'
import Modal from '../../shared/ui/Modal'
import { when } from './format'

const statuses = {
    PENDING: 'На проверке',
    APPROVED: 'Принят',
    REJECTED: 'Отклонён',
    AUTO_APPROVED: 'Принят автоматически',
}
type Draft = { type: 'TEXT' | 'LINK' | 'FILE'; value: string }
const blank: Draft = { type: 'TEXT', value: '' }

function SubmitReport({ pact, done }: { pact: Pact; done: () => void }) {
    const action = useAction()
    const [drafts, setDrafts] = useState<Draft[]>([blank])
    const [openedAt] = useState(Date.now)
    const stages = pact.goal.milestones.filter(
        (m) => m.status !== 'COMPLETED' && Date.parse(m.deadline) > openedAt,
    )
    const update = (index: number, next: Draft) => setDrafts(drafts.map((d, i) => (i === index ? next : d)))
    return (
        <form
            className="cg-form cg-stack"
            onSubmit={(e) => {
                e.preventDefault()
                const data = new FormData(e.currentTarget)
                const proofs = drafts.map((d) => ({
                    type: d.type,
                    [d.type === 'TEXT' ? 'description' : d.type === 'LINK' ? 'externalUrl' : 'fileUrl']:
                        d.value.trim(),
                }))
                const body = {
                    comment: data.get('comment'),
                    milestoneId: Number(data.get('stage')) || null,
                    proofs,
                }
                action.mutate({ path: '/pacts/' + pact.id + '/checkins', body }, { onSuccess: done })
            }}
        >
            <p className="cg-muted">
                На каждый этап даётся три попытки. Без ответа напарника отчёт принимается через 48 часов.
            </p>
            {pact.goal.milestones.length > 0 && (
                <label>
                    Этап
                    <select name="stage" required>
                        <option value="">Выберите этап</option>
                        {stages.map((m) => (
                            <option value={m.id} key={m.id}>
                                {m.title}
                            </option>
                        ))}
                    </select>
                </label>
            )}
            <label>
                Комментарий
                <textarea name="comment" maxLength={2000} placeholder="Как прошла работа?" />
            </label>
            {drafts.map((d, i) => (
                <div className="cg-stack cg-proof" key={i}>
                    <div className="cg-between">
                        <label>
                            Доказательство {i + 1}
                            <select
                                value={d.type}
                                onChange={(e) =>
                                    update(i, { type: e.target.value as Draft['type'], value: '' })
                                }
                            >
                                <option value="TEXT">Текст</option>
                                <option value="LINK">Ссылка</option>
                                <option value="FILE">Путь к файлу</option>
                            </select>
                        </label>
                        {drafts.length > 1 && (
                            <button
                                type="button"
                                className="cg-link danger"
                                aria-label="Удалить доказательство"
                                onClick={() => setDrafts(drafts.filter((_, j) => j !== i))}
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                    </div>
                    {d.type === 'TEXT' ? (
                        <textarea
                            required
                            aria-label="Текст доказательства"
                            maxLength={2000}
                            placeholder="Опишите результат"
                            value={d.value}
                            onChange={(e) => update(i, { ...d, value: e.target.value })}
                        />
                    ) : (
                        <input
                            required
                            aria-label="Адрес доказательства"
                            maxLength={2048}
                            type={d.type === 'LINK' ? 'url' : 'text'}
                            placeholder={d.type === 'LINK' ? 'https://…' : '/files/photo.png'}
                            value={d.value}
                            onChange={(e) => update(i, { ...d, value: e.target.value })}
                        />
                    )}
                    {d.type === 'FILE' && (
                        <small>Можно указать путь к уже загруженному файлу. Загрузка пока недоступна.</small>
                    )}
                </div>
            ))}
            {drafts.length < 10 && (
                <button type="button" className="cg-link" onClick={() => setDrafts([...drafts, blank])}>
                    <Plus size={16} />
                    Ещё доказательство
                </button>
            )}
            <ErrorLine error={action.error} />
            <button className="cg-btn" disabled={action.isPending || drafts.some((d) => !d.value.trim())}>
                Отправить на проверку
            </button>
        </form>
    )
}

function ReportView({ id, close }: { id: number; close: () => void }) {
    const result = useRead<Report>('/checkins/' + id)
    const r = result.data
    const [comment, setComment] = useState('')
    const action = useAction()
    function decide(status: 'APPROVED' | 'REJECTED') {
        action.mutate(
            { path: '/checkins/' + id + '/reviews', body: { status, comment: comment.trim() } },
            { onSuccess: close },
        )
    }
    if (!r) return result.error ? <ErrorLine error={result.error} /> : <p>Загрузка…</p>
    return (
        <div className="cg-stack cg-form">
            <UserLink user={r.author} />
            <h3>{r.milestone?.title ?? 'Цель целиком'}</h3>
            <span>
                {statuses[r.status]} · Попытка {r.attemptNumber} из 3
            </span>
            {r.comment && <p>{r.comment}</p>}
            {r.proofs.map((p) => (
                <div className="cg-note" key={p.id}>
                    {p.description && <p>{p.description}</p>}
                    {p.externalUrl && /^https?:\/\//i.test(p.externalUrl) && (
                        <a target="_blank" rel="noopener noreferrer" href={p.externalUrl}>
                            {p.externalUrl}
                        </a>
                    )}
                    {p.fileUrl && <code>{p.fileUrl}</code>}
                </div>
            ))}
            {r.reviews.map((v) => (
                <p key={v.id}>
                    Решение @{v.reviewer.username} · {statuses[v.status]} {v.comment}
                </p>
            ))}
            {r.status === 'PENDING' && <small>Автопринятие · {when(r.autoApproveAt)}</small>}
            {r.status === 'REJECTED' && <span>Осталось попыток · {r.attemptsLeft}</span>}
            {r.canReview && (
                <>
                    <label>
                        Комментарий к решению
                        <textarea
                            value={comment}
                            maxLength={2000}
                            placeholder="При отказе укажите причину"
                            onChange={(e) => setComment(e.target.value)}
                        />
                    </label>
                    <div className="cg-row">
                        <button
                            className="cg-btn"
                            disabled={action.isPending}
                            onClick={() => decide('APPROVED')}
                        >
                            Принять отчёт
                        </button>
                        <button
                            className="cg-btn ghost"
                            disabled={action.isPending || !comment.trim()}
                            onClick={() => decide('REJECTED')}
                        >
                            Отклонить
                        </button>
                    </div>
                </>
            )}
            <ErrorLine error={action.error} />
        </div>
    )
}

export default function Reports({ pact, me }: { pact: Pact; me: Member }) {
    const [open, setOpen] = useState<number | 'new'>()
    const [page, setPage] = useState(0)
    const [filter, setFilter] = useState({ status: '', participantId: '', milestoneId: '' })
    const params = new URLSearchParams({ page: String(page), size: '10' })
    for (const [key, value] of Object.entries(filter)) if (value) params.set(key, value)
    function change(key: string, value: string) {
        setFilter({ ...filter, [key]: value })
        setPage(0)
    }
    const history = useRead<Page<Report>>('/pacts/' + pact.id + '/checkins?' + params, 15000)
    return (
        <section className="cg-card cg-stack">
            <div className="cg-between">
                <h2>История отчётов</h2>
                {pact.status === 'ACTIVE' && me.status === 'ACTIVE' && (
                    <button className="cg-btn" onClick={() => setOpen('new')}>
                        <Plus size={16} />
                        Новый отчёт
                    </button>
                )}
            </div>
            <div className="cg-row cg-form">
                <select
                    aria-label="Статус отчёта"
                    value={filter.status}
                    onChange={(e) => change('status', e.target.value)}
                >
                    <option value="">Все статусы</option>
                    {Object.entries(statuses).map(([k, v]) => (
                        <option value={k} key={k}>
                            {v}
                        </option>
                    ))}
                </select>
                <select
                    aria-label="Автор"
                    value={filter.participantId}
                    onChange={(e) => change('participantId', e.target.value)}
                >
                    <option value="">Все участники</option>
                    {pact.participants.map((m) => (
                        <option key={m.participantId} value={m.participantId}>
                            @{m.user.username}
                        </option>
                    ))}
                </select>
                {pact.goal.milestones.length > 0 && (
                    <select
                        aria-label="Этап"
                        value={filter.milestoneId}
                        onChange={(e) => change('milestoneId', e.target.value)}
                    >
                        <option value="">Все этапы</option>
                        {pact.goal.milestones.map((m) => (
                            <option key={m.id} value={m.id}>
                                {m.title}
                            </option>
                        ))}
                    </select>
                )}
            </div>
            {history.isPending && <p>Загрузка…</p>}
            <ErrorLine error={history.error} />
            {history.data?.items.length === 0 && (
                <Empty>
                    {pact.status === 'ACTIVE'
                        ? 'Отчётов пока нет'
                        : 'Отправлять отчёты можно во время активного пакта'}
                </Empty>
            )}
            {history.data?.items.map((r) => (
                <div className="cg-between cg-stage" key={r.id}>
                    <div>
                        <strong>{r.milestone?.title ?? 'Цель целиком'}</strong>
                        <p className="cg-muted">
                            @{r.author.username} · {when(r.submittedAt)} · {statuses[r.status]}
                        </p>
                    </div>
                    <button className="cg-btn ghost" onClick={() => setOpen(r.id)}>
                        {r.canReview ? 'Проверить' : 'Открыть'}
                    </button>
                </div>
            ))}
            <Pager page={page} change={setPage} total={history.data?.totalPages ?? 0} />
            {open && (
                <Modal title={open === 'new' ? 'Новый отчёт' : 'Отчёт'} onClose={() => setOpen(undefined)}>
                    {open === 'new' ? (
                        <SubmitReport
                            pact={pact}
                            done={() => {
                                setOpen(undefined)
                                setFilter({ status: '', milestoneId: '', participantId: '' })
                                setPage(0)
                            }}
                        />
                    ) : (
                        <ReportView id={open} close={() => setOpen(undefined)} />
                    )}
                </Modal>
            )}
        </section>
    )
}
