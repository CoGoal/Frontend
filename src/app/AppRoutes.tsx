import { Routes, Route, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../entities/session/model/authStore'
import { ROUTES } from '../shared/config/routes'
import ForgotPasswordPage from '../pages/forgot-password/ui/ForgotPasswordPage'
import LoginPage from '../pages/login/ui/LoginPage'
import RegisterPage from '../pages/register/ui/RegisterPage'
import ResetPasswordPage from '../pages/reset-password/ui/ResetPasswordPage'
import ConfirmEmailPage from '../pages/confirm-email/ui/ConfirmEmailPage'
import ProfilePreview from './ProfilePreview'
import GoalsPreview from './GoalsPreview'
import FeedPreview from './FeedPreview'
import SettingsPreview from './SettingsPreview'
import PactsPreview from './PactsPreview'
import PactDetailsPreview from './PactDetailsPreview'


export default function AppRoutes() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token')
    const notice = useAuthStore((s) => s.notice)

    function goToLogin() {
        navigate(ROUTES.login, { replace: true })
    }

    return (
        <Routes>
        <Route
            path={ROUTES.reset}
            element={<ResetPasswordPage token={token} onGoToLogin={goToLogin} onGoToForgot={() => navigate(ROUTES.forgot)} />}
        />
        <Route
            path={ROUTES.confirmEmail}
            element={<ConfirmEmailPage token={token} onGoToLogin={goToLogin} />}
        />
        <Route path={ROUTES.register} element={<RegisterPage onGoToLogin={goToLogin} />} />
        <Route path={ROUTES.forgot} element={<ForgotPasswordPage onGoToLogin={goToLogin} />} />

              {/* Только для разработки: показывает макеты без сервера!!!!!!!!!!!!!!!!!!!!!!!!!!!!! */}
            {import.meta.env.DEV && <Route path={ROUTES.preview} element={<ProfilePreview />} />}
            {import.meta.env.DEV && <Route path={ROUTES.previewGoals} element={<GoalsPreview />} />}
            {import.meta.env.DEV && <Route path={ROUTES.previewFeed} element={<FeedPreview />} />}
            {import.meta.env.DEV && <Route path={ROUTES.previewSettings} element={<SettingsPreview />} />}
            {import.meta.env.DEV && <Route path={ROUTES.previewPacts} element={<PactsPreview />} />}
            {import.meta.env.DEV && <Route path={ROUTES.previewPactRoute} element={<PactDetailsPreview />} />}

        <Route
            path="*"
            element={
            <LoginPage
                notice={notice}
                onGoToRegister={() => navigate(ROUTES.register)}
                onGoToForgot={() => navigate(ROUTES.forgot)}
            />
            }
        />
        </Routes>
    )
}