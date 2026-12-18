import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES } from '../shared/config/routes'
import FeedScreen from '../pages/feed/ui/FeedScreen'
import { InboxScreen, PublicScreen } from '../pages/pacts/Screens'

const SettingsScreen = lazy(() => import('../pages/settings/ui/SettingsScreen'))
const PactsScreen = lazy(() => import('../pages/pacts/ui/PactsScreen'))
const PactDetailsScreen = lazy(() => import('../pages/pact-details/ui/PactDetailsScreen'))
const ProfileScreen = lazy(() => import('../pages/profile/ui/ProfileScreen'))
const GoalsScreen = lazy(() => import('../pages/goals/ui/GoalsScreen'))

export default function AuthorizedRoutes() {
    return (
        <Suspense fallback={<p role="status">Загружаем страницу…</p>}>
            <Routes>
                <Route path={ROUTES.pacts} element={<PactsScreen />} />
                <Route path="/pacts/:pactId" element={<PactDetailsScreen />} />
                <Route path={ROUTES.inbox} element={<InboxScreen />} />
                <Route path="/users/:username" element={<PublicScreen />} />
                <Route path={ROUTES.settings} element={<SettingsScreen />} />
                <Route path={ROUTES.feed} element={<FeedScreen />} />
                <Route path={ROUTES.goals} element={<GoalsScreen />} />
                <Route path={ROUTES.profile} element={<ProfileScreen />} />
                <Route path={ROUTES.profileEdit} element={<ProfileScreen />} />
                {/* Любой другой адрес ведёт на главную, то есть в ленту */}
                <Route path="*" element={<Navigate to={ROUTES.feed} replace />} />
            </Routes>
        </Suspense>
    )
}
