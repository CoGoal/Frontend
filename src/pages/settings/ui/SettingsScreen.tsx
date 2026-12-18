import { useNavigate } from 'react-router-dom'
import { ProfileGate } from '../../../widgets/profile-gate'
import { ROUTES } from '../../../shared/config/routes'
import SettingsPage from './SettingsPage'

export default function SettingsScreen() {
    const navigate = useNavigate()

    return (
        <ProfileGate>
        {(profile) => (
            <SettingsPage
            profile={profile}
            onLoggedOut={() => navigate(ROUTES.login, { replace: true })}
            />
        )}
        </ProfileGate>
    )
}