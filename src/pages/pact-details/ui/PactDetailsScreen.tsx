import { Navigate, useParams } from 'react-router-dom'
import { ProfileGate } from '../../../widgets/profile-gate'
import { ROUTES } from '../../../shared/config/routes'
import PactDetailsPage from './PactDetailsPage'

export default function PactDetailsScreen() {
    const { pactId } = useParams()
    const id = Number(pactId)

    // Если в адресе не число, возвращаем к списку пактов
    if (!Number.isInteger(id) || id <= 0) return <Navigate to={ROUTES.pacts} replace />

    return <ProfileGate>{(profile) => <PactDetailsPage profile={profile} pactId={id} />}</ProfileGate>
}