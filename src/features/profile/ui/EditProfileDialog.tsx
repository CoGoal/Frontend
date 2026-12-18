import { useId, useRef, useState, type SubmitEvent } from 'react'
import { CloudUpload } from 'lucide-react'
import { parseServerError } from '../../../shared/api/errors'
import { AVATAR_MAX_MB, AVATAR_TYPES, LIMITS } from '../../../shared/config/limits'
import { EDIT_DIALOG_TEXTS as T } from '../../../shared/config/texts'
import { USERNAME_RE } from '../../../shared/lib/validators'
import auth from '../../../shared/ui/auth.module.css'
import Avatar from '../../../shared/ui/Avatar'
import Modal from '../../../shared/ui/Modal'
import { useAccount, useChangeUsername, useUpdateProfile } from '../api'
import { uploadAvatar } from '../api/uploadAvatar'
import type { Profile } from '../model/types'
import ChangePasswordDialog from './ChangePasswordDialog'
import ChangeEmailDialog from './ChangeEmailDialog'
import styles from './EditProfileDialog.module.css'

type Errors = Partial<Record<string, string>>

interface EditProfileDialogProps {
    profile: Profile
    onClose: () => void
    // Всё сохранено: родитель закрывает окно и показывает сообщение
    onSaved: () => void
}

export default function EditProfileDialog({ profile, onClose, onSaved }: EditProfileDialogProps) {
    const uid = useId()
    const fileInput = useRef<HTMLInputElement>(null)

    const account = useAccount()
    const update = useUpdateProfile()
    const usernameChange = useChangeUsername()

    const [name, setName] = useState(profile.name ?? '')
    const [username, setUsername] = useState(profile.username ?? '')
    const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatarUrl || null)
    const [preview, setPreview] = useState<string | null>(null)
    const [uploading, setUploading] = useState(false)
    const [photoError, setPhotoError] = useState<string | undefined>()
    const [errors, setErrors] = useState<Errors>({})
    const [saving, setSaving] = useState(false)
    const [emailDialogOpen, setEmailDialogOpen] = useState(false)
    const [passwordDialogOpen, setPasswordDialogOpen] = useState(false)

    const currentEmail = account.data?.email ?? ''
    const shownPhoto = preview ?? (avatarUrl && /^https?:\/\//i.test(avatarUrl) ? avatarUrl : null)

    async function handleFile(file: File | undefined) {
        if (!file) return
        setPhotoError(undefined)

        if (!AVATAR_TYPES.includes(file.type)) {
            setPhotoError(T.photoType)
            return
        }
        if (file.size > AVATAR_MAX_MB * 1024 * 1024) {
            setPhotoError(T.photoTooBig(AVATAR_MAX_MB))
            return
        }

        if (preview) URL.revokeObjectURL(preview)
        setPreview(URL.createObjectURL(file))
        setUploading(true)
        try {
            setAvatarUrl(await uploadAvatar(file))
        } catch {
            setPreview(null)
            setPhotoError(T.photoFailed)
        } finally {
            setUploading(false)
        }
    }

    function removePhoto() {
        if (preview) URL.revokeObjectURL(preview)
        setPreview(null)
        setAvatarUrl(null)
        setPhotoError(undefined)
    }

    // Выполняет один шаг сохранения. Если сервер отказал, показывает ошибку у нужного поля
    async function run(
        step: Promise<unknown>,
        fieldMap: Record<string, string>,
        codeMap?: Record<string, string>,
    ): Promise<boolean> {
        try {
            await step
            return true
        } catch (err) {
            setErrors(parseServerError(err, { fieldMap, codeMap, fallback: T.failed }))
            return false
        }
    }

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        if (saving || uploading) return

        const trimmed = name.trim()
        const login = username.trim().replace(/^@/, '')
        const next: Errors = {}
        if (!trimmed || trimmed.length > LIMITS.profileNameMax) next.name = T.nameInvalid
        if (!USERNAME_RE.test(login)) next.username = T.usernameInvalid
        if (avatarUrl && !/^https?:\/\/\S+$/i.test(avatarUrl)) next.avatar = 'Укажите ссылку http или https'
        setErrors(next)
        if (Object.keys(next).length > 0) return

        setSaving(true)
        try {
            const profileChanged =
                trimmed !== (profile.name ?? '') || avatarUrl !== (profile.avatarUrl || null)
            if (profileChanged) {
                const ok = await run(update.mutateAsync({ name: trimmed, avatarUrl }), {
                    name: 'name',
                    avatarUrl: 'avatar',
                })
                if (!ok) return
            }

            if (login !== profile.username) {
                const ok = await run(
                    usernameChange.mutateAsync(login),
                    { username: 'username' },
                    { USERNAME_TAKEN: 'username' },
                )
                if (!ok) return
            }

            onSaved()
        } finally {
            setSaving(false)
        }
    }

    return (
        <Modal title={T.title} onClose={onClose}>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <p className={styles.subtitle}>{T.subtitle}</p>

                <div className={styles.photo}>
                    <Avatar url={shownPhoto} size={80} />
                    <div className={styles.photoSide}>
                        {import.meta.env.VITE_FILE_UPLOAD_ENABLED === 'true' ? (
                            <>
                                <input
                                    ref={fileInput}
                                    type="file"
                                    hidden
                                    accept={AVATAR_TYPES.join(',')}
                                    onChange={(e) => {
                                        void handleFile(e.target.files?.[0])
                                        e.target.value = ''
                                    }}
                                />
                                <button
                                    type="button"
                                    className={styles.photoButton}
                                    disabled={uploading}
                                    onClick={() => fileInput.current?.click()}
                                >
                                    <CloudUpload size={18} strokeWidth={1.75} aria-hidden="true" />
                                    {uploading ? T.photoUploading : T.changePhoto}
                                </button>
                                <span className={styles.photoHint}>{T.photoHint}</span>
                            </>
                        ) : (
                            <label className={auth.label}>
                                Ссылка на фото
                                <input
                                    className={auth.input}
                                    type="url"
                                    placeholder="https://…"
                                    maxLength={LIMITS.avatarUrlMax}
                                    value={avatarUrl ?? ''}
                                    onChange={(e) => setAvatarUrl(e.target.value.trim() || null)}
                                />
                            </label>
                        )}
                        {shownPhoto && (
                            <button type="button" className={styles.removePhoto} onClick={removePhoto}>
                                {T.removePhoto}
                            </button>
                        )}
                        {(photoError || errors.avatar) && (
                            <span className={auth.errorText} role="alert">
                                {photoError ?? errors.avatar}
                            </span>
                        )}
                    </div>
                </div>

                <div className={auth.field}>
                    <label className={auth.label} htmlFor={`${uid}-name`}>
                        {T.nameLabel}
                    </label>
                    <input
                        id={`${uid}-name`}
                        className={`${auth.input} ${errors.name ? auth.inputError : ''}`}
                        placeholder={T.namePlaceholder}
                        maxLength={LIMITS.profileNameMax}
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        aria-invalid={Boolean(errors.name)}
                    />
                    {errors.name && <span className={auth.errorText}>{errors.name}</span>}
                </div>

                <div className={auth.field}>
                    <label className={auth.label} htmlFor={`${uid}-username`}>
                        {T.usernameLabel}
                    </label>
                    <input
                        id={`${uid}-username`}
                        className={`${auth.input} ${errors.username ? auth.inputError : ''}`}
                        placeholder={T.usernamePlaceholder}
                        maxLength={LIMITS.profileUsernameMax + 1}
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        aria-invalid={Boolean(errors.username)}
                    />
                    {errors.username ? (
                        <span className={auth.errorText}>{errors.username}</span>
                    ) : (
                        <span className={styles.hint}>{T.usernameHint}</span>
                    )}
                </div>

                <div className={auth.field}>
                    <span className={auth.label}>{T.emailLabel}</span>
                    <div className={styles.emailRow}>
                        <span className={styles.emailValue}>{currentEmail}</span>
                        <button
                            type="button"
                            className={styles.emailButton}
                            onClick={() => setEmailDialogOpen(true)}
                        >
                            {T.emailChange}
                        </button>
                    </div>
                    <span className={styles.confirmed}>{T.emailConfirmed}</span>
                </div>

                <div className={auth.field}>
                    <span className={auth.label}>{T.password}</span>
                    <div className={styles.emailRow}>
                        <span className={styles.emailValue}>{T.passwordMask}</span>
                        <button
                            type="button"
                            className={styles.emailButton}
                            onClick={() => setPasswordDialogOpen(true)}
                        >
                            {T.emailChange}
                        </button>
                    </div>
                </div>

                {errors.form && (
                    <div className={auth.formError} role="alert">
                        {errors.form}
                    </div>
                )}

                <div className={styles.actions}>
                    <button type="button" className={styles.cancel} onClick={onClose}>
                        {T.cancel}
                    </button>
                    <button type="submit" className={styles.save} disabled={saving || uploading}>
                        {saving ? T.saving : T.save}
                    </button>
                </div>
            </form>

            {emailDialogOpen && (
                <ChangeEmailDialog
                    currentEmail={currentEmail}
                    onClose={() => setEmailDialogOpen(false)}
                    onBackToProfile={onClose}
                />
            )}
            {passwordDialogOpen && <ChangePasswordDialog onClose={() => setPasswordDialogOpen(false)} />}
        </Modal>
    )
}
