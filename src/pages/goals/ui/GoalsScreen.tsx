import { ProfileGate } from '../../../widgets/profile-gate'
import GoalsPage from './GoalsPage'

export default function GoalsScreen() {
    return <ProfileGate>{(profile) => <GoalsPage profile={profile} />}</ProfileGate>
}