import { ProfileGate } from '../../../widgets/profile-gate'
import PactsPage from './PactsPage'

export default function PactsScreen() {
    return <ProfileGate>{(profile) => <PactsPage profile={profile} />}</ProfileGate>
}