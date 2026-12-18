import styles from './Avatar.module.css'

interface AvatarProps {
    url: string | null
    size?: number
}

// Круглый аватар. Если ссылки нет или она неправильная, рисуем пустой кружок
export default function Avatar({ url, size = 24 }: AvatarProps) {
    const style = { width: size, height: size }

    if (/^(https?:\/\/|blob:)/i.test(url ?? '')) {
        return <img className={styles.avatar} style={style} src={url ?? undefined} alt="" referrerPolicy="no-referrer" />
    }
    return <span className={styles.avatar} style={style} aria-hidden="true" />
}
