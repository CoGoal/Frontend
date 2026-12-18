import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useRead, useAction } from '../../features/pacts/api'
import { Empty, ErrorLine, UserLink } from '../../features/pacts/Shared'
import type { Invitation, Pact } from '../../features/pacts/types'
import Modal from '../../shared/ui/Modal'
import { ROUTES } from '../../shared/config/routes'
import { rubles } from '../../shared/lib/money'
import { when } from './format'

const states = {
    PENDING: 'Ждут ответа',
    ACCEPTED: 'Принятые',
    DECLINED: 'Отклонённые и отозванные',
    EXPIRED: 'Истёкшие',
}

export default function Invitations() {
    const [incoming, setIncoming] = useState(true)
    const [status, setStatus] = useState('PENDING')
    const [params, setParams] = useSearchParams()
    const id = Number(params.get('id')) || undefined
    function setId(next?: number) {
        setParams(next ? { id: String(next) } : {}, { replace: true })
    }
    const direction = incoming ? 'incoming' : 'outgoing'
    const list = useRead<Invitation[]>('/invitations?direction=' + direction + '&status=' + status, 20000)
    const [notice, setNotice] = useState('')
    function close(message = '') {
        setId(undefined)
        setNotice(message)
    }
    return (
        <>
            <h1>Приглашения и отклики</h1>
            <div className="cg-between cg-form">
                <div className="cg-tabs">
                    <button
                        aria-pressed={incoming}
                        onClick={() => {
                            setIncoming(true)
                            setNotice('')
                        }}
                    >
                        Входящие
                    </button>
                    <button
                        aria-pressed={!incoming}
                        onClick={() => {
                            setIncoming(false)
                            setNotice('')
                        }}
                    >
                        Исходящие
                    </button>
                </div>
                <select
                    aria-label="Статус заявки"
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value)
                        setNotice('')
                    }}
                >
                    {Object.entries(states).map(([k, v]) => (
                        <option key={k} value={k}>
                            {v}
                        </option>
                    ))}
                </select>
            </div>
            {notice && <span role="status">{notice}</span>}
            <ErrorLine error={list.error} />
            {list.isPending && <p>Загружаем заявки…</p>}
            {list.data?.length === 0 && (
                <Empty>
                    Заявок с таким статусом пока нет
                    <Link to={ROUTES.feed} className="cg-link">
                        В ленту целей →
                    </Link>
                </Empty>
            )}
            {list.data?.map((i) => (
                <article className="cg-card cg-between" key={i.id}>
                    <div className="cg-stack">
                        <div className="cg-row">
                            <span className="cg-chip">{i.kind === 'INVITE' ? 'Приглашение' : 'Отклик'}</span>
                            <UserLink user={incoming ? i.from : i.to} />
                        </div>
                        <h2>{i.goal.title}</h2>
                        {i.message && <p>{i.message}</p>}
                        <span className="cg-muted">
                            {rubles(i.goal.depositAmount)}{' '}
                            {i.status === 'PENDING' && ' · Ответ до ' + when(i.expiresAt)}
                        </span>
                    </div>
                    <button className="cg-btn ghost" onClick={() => setId(i.id)}>
                        Подробнее
                    </button>
                </article>
            ))}
            {id && (
                <Modal title="Условия участия" onClose={() => close()}>
                    <Decision id={id} incoming={incoming} close={close} />
                </Modal>
            )}
        </>
    )
}

function Decision({
    id,
    incoming,
    close,
}: {
    id: number
    incoming: boolean
    close: (message: string) => void
}) {
    const path = '/invitations/' + id
    const result = useRead<Invitation>(path)
    const action = useAction<Pact>()
    const navigate = useNavigate()
    const [reason, setReason] = useState('')
    const i = result.data
    if (!i) return result.error ? <ErrorLine error={result.error} /> : <p>Загрузка…</p>
    const g = i.goal
    return (
        <div className="cg-stack cg-form">
            <UserLink user={incoming ? i.from : i.to} />
            <h2>{g.title}</h2>
            <p>{g.description}</p>
            <p>Срок · {when(g.deadline)}</p>
            <p>
                Залог с участника · <strong>{rubles(g.depositAmount)}</strong>
            </p>
            <p>
                Фонд · {g.charity.name} · До {g.participantLimit} участников
            </p>
            {g.milestones.map((m) => (
                <span key={m.id}>
                    {m.title} · {when(m.deadline)}
                </span>
            ))}
            {i.message && <p className="cg-note">{i.message}</p>}
            {i.status === 'PENDING' &&
                (incoming ? (
                    <>
                        <label>
                            Причина отказа, если есть
                            <textarea
                                maxLength={500}
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                            />
                        </label>
                        <div className="cg-row">
                            <button
                                className="cg-btn"
                                disabled={action.isPending}
                                onClick={() =>
                                    action.mutate(
                                        { path: path + '/accept' },
                                        { onSuccess: (p) => navigate(ROUTES.pact(p.id)) },
                                    )
                                }
                            >
                                Принять
                            </button>
                            <button
                                className="cg-btn ghost"
                                disabled={action.isPending}
                                onClick={() =>
                                    action.mutate(
                                        { path: path + '/decline', body: { reason } },
                                        { onSuccess: () => close('Заявка отклонена') },
                                    )
                                }
                            >
                                Отклонить
                            </button>
                        </div>
                    </>
                ) : (
                    <button
                        className="cg-btn ghost"
                        disabled={action.isPending}
                        onClick={() =>
                            action.mutate(
                                { path: path + '/cancel' },
                                { onSuccess: () => close('Заявка отозвана') },
                            )
                        }
                    >
                        Отозвать
                    </button>
                ))}
            {i.status === 'ACCEPTED' && (
                <Link className="cg-btn" to={ROUTES.pact(i.pactId)}>
                    Перейти к пакту
                </Link>
            )}
            <ErrorLine error={action.error} />
        </div>
    )
}
