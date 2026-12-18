import { moneyInput } from '../../../shared/lib/money'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../../shared/config/routes'
import { useRef, useState, type ReactNode, type SubmitEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { parseServerError, type FormErrors } from '../../../shared/api/errors'
import { LIMITS } from '../../../shared/config/limits'
import { CREATE_GOAL_TEXTS as T } from '../../../shared/config/texts'
import { USERNAME_RE } from '../../../shared/lib/validators'
import auth from '../../../shared/ui/auth.module.css'
import { useCreateGoal } from '../api/useCreateGoal'
import { endOfDayIso, isFutureDate, todayInputValue } from '../model/dates'
import type { Category, Charity, CreateGoalBody } from '../model/types'
import styles from './CreateGoalForm.module.css'

// Поля формы. Категория и фонд хранятся текстом, потому что их отдаёт выпадающий список
interface FormValues {
    title: string
    description: string
    categoryId: string
    deadline: string
    deposit: string
    charityId: string
    limit: string
    invite: string
}

const EMPTY_VALUES: FormValues = {
    title: '',
    description: '',
    categoryId: '',
    deadline: '',
    deposit: '',
    charityId: '',
    limit: '2',
    invite: '',
}

// Одна строка в списке этапов. key нужен, чтобы строки не путались при удалении
interface MilestoneRow {
    key: number
    title: string
    deadline: string
}

interface MilestoneErrors {
    title?: string
    deadline?: string
}

// Как поля из ответа сервера соответствуют полям нашей формы
const ERROR_OPTIONS = {
    fieldMap: {
        title: 'title',
        description: 'description',
        categoryId: 'categoryId',
        deadline: 'deadline',
        depositAmount: 'deposit',
        charityId: 'charityId',
        inviteUsername: 'invite',
    },
    fallback: T.failed,
}

// Username можно ввести и с @, и без
const cleanInvite = (value: string) => value.trim().replace(/^@/, '')

// Проверка полей до отправки на сервер
function validate(values: FormValues, milestones: MilestoneRow[]) {
    const errors: FormErrors = {}
    const milestoneErrors: Record<number, MilestoneErrors> = {}

    const title = values.title.trim()
    if (!title) errors.title = T.titleRequired
    else if (title.length > LIMITS.goalTitleMax) errors.title = T.titleTooLong

    if (values.description.trim().length > LIMITS.goalDescriptionMax) {
        errors.description = T.descriptionTooLong
    }
    if (!values.categoryId) errors.categoryId = T.categoryRequired

    if (!values.deadline) errors.deadline = T.deadlineRequired
    else if (!isFutureDate(values.deadline)) errors.deadline = T.deadlineInPast

    if (!moneyInput(values.deposit)) errors.deposit = T.depositInvalid

    if (!values.charityId) errors.charityId = T.charityRequired

    const invite = cleanInvite(values.invite)
    if (invite && !USERNAME_RE.test(invite)) errors.invite = T.inviteInvalid

    for (const row of milestones) {
        const found: MilestoneErrors = {}
        if (!row.title.trim()) found.title = T.milestoneTitleRequired
        else if (row.title.trim().length > LIMITS.goalTitleMax) found.title = T.titleTooLong

        if (!row.deadline) found.deadline = T.milestoneDeadlineRequired
        else if (values.deadline && row.deadline > values.deadline) found.deadline = T.milestoneAfterGoal

        if (found.title || found.deadline) milestoneErrors[row.key] = found
    }

    return { errors, milestoneErrors }
}

// Свойства, общие для всех полей: номер, название и пометка «здесь ошибка»
function fieldProps(id: string, error?: string) {
    return {
        id,
        name: id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? `${id}-error` : undefined,
    }
}

const inputClass = (error?: string) => `${auth.input} ${error ? auth.inputError : ''}`

interface FieldProps {
    id: string
    label: string
    error?: string
    hint?: string
    children: ReactNode
}

// Одно поле: подпись сверху, потом поле, под ним ошибка или подсказка
function Field({ id, label, error, hint, children }: FieldProps) {
    return (
        <div className={auth.field}>
            <label className={auth.label} htmlFor={id}>
                {label}
            </label>
            {children}
            {error ? (
                <span className={auth.errorText} id={`${id}-error`}>
                    {error}
                </span>
            ) : (
                hint && <span className={styles.hint}>{hint}</span>
            )}
        </div>
    )
}

interface CreateGoalFormProps {
    inviteUsername?: string
    categories: Category[]
    charities: Charity[]
    onClose: () => void
}

export default function CreateGoalForm({
    categories,
    charities,
    onClose,
    inviteUsername,
}: CreateGoalFormProps) {
    const create = useCreateGoal()
    const nextKey = useRef(1)
    const [values, setValues] = useState<FormValues>({ ...EMPTY_VALUES, invite: inviteUsername ?? '' })
    const [milestones, setMilestones] = useState<MilestoneRow[]>([])
    const [errors, setErrors] = useState<FormErrors>({})
    const [milestoneErrors, setMilestoneErrors] = useState<Partial<Record<number, MilestoneErrors>>>({})

    const today = todayInputValue()

    function change(field: keyof FormValues, value: string) {
        setValues((prev) => ({ ...prev, [field]: value }))
        setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }))
    }

    function addMilestone() {
        setMilestones((prev) => [...prev, { key: nextKey.current++, title: '', deadline: '' }])
    }

    function removeMilestone(key: number) {
        setMilestones((prev) => prev.filter((row) => row.key !== key))
        setMilestoneErrors((prev) => ({ ...prev, [key]: undefined }))
    }

    function changeMilestone(key: number, patch: Partial<Omit<MilestoneRow, 'key'>>) {
        setMilestones((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)))
        setMilestoneErrors((prev) => ({ ...prev, [key]: undefined }))
        setErrors((prev) => ({ ...prev, form: undefined }))
    }

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()

        const found = validate(values, milestones)
        setErrors(found.errors)
        setMilestoneErrors(found.milestoneErrors)
        if (Object.keys(found.errors).length > 0 || Object.keys(found.milestoneErrors).length > 0) return

        const body: CreateGoalBody = {
            title: values.title.trim(),
            categoryId: Number(values.categoryId),
            deadline: endOfDayIso(values.deadline),
            depositAmount: moneyInput(values.deposit)!,
            participantLimit: Number(values.limit),
            charityId: Number(values.charityId),
        }
        const description = values.description.trim()
        if (description) body.description = description
        if (milestones.length > 0) {
            body.milestones = milestones.map((row) => ({
                title: row.title.trim(),
                deadline: endOfDayIso(row.deadline),
            }))
        }
        const invite = cleanInvite(values.invite)
        if (invite) body.inviteUsername = invite

        create.mutate(body, {
            onError: (err) => setErrors(parseServerError(err, ERROR_OPTIONS)),
        })
    }

    if (create.data) {
        return (
            <div className={styles.success} role="status">
                <h3 className={styles.successTitle}>{T.successTitle}</h3>
                <p className={styles.successText}>{T.successText}</p>
                <Link className="cg-btn" to={ROUTES.pact(create.data.pactId)}>
                    Открыть пакт
                </Link>
                <button type="button" className="cg-link" onClick={onClose}>
                    {T.done}
                </button>
            </div>
        )
    }

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <Field id="create-goal-title" label={T.titleLabel} error={errors.title}>
                <input
                    {...fieldProps('create-goal-title', errors.title)}
                    type="text"
                    className={inputClass(errors.title)}
                    placeholder={T.titlePlaceholder}
                    maxLength={LIMITS.goalTitleMax}
                    value={values.title}
                    onChange={(e) => change('title', e.target.value)}
                />
            </Field>

            <Field id="create-goal-description" label={T.descriptionLabel} error={errors.description}>
                <textarea
                    {...fieldProps('create-goal-description', errors.description)}
                    className={`${inputClass(errors.description)} ${styles.textarea}`}
                    placeholder={T.descriptionPlaceholder}
                    maxLength={LIMITS.goalDescriptionMax}
                    value={values.description}
                    onChange={(e) => change('description', e.target.value)}
                />
            </Field>

            <div className={styles.twoCols}>
                <Field id="create-goal-category" label={T.categoryLabel} error={errors.categoryId}>
                    <select
                        {...fieldProps('create-goal-category', errors.categoryId)}
                        className={inputClass(errors.categoryId)}
                        value={values.categoryId}
                        onChange={(e) => change('categoryId', e.target.value)}
                    >
                        <option value="">{T.categoryPlaceholder}</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </Field>

                <Field id="create-goal-deadline" label={T.deadlineLabel} error={errors.deadline}>
                    <input
                        {...fieldProps('create-goal-deadline', errors.deadline)}
                        type="date"
                        className={inputClass(errors.deadline)}
                        min={today}
                        value={values.deadline}
                        onChange={(e) => change('deadline', e.target.value)}
                    />
                </Field>
            </div>

            <div className={styles.twoCols}>
                <Field id="create-goal-deposit" label={T.depositLabel} error={errors.deposit}>
                    <input
                        {...fieldProps('create-goal-deposit', errors.deposit)}
                        type="text"
                        inputMode="decimal"
                        maxLength={20}
                        className={inputClass(errors.deposit)}
                        placeholder={T.depositPlaceholder}
                        value={values.deposit}
                        onChange={(e) => change('deposit', e.target.value)}
                    />
                </Field>

                <Field
                    id="create-goal-charity"
                    label={T.charityLabel}
                    error={errors.charityId}
                    hint={T.charityHint}
                >
                    <select
                        {...fieldProps('create-goal-charity', errors.charityId)}
                        className={inputClass(errors.charityId)}
                        value={values.charityId}
                        onChange={(e) => change('charityId', e.target.value)}
                    >
                        <option value="">{T.charityPlaceholder}</option>
                        {charities.map((charity) => (
                            <option key={charity.id} value={charity.id}>
                                {charity.name}
                            </option>
                        ))}
                    </select>
                </Field>
            </div>

            <Field
                id="create-limit"
                label="Участников вместе с вами"
                hint="Когда все места заняты, набор закроется автоматически"
            >
                <select
                    id="create-limit"
                    className={inputClass()}
                    value={values.limit}
                    onChange={(e) => change('limit', e.target.value)}
                >
                    {[2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                            {n === 2 ? '2 · Вдвоём' : n}
                        </option>
                    ))}
                </select>
            </Field>
            <fieldset className={styles.milestones}>
                <legend className={styles.legend}>{T.milestonesTitle}</legend>
                <p className={styles.hint}>{T.milestonesHint}</p>

                {milestones.map((row, index) => {
                    const rowErrors = milestoneErrors[row.key]
                    const titleId = `create-goal-milestone-title-${row.key}`
                    const dateId = `create-goal-milestone-date-${row.key}`

                    return (
                        <div key={row.key} className={styles.milestoneRow}>
                            <div className={styles.milestoneField}>
                                <input
                                    {...fieldProps(titleId, rowErrors?.title)}
                                    type="text"
                                    className={inputClass(rowErrors?.title)}
                                    aria-label={`${T.milestoneTitleLabel} ${index + 1}`}
                                    placeholder={T.milestoneTitleLabel}
                                    maxLength={LIMITS.goalTitleMax}
                                    value={row.title}
                                    onChange={(e) => changeMilestone(row.key, { title: e.target.value })}
                                />
                                {rowErrors?.title && (
                                    <span className={auth.errorText} id={`${titleId}-error`}>
                                        {rowErrors.title}
                                    </span>
                                )}
                            </div>

                            <div className={styles.milestoneField}>
                                <input
                                    {...fieldProps(dateId, rowErrors?.deadline)}
                                    type="date"
                                    className={inputClass(rowErrors?.deadline)}
                                    aria-label={`${T.milestoneDeadlineLabel} ${index + 1}`}
                                    min={today}
                                    max={values.deadline || undefined}
                                    value={row.deadline}
                                    onChange={(e) => changeMilestone(row.key, { deadline: e.target.value })}
                                />
                                {rowErrors?.deadline && (
                                    <span className={auth.errorText} id={`${dateId}-error`}>
                                        {rowErrors.deadline}
                                    </span>
                                )}
                            </div>

                            <button
                                type="button"
                                className={styles.removeButton}
                                onClick={() => removeMilestone(row.key)}
                                aria-label={`${T.removeMilestone} ${index + 1}`}
                                title={T.removeMilestone}
                            >
                                <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
                            </button>
                        </div>
                    )
                })}

                <button type="button" className={styles.addButton} onClick={addMilestone}>
                    <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
                    {T.addMilestone}
                </button>
            </fieldset>

            <Field id="create-goal-invite" label={T.inviteLabel} error={errors.invite} hint={T.inviteHint}>
                <input
                    {...fieldProps('create-goal-invite', errors.invite)}
                    type="text"
                    className={inputClass(errors.invite)}
                    placeholder={T.invitePlaceholder}
                    autoComplete="off"
                    value={values.invite}
                    onChange={(e) => change('invite', e.target.value)}
                />
            </Field>

            {errors.form && (
                <div className={auth.formError} role="alert">
                    {errors.form}
                </div>
            )}

            <div className={styles.actions}>
                <button type="button" className={styles.cancelButton} onClick={onClose}>
                    {T.cancel}
                </button>
                <button type="submit" className={styles.submitButton} disabled={create.isPending}>
                    {create.isPending ? T.submitting : T.submit}
                </button>
            </div>
        </form>
    )
}
