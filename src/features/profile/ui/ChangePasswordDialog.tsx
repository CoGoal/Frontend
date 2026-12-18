import { useId, useState, type SubmitEvent } from 'react'
import { parseServerError } from '../../../shared/api/errors'
import { CHANGE_PASSWORD_TEXTS as T } from '../../../shared/config/texts'
import { passwordError } from '../../../shared/lib/validators'
import auth from '../../../shared/ui/auth.module.css'
import Modal from '../../../shared/ui/Modal'
import ResultView from '../../../shared/ui/ResultView'
import { useChangePassword } from '../api'
import styles from './ChangeEmailDialog.module.css'

type Errors = Partial<Record<string, string>>

interface ChangePasswordDialogProps {
    onClose: () => void
}

export default function ChangePasswordDialog({ onClose }: ChangePasswordDialogProps) {
    const uid = useId()
    const change = useChangePassword()
    const [current, setCurrent] = useState('')
    const [next, setNext] = useState('')
    const [confirm, setConfirm] = useState('')
    const [errors, setErrors] = useState<Errors>({})
    const [done, setDone] = useState(false)

    // Убирает ошибку поля, когда его начинают исправлять
    const clear = (field: string) => setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }))

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        if (change.isPending) return

        const found: Errors = {}
        if (!current) found.currentPassword = T.currentRequired
        const newError = passwordError(next)
        if (newError) found.newPassword = newError
        if (next !== confirm) found.confirmPassword = T.mismatch
        setErrors(found)
        if (Object.keys(found).length > 0) return

        change.mutate(
        { currentPassword: current, newPassword: next },
        {
            onSuccess: () => setDone(true),
            onError: (err) =>
            setErrors(
                parseServerError(err, {
                fieldMap: { currentPassword: 'currentPassword', newPassword: 'newPassword' },
                codeMap: { INVALID_PASSWORD: 'currentPassword' },
                fallback: T.failed,
                }),
            ),
        },
        )
    }

    if (done) {
        return (
        <Modal title={T.doneTitle} onClose={onClose} size="narrow" hideHeader>
            <ResultView kind="success" title={T.doneTitle} text={T.doneText} buttonText={T.done} onButton={onClose} />
        </Modal>
        )
    }

    return (
        <Modal title={T.title} onClose={onClose}>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <p className={styles.subtitle}>{T.subtitle}</p>

            <div className={auth.field}>
            <label className={auth.label} htmlFor={`${uid}-current`}>{T.currentLabel}</label>
            <input
                id={`${uid}-current`}
                type="password"
                className={`${auth.input} ${errors.currentPassword ? auth.inputError : ''}`}
                placeholder={T.currentPlaceholder}
                autoComplete="current-password"
                value={current}
                onChange={(e) => {
                setCurrent(e.target.value)
                clear('currentPassword')
                }}
                aria-invalid={Boolean(errors.currentPassword)}
            />
            {errors.currentPassword && <span className={auth.errorText}>{errors.currentPassword}</span>}
            </div>

            <div className={auth.field}>
            <label className={auth.label} htmlFor={`${uid}-new`}>{T.newLabel}</label>
            <input
                id={`${uid}-new`}
                type="password"
                className={`${auth.input} ${errors.newPassword ? auth.inputError : ''}`}
                placeholder={T.newPlaceholder}
                autoComplete="new-password"
                value={next}
                onChange={(e) => {
                setNext(e.target.value)
                clear('newPassword')
                }}
                aria-invalid={Boolean(errors.newPassword)}
            />
            {errors.newPassword && <span className={auth.errorText}>{errors.newPassword}</span>}
            </div>

            <div className={auth.field}>
            <label className={auth.label} htmlFor={`${uid}-confirm`}>{T.confirmLabel}</label>
            <input
                id={`${uid}-confirm`}
                type="password"
                className={`${auth.input} ${errors.confirmPassword ? auth.inputError : ''}`}
                placeholder={T.confirmPlaceholder}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => {
                setConfirm(e.target.value)
                clear('confirmPassword')
                }}
                aria-invalid={Boolean(errors.confirmPassword)}
            />
            {errors.confirmPassword ? (
                <span className={auth.errorText}>{errors.confirmPassword}</span>
            ) : (
                <span className={styles.hint}>{T.hint}</span>
            )}
            </div>

            {errors.form && <div className={auth.formError} role="alert">{errors.form}</div>}

            <div className={styles.actions}>
            <button type="button" className={styles.cancel} onClick={onClose}>{T.cancel}</button>
            <button type="submit" className={styles.send} disabled={change.isPending}>
                {change.isPending ? T.saving : T.save}
            </button>
            </div>
        </form>
        </Modal>
    )
}