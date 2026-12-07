import { ProfileGate } from '../../../widgets/profile-gate'
import GoalsPage from './GoalsPage'

// Цели пока не приходят с сервера, поэтому список пустой.
// Когда бэкенд начнёт их отдавать, здесь подключим загрузку
export default function GoalsScreen() {
    return <ProfileGate>{(profile) => <GoalsPage profile={profile} />}</ProfileGate>
}