import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Calendar, Heart, MessageCircle, Wallet } from 'lucide-react'
import { useAction, useRead } from '../../features/pacts/api'
import { ErrorLine, UserLink } from '../../features/pacts/Shared'
import type { Deposit, Pact, Member } from '../../features/pacts/types'
import { GoalDetailsDialog } from '../../features/goal-details'
import { rubles } from '../../shared/lib/money'
import { ROUTES } from '../../shared/config/routes'
import { statusText, when } from './format'
import Chat from './Chat'
import Reports from './Reports'

const progress = { ACTIVE: 'Участвует', FAILED: 'Условия нарушены', LEFT: 'Вышел', COMPLETED: 'Выполнено' }

function Terms({ pact, me }: { pact: Pact; me: Member }) {
    const { goal: g, status, termination: t } = pact
    const path = '/pacts/' + pact.id
    const deposit = useRead<Deposit>(path + '/deposits/me', 20000, Boolean(me.depositStatusLabel))
    const action = useAction()
    const voted = t.votedParticipantIds.includes(me.participantId)
    return (
        <aside className="cg-stack">
            <section className="cg-card cg-stack">
                <h2>Условия пакта</h2>
                <span className="cg-row">
                    <Calendar size={17} />
                    {when(g.deadline)}
                </span>
                <span className="cg-row">
                    <Wallet size={17} />
                    Залог · {rubles(g.depositAmount)}
                </span>
                <span className="cg-row">
                    <Heart size={17} />
                    {g.charity.name}
                </span>
                <div className="cg-note">
                    Награда за общий успех · {pact.financialTerms.rewardCoins} монет
                </div>
                {deposit.data && (
                    <div>
                        <strong>Мой залог · {deposit.data.statusLabel}</strong>
                        {status === 'AWAITING_DEPOSITS' && (
                            <p className="cg-muted">
                                Пакт начнётся после оплаты всеми участниками. Оплата в этой версии недоступна.
                            </p>
                        )}
                    </div>
                )}
                <ErrorLine error={deposit.error} />
            </section>
            <section className="cg-card cg-stack">
                <h2>
                    Участники · {pact.participants.length} из {g.participantLimit}
                </h2>
                {pact.participants.map((m) => (
                    <div key={m.participantId}>
                        <div className="cg-between">
                            <UserLink user={m.user} />
                            {m.isAuthor && <small>Автор</small>}
                        </div>
                        <p className="cg-muted">
                            {progress[m.status]}
                            {m.depositStatusLabel && ' · ' + m.depositStatusLabel}
                        </p>
                        {g.milestones.length > 0 && (
                            <progress
                                aria-label={'Прогресс ' + m.user.username}
                                value={m.completedMilestones}
                                max={g.milestones.length}
                            />
                        )}
                    </div>
                ))}
                {status === 'FORMING' && me.isAuthor && (
                    <>
                        <Link to={ROUTES.inbox} className="cg-link">
                            Входящие заявки →
                        </Link>
                        {pact.participants.length > 1 && (
                            <button
                                className="cg-btn"
                                disabled={action.isPending}
                                onClick={() =>
                                    confirm('Завершить набор? Заявки без ответа будут отклонены.') &&
                                    action.mutate({ path: path + '/close-recruitment' })
                                }
                            >
                                Завершить набор
                            </button>
                        )}
                    </>
                )}
                {status === 'ACTIVE' && (
                    <div className="cg-stack">
                        <h3>
                            Расторжение · {t.votedParticipantIds.length} из {t.requiredVotes}
                        </h3>
                        {t.canTerminate ? (
                            <button
                                className="cg-btn ghost"
                                disabled={action.isPending}
                                onClick={() => {
                                    if (
                                        voted ||
                                        confirm(
                                            'Проголосовать за расторжение? Согласие всех участников закроет пакт.',
                                        )
                                    )
                                        action.mutate({
                                            path: path + '/termination-votes',
                                            method: voted ? 'DELETE' : 'POST',
                                        })
                                }}
                            >
                                {voted ? 'Отозвать голос' : 'Проголосовать за расторжение'}
                            </button>
                        ) : (
                            <p className="cg-muted">Срок истёк или есть нарушения. Расторжение недоступно.</p>
                        )}
                    </div>
                )}
                <ErrorLine error={action.error} />
            </section>
        </aside>
    )
}

export default function PactView({ pact }: { pact: Pact }) {
    const [section, setSection] = useState('goal')
    const [details, setDetails] = useState(false)
    const navigate = useNavigate()
    const me = pact.participants.find((m) => m.participantId === pact.myParticipantId)!
    const g = pact.goal
    return (
        <>
            <div className="cg-between">
                <h1>{g.title}</h1>
                <span className="cg-chip accent">{statusText[pact.status]}</span>
            </div>
            <div className="cg-columns">
                <div className="cg-stack">
                    <nav className="cg-tabs" aria-label="Разделы пакта">
                        <button aria-pressed={section === 'goal'} onClick={() => setSection('goal')}>
                            Цель и этапы
                        </button>
                        <button aria-pressed={section === 'reports'} onClick={() => setSection('reports')}>
                            Отчёты
                        </button>
                        <button aria-pressed={section === 'chat'} onClick={() => setSection('chat')}>
                            <MessageCircle size={15} />
                            Чат
                        </button>
                    </nav>
                    {section === 'goal' && (
                        <section className="cg-card cg-stack">
                            <div className="cg-between">
                                <span className="cg-chip">{g.category.name}</span>
                                {pact.status === 'FORMING' && me.isAuthor && (
                                    <button className="cg-link" onClick={() => setDetails(true)}>
                                        {g.editable ? 'Управление целью' : 'Пригласить напарника'}
                                    </button>
                                )}
                            </div>
                            {g.description && <p>{g.description}</p>}
                            <h2>{g.milestones.length ? 'Мои этапы' : 'Цель без этапов'}</h2>
                            {!g.milestones.length && (
                                <p className="cg-muted">Каждый участник сдаёт один отчёт по всей цели.</p>
                            )}
                            {g.milestones.map((m, i) => (
                                <div className="cg-between cg-stage" key={m.id}>
                                    <span className="cg-count">{i + 1}</span>
                                    <div className="cg-grow">
                                        <strong>{m.title}</strong>
                                        <p>{m.description}</p>
                                        <small>{when(m.deadline)}</small>
                                    </div>
                                    <span className="cg-chip">
                                        {
                                            {
                                                PENDING: 'Ожидает',
                                                IN_PROGRESS: 'В работе',
                                                COMPLETED: 'Готово',
                                                FAILED: 'Не выполнен',
                                            }[m.status]
                                        }
                                    </span>
                                </div>
                            ))}
                            {pact.status === 'ACTIVE' && (
                                <button className="cg-btn" onClick={() => setSection('reports')}>
                                    Перейти к отчётам
                                </button>
                            )}
                            {pact.status === 'FORMING' && (
                                <div className="cg-note">
                                    {pact.participants.length === 1 ? 'Ищем напарника' : 'Набор открыт'} ·{' '}
                                    {g.visibility === 'PUBLIC'
                                        ? 'Цель видна в ленте'
                                        : 'Цель скрыта из ленты'}
                                </div>
                            )}
                        </section>
                    )}
                    {section === 'reports' && <Reports pact={pact} me={me} />}
                    {section === 'chat' && <Chat pactId={pact.id} userId={me.user.id} />}
                </div>
                <Terms pact={pact} me={me} />
            </div>
            {details && (
                <GoalDetailsDialog
                    goalId={g.id}
                    onClose={() => setDetails(false)}
                    onDeleted={() => navigate(ROUTES.goals)}
                    inPact
                />
            )}
        </>
    )
}
