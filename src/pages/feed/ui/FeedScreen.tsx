import { ProfileGate } from '../../../widgets/profile-gate'
import FeedPage from './FeedPage'

export default function FeedScreen() {
    return <ProfileGate>{(profile) => <FeedPage profile={profile} />}</ProfileGate>
}