import { ProfileGate } from '../../../widgets/profile-gate'
import FeedPage from './FeedPage'

// Цели в ленте пока не приходят с сервера, поэтому список пустой.
// Когда бэкенд начнёт их отдавать, здесь подключим загрузку
export default function FeedScreen() {
    return <ProfileGate>{(profile) => <FeedPage profile={profile} />}</ProfileGate>
}