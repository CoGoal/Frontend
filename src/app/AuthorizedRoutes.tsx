import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES } from '../shared/config/routes'
import EditProfileScreen from '../pages/profile/ui/EditProfileScreen'
import FeedScreen from '../pages/feed/ui/FeedScreen'
import GoalsScreen from '../pages/goals/ui/GoalsScreen'
import ProfileScreen from '../pages/profile/ui/ProfileScreen'
import SettingsScreen from '../pages/settings/ui/SettingsScreen'
import PactsScreen from '../pages/pacts/ui/PactsScreen'
import PactDetailsScreen from '../pages/pact-details/ui/PactDetailsScreen'

export default function AuthorizedRoutes() {
    return (
        <Routes>
        <Route path={ROUTES.pacts} element={<PactsScreen />} />
        <Route path={ROUTES.pactRoute} element={<PactDetailsScreen />} />
        <Route path={ROUTES.feed} element={<FeedScreen />} />
        <Route path={ROUTES.goals} element={<GoalsScreen />} />
        <Route path={ROUTES.profile} element={<ProfileScreen />} />
        <Route path={ROUTES.settings} element={<SettingsScreen />} />
        {/* Любой другой адрес ведёт на главную, то есть в ленту */}
        <Route path="*" element={<Navigate to={ROUTES.feed} replace />} />
        </Routes>
    )
}