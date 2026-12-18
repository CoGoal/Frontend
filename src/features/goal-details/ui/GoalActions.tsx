import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { GoalDetails, Milestone } from '../../../entities/goal'
import { ROUTES } from '../../../shared/config/routes'
import { moneyInput } from '../../../shared/lib/money'
import { useAction, useRead } from '../../pacts/api'
import type { Invitation } from '../../pacts/types'
import { ErrorLine } from '../../pacts/Shared'
import { useProfile } from '../../profile/api'
import { useCategories, useCharities } from '../../create-goal/api/useDictionaries'

type Props = {
    goal: GoalDetails
    onClose: () => void
    onDeleted?: () => void
    inPact?: boolean
    focusAction?: boolean
    inviteUsername?: string
}

function localTime(value: string) {
    const d = new Date(value)
    return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

function Editor({ goal, stage, onClose }: Props & { stage?: Milestone | null }) {
    const action = useAction()
    const categories = useCategories()
    const charities = useCharities()
    const editingGoal = stage === undefined
    const item = editingGoal ? goal : stage
    const [error, setError] = useState('')
    function save(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const value = (key: string) => String(data.get(key) ?? '').trim()
        const deadline = new Date(value('deadline')).toISOString()
        const depositAmount = moneyInput(value('amount'))
        if (!value('title')) return setError('Введите название')
        if (editingGoal && !depositAmount)
            return setError('Укажите положительную сумму с точностью до копеек')
        setError('')
        const path = '/goals/' + goal.id + (editingGoal ? '' : '/milestones' + (stage ? '/' + stage.id : ''))
        const body = {
            title: value('title'),
            description: value('description'),
            deadline: item && value('deadline') === localTime(item.deadline) ? item.deadline : deadline,
            ...(editingGoal
                ? {
                      categoryId: Number(value('category')),
                      charityId: Number(value('charity')),
                      depositAmount,
                  }
                : {}),
        }
        action.mutate({ path, method: item ? 'PATCH' : 'POST', body }, { onSuccess: onClose })
    }
    return (
        <form className="cg-stack cg-form" onSubmit={save}>
            <h3>{editingGoal ? 'Изменить цель' : stage ? 'Изменить этап' : 'Новый этап'}</h3>
            <label>
                Название
                <input name="title" required maxLength={200} defaultValue={item?.title} />
            </label>
            <label>
                Описание
                <textarea
                    name="description"
                    maxLength={editingGoal ? 5000 : 2000}
                    defaultValue={item?.description ?? ''}
                />
            </label>
            <label>
                Дедлайн
                <input
                    name="deadline"
                    type="datetime-local"
                    required
                    defaultValue={item ? localTime(item.deadline) : undefined}
                    max={editingGoal ? undefined : localTime(goal.deadline)}
                />
            </label>
            {editingGoal && (
                <>
                    <label>
                        Категория
                        <select
                            key={categories.data?.length}
                            required
                            name="category"
                            defaultValue={goal.category.id}
                        >
                            {categories.data?.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Залог с участника, ₽
                        <input required inputMode="decimal" name="amount" defaultValue={goal.depositAmount} />
                    </label>
                    <label>
                        Фонд
                        <select
                            key={charities.data?.length}
                            required
                            name="charity"
                            defaultValue={goal.charity.id}
                        >
                            {charities.data?.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <ErrorLine error={categories.error || charities.error} />
                </>
            )}
            {error && (
                <p role="alert" className="cg-error">
                    {error}
                </p>
            )}
            <ErrorLine error={action.error} />
            <div className="cg-row">
                <button className="cg-btn" disabled={action.isPending}>
                    Сохранить
                </button>
                <button className="cg-btn ghost" type="button" onClick={onClose}>
                    Отмена
                </button>
            </div>
        </form>
    )
}

function Join({ goal, focus }: { goal: GoalDetails; focus?: boolean }) {
    const requests = useRead<Invitation[]>('/invitations?direction=outgoing&status=PENDING')
    const action = useAction()
    const [text, setText] = useState('')
    const sent = requests.data?.find((i) => i.goal.id === goal.id)
    if (sent)
        return (
            <div className="cg-row">
                <span role="status">Отклик отправлен</span>
                <button
                    className="cg-btn ghost"
                    disabled={action.isPending}
                    onClick={() => action.mutate({ path: '/invitations/' + sent.id + '/cancel' })}
                >
                    Отозвать
                </button>
                <ErrorLine error={action.error} />
            </div>
        )
    return (
        <form
            className="cg-form cg-stack"
            onSubmit={(e) => {
                e.preventDefault()
                action.mutate({
                    path: '/goals/' + goal.id + '/join-requests',
                    body: { message: text.trim() },
                })
            }}
        >
            <label>
                Сообщение автору
                <textarea
                    autoFocus={focus}
                    maxLength={500}
                    placeholder="Расскажите, почему вам интересна цель"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
            </label>
            <button className="cg-btn" disabled={action.isPending || requests.isPending}>
                Отправить отклик
            </button>
            <ErrorLine error={action.error || requests.error} />
        </form>
    )
}

export default function GoalActions({
    goal,
    onClose,
    onDeleted,
    inPact,
    focusAction,
    inviteUsername,
}: Props) {
    const me = useProfile().data
    const action = useAction()
    const [edit, setEdit] = useState<'goal' | Milestone | null | false>(false)
    const [username, setUsername] = useState(inviteUsername ?? '')
    const [notice, setNotice] = useState('')
    const path = '/goals/' + goal.id
    if (!me) return null
    if (me.id !== goal.author.id)
        return goal.visibility === 'PUBLIC' && goal.status === 'ACTIVE' ? (
            <Join goal={goal} focus={focusAction} />
        ) : (
            <Link className="cg-btn" to={ROUTES.pact(goal.pactId)}>
                К пакту
            </Link>
        )
    if (edit !== false)
        return (
            <Editor goal={goal} stage={edit === 'goal' ? undefined : edit} onClose={() => setEdit(false)} />
        )
    return (
        <div className="cg-stack cg-form">
            <div className="cg-row">
                {!inPact && (
                    <Link className="cg-btn" to={ROUTES.pact(goal.pactId)}>
                        Открыть пакт
                    </Link>
                )}
                {goal.editable && (
                    <>
                        <button className="cg-btn ghost" onClick={() => setEdit('goal')}>
                            <Pencil size={15} />
                            Изменить
                        </button>
                        <button className="cg-btn ghost" onClick={() => setEdit(null)}>
                            <Plus size={16} />
                            Этап
                        </button>
                    </>
                )}
            </div>
            {goal.editable && goal.milestones.length > 0 && (
                <details>
                    <summary>Управление этапами</summary>
                    {goal.milestones.map((m) => (
                        <div className="cg-between" key={m.id}>
                            <button className="cg-link" onClick={() => setEdit(m)}>
                                <Pencil size={14} /> {m.title}
                            </button>
                            <button
                                className="cg-link danger"
                                disabled={action.isPending}
                                aria-label={'Удалить этап ' + m.title}
                                onClick={() =>
                                    confirm('Удалить этап «' + m.title + '»?') &&
                                    action.mutate({ path: path + '/milestones/' + m.id, method: 'DELETE' })
                                }
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                </details>
            )}
            {goal.status === 'ACTIVE' && goal.visibility !== 'IN_PACT' && (
                <>
                    <form
                        className="cg-row"
                        onSubmit={(e) => {
                            e.preventDefault()
                            setNotice('')
                            action.mutate(
                                {
                                    path: path + '/invitations',
                                    body: { username: username.trim().replace(/^@/, '') },
                                },
                                {
                                    onSuccess: () => {
                                        setNotice('Приглашение отправлено')
                                        setUsername('')
                                    },
                                },
                            )
                        }}
                    >
                        <input
                            autoFocus={focusAction}
                            className="cg-grow"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            aria-label="Логин напарника"
                            placeholder="@логин напарника"
                            maxLength={33}
                        />
                        <button className="cg-btn ghost" disabled={action.isPending}>
                            Пригласить
                        </button>
                    </form>
                    {goal.visibility === 'INVITE_PENDING' && (
                        <button
                            className="cg-link"
                            disabled={action.isPending}
                            onClick={() =>
                                action.mutate(
                                    { path: path + '/publish' },
                                    { onSuccess: () => setNotice('Цель опубликована') },
                                )
                            }
                        >
                            Вернуть в ленту после отказа или отмены
                        </button>
                    )}
                </>
            )}
            {(goal.editable || goal.status !== 'ACTIVE') && (
                <button
                    className="cg-link danger"
                    disabled={action.isPending}
                    onClick={() =>
                        confirm('Удалить цель «' + goal.title + '»?') &&
                        action.mutate({ path, method: 'DELETE' }, { onSuccess: onDeleted ?? onClose })
                    }
                >
                    Удалить цель
                </button>
            )}
            {notice && <span role="status">{notice}</span>}
            <ErrorLine error={action.error} />
        </div>
    )
}
