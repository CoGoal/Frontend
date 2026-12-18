
import { useId, useState, type SubmitEvent } from 'react'
import { parseServerError } from '../../../shared/api/errors'
import { LIMITS } from '../../../shared/config/limits'
import { CHANGE_EMAIL_TEXTS as T } from '../../../shared/config/texts'
import { EMAIL_RE } from '../../../shared/lib/validators'
import auth from '../../../shared/ui/auth.module.css'
import Modal from '../../../shared/ui/Modal'
import ResultView from '../../../shared/ui/ResultView'
import { useEmailChange } from '../api'
import styles from './ChangeEmailDialog.module.css'

type Errors = Partial<Record<string, string>>

interface ChangeEmailDialogProps {
    currentEmail: string
    onClose: () => void
    onBackToProfile: () => void
}

export default function ChangeEmailDialog({
    currentEmail,
    onClose,
    onBackToProfile,
}: ChangeEmailDialogProps) {

    const uid = useId()
    const emailChange = useEmailChange()
    const [newEmail, setNewEmail] = useState('')
    const [password, setPassword] = useState('')
    const [errors, setErrors] = useState<Errors>({})
    const [sentTo, setSentTo] = useState<string | null>(null)
    const [resendMessage, setResendMessage] = useState<string | undefined>()

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        if (emailChange.isPending) return

        const address = newEmail.trim()
        const next: Errors = {}
        if (!EMAIL_RE.test(address)) next.newEmail = T.newInvalid
        if (!password) next.password = T.passwordRequired // Уберите эту строку, если пароль не нужен
        setErrors(next)
        if (Object.keys(next).length > 0) return

        emailChange.mutate(
        { newEmail: address, password },
        {
            onSuccess: () => setSentTo(address),
            onError: (err) =>
            setErrors(
                parseServerError(err, {
                fieldMap: { newEmail: 'newEmail', password: 'password' },
                codeMap: { EMAIL_TAKEN: 'newEmail', EMAIL_UNCHANGED: 'newEmail', INVALID_PASSWORD: 'password' },
                fallback: T.failed,
                }),
            ),
        },
        )
    }

      // Отправляет то же письмо ещё раз
    function resend() {
        if (!sentTo) return
        setResendMessage(undefined)
        emailChange.mutate(
        { newEmail: sentTo, password },
        {
            onSuccess: () => setResendMessage(T.resent),
            onError: (err) => setResendMessage(parseServerError(err, { fallback: T.failed }).form),
        },
        )
    }

    if (sentTo) {
        return (
        <Modal title={T.sentTitle} onClose={onClose} size="narrow" hideHeader>
            <ResultView
            kind="mail"
            title={T.sentTitle}
            text={T.sentText(sentTo)}
            note={T.sentNote}
            buttonText={T.backToProfile}
            onButton={onBackToProfile}
            link={{ text: emailChange.isPending ? T.resending : T.resend, onClick: resend, disabled: emailChange.isPending }}
            footnote={resendMessage}
            />
        </Modal>
        )
    }

    return (
        <Modal title={T.title} onClose={onClose}>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <p className={styles.subtitle}>{T.subtitle}</p>

            <div className={auth.field}>
            <label className={auth.label} htmlFor={`${uid}-current`}>{T.currentLabel}</label>
            <input id={`${uid}-current`} className={`${auth.input} ${styles.readonly}`} value={currentEmail} readOnly />
            </div>

            <div className={auth.field}>
            <label className={auth.label} htmlFor={`${uid}-new`}>{T.newLabel}</label>
            <input
                id={`${uid}-new`}
                type="email"
                className={`${auth.input} ${errors.newEmail ? auth.inputError : ''}`}
                placeholder={T.newPlaceholder}
                maxLength={LIMITS.profileEmailMax}
                autoComplete="email"
                value={newEmail}
                onChange={(e) => {
                setNewEmail(e.target.value)
                setErrors((prev) => ({ ...prev, newEmail: undefined, form: undefined }))
                }}
                aria-invalid={Boolean(errors.newEmail)}
            />
            {errors.newEmail && <span className={auth.errorText}>{errors.newEmail}</span>}
            </div>

            {/* Пароль нужен серверу для смены почты. Уберите весь этот блок, если он не нужен */}
            <div className={auth.field}>
            <label className={auth.label} htmlFor={`${uid}-password`}>{T.passwordLabel}</label>
            <input
                id={`${uid}-password`}
                type="password"
                className={`${auth.input} ${errors.password ? auth.inputError : ''}`}
                placeholder={T.passwordPlaceholder}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                setPassword(e.target.value)
                setErrors((prev) => ({ ...prev, password: undefined, form: undefined }))
                }}
                aria-invalid={Boolean(errors.password)}
            />
            {errors.password ? (
                <span className={auth.errorText}>{errors.password}</span>
            ) : (
                <span className={styles.hint}>{T.passwordHint}</span>
            )}
            </div>

            {errors.form && <div className={auth.formError} role="alert">{errors.form}</div>}

            <div className={styles.actions}>
            <button type="button" className={styles.cancel} onClick={onClose}>{T.cancel}</button>
            <button type="submit" className={styles.send} disabled={emailChange.isPending}>
                {emailChange.isPending ? T.sending : T.send}
            </button>
            </div>
        </form>
        </Modal>
    )
}