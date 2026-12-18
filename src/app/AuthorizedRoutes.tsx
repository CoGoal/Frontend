import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES } from '../shared/config/routes'
import EditProfileScreen from '../pages/profile/ui/EditProfileScreen'
import FeedScreen from '../pages/feed/ui/FeedScreen'
import GoalsScreen from '../pages/goals/ui/GoalsScreen'
import { PactsScreen, PactScreen, InboxScreen, PublicScreen, SettingsScreen } from '../pages/pacts/Screens'
import ProfileScreen from '../pages/profile/ui/ProfileScreen'

export default function AuthorizedRoutes() {
    return (
        <Routes>
            <Route path={ROUTES.pacts} element={<PactsScreen />} />
            <Route path="/pacts/:id" element={<PactScreen />} />
            <Route path={ROUTES.inbox} element={<InboxScreen />} />
            <Route path="/users/:username" element={<PublicScreen />} />
            <Route path={ROUTES.settings} element={<SettingsScreen />} />
            <Route path={ROUTES.feed} element={<FeedScreen />} />
            <Route path={ROUTES.goals} element={<GoalsScreen />} />
            <Route path={ROUTES.profile} element={<ProfileScreen />} />
            <Route path={ROUTES.profileEdit} element={<EditProfileScreen />} />
            {/* Любой другой адрес ведёт на главную, то есть в ленту */}
            <Route path="*" element={<Navigate to={ROUTES.feed} replace />} />
        </Routes>
    )
}
