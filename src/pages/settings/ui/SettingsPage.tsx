import { Link } from 'react-router-dom'
import { MainLayout } from '../../../widgets/main-layout'
import { useLogout } from '../../../features/auth/api'
import { SupportSection } from '../../../features/support'
import { AccountTools } from '../../pacts/Screens'
import type { Profile } from '../../../features/profile/model/types'
import { parseServerError } from '../../../shared/api/errors'
import { ROUTES } from '../../../shared/config/routes'
import { SETTINGS_TEXTS as T } from '../../../shared/config/texts'
import auth from '../../../shared/ui/auth.module.css'
import styles from './SettingsPage.module.css'

interface SettingsPageProps {
    profile: Profile
    onLoggedOut: () => void
}

export default function SettingsPage({ profile, onLoggedOut }: SettingsPageProps) {
    const logout = useLogout()

    return (
        <MainLayout coins={profile.coins} activeItem="settings">
            <div className={styles.header}>
                <h1 className={styles.title}>{T.title}</h1>
                <p className={styles.subtitle}>{T.subtitle}</p>
            </div>

            <div className={styles.content}>
                <section className={styles.card}>
                    <h2 className={styles.cardTitle}>{T.accountTitle}</h2>

                    <dl className={styles.rows}>
                        <div className={styles.row}>
                            <dt>{T.emailLabel}</dt>
                            <dd>{profile.email}</dd>
                        </div>
                        <div className={styles.row}>
                            <dt>{T.usernameLabel}</dt>
                            <dd>@{profile.username}</dd>
                        </div>
                    </dl>

                    <p className={styles.hint}>{T.editProfileHint}</p>

                    <div className={styles.actions}>
                        <Link to={ROUTES.profileEdit} className={styles.primaryLink}>
                            {T.editProfile}
                        </Link>
                        <button
                            type="button"
                            className={styles.outlineButton}
                            disabled={logout.isPending}
                            onClick={() => logout.mutate(false, { onSuccess: onLoggedOut })}
                        >
                            {T.logout}
                        </button>
                    </div>

                    <button
                        type="button"
                        className={styles.textButton}
                        disabled={logout.isPending}
                        onClick={() => logout.mutate(true, { onSuccess: onLoggedOut })}
                    >
                        {T.logoutAll}
                    </button>

                    {logout.isError && (
                        <p className={auth.formError} role="alert">
                            {parseServerError(logout.error).form}
                        </p>
                    )}
                </section>

                <div className="cg-stack">
                    <AccountTools />
                    {import.meta.env.VITE_SUPPORT_ENABLED === 'true' && <SupportSection />}
                </div>
            </div>
        </MainLayout>
    )
}
