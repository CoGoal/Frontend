import { ProfileGate } from '../../../widgets/profile-gate'
import ProfileView from './ProfileView'

export default function ProfileScreen() {
    return <ProfileGate>{(profile) => <ProfileView profile={profile} />}</ProfileGate>
}