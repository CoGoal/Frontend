import { useEffect, useRef, useState } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import { api } from '../../entities/session/api/client'
import { useAction } from '../../features/pacts/api'
import { Empty, ErrorLine } from '../../features/pacts/Shared'
import type { Message } from '../../features/pacts/types'
import { when } from './format'

export default function Chat({ pactId, userId }: { pactId: number; userId: number }) {
    const path = '/pacts/' + pactId + '/messages'
    const [text, setText] = useState('')
    const log = useRef<HTMLDivElement>(null)
    const follow = useRef(true)
    const action = useAction()
    const history = useInfiniteQuery({
        queryKey: ['messages', pactId],
        initialPageParam: 0,
        queryFn: ({ pageParam, signal }) =>
            api<Message[]>(path + '?limit=40' + (pageParam ? '&before=' + pageParam : ''), { signal }),
        getNextPageParam: (page) => (page.length === 40 ? page[0].id : undefined),
        refetchInterval: 5000,
    })
    const newest = history.data?.pages[0].slice(-1)[0]?.id
    useEffect(() => {
        if (log.current && follow.current) log.current.scrollTop = log.current.scrollHeight
    }, [newest])
    const messages = history.data?.pages.slice().reverse().flat()
    return (
        <section className="cg-card cg-stack">
            <h2>Чат пакта</h2>
            <div
                className="cg-chat"
                role="log"
                ref={log}
                onScroll={(e) => {
                    const el = e.currentTarget
                    follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60
                }}
            >
                {history.hasNextPage && (
                    <button
                        className="cg-link"
                        disabled={history.isFetching}
                        onClick={async () => {
                            const height = log.current?.scrollHeight ?? 0
                            await history.fetchNextPage()
                            requestAnimationFrame(() => {
                                if (log.current) log.current.scrollTop += log.current.scrollHeight - height
                            })
                        }}
                    >
                        Загрузить предыдущие
                    </button>
                )}
                {history.isPending && <p>Загружаем сообщения…</p>}
                {messages?.length === 0 && <Empty>Поздоровайтесь с напарниками</Empty>}
                {messages?.map((m) => (
                    <div key={m.id} className={'cg-bubble' + (m.sender.id === userId ? ' mine' : '')}>
                        <small>
                            @{m.sender.username} · {when(m.createdAt)}
                        </small>
                        <p>{m.text}</p>
                    </div>
                ))}
            </div>
            <ErrorLine error={history.error || action.error} />
            <form
                className="cg-form cg-row"
                onSubmit={(e) => {
                    e.preventDefault()
                    if (!text.trim() || action.isPending) return
                    follow.current = true
                    action.mutate({ path, body: { text: text.trim() } }, { onSuccess: () => setText('') })
                }}
            >
                <input
                    required
                    placeholder="Сообщение"
                    aria-label="Сообщение"
                    className="cg-grow"
                    maxLength={2000}
                    value={text}
                    readOnly={action.isPending}
                    onChange={(e) => setText(e.target.value)}
                />
                <button className="cg-btn" disabled={!text.trim() || action.isPending} aria-label="Отправить">
                    <Send size={17} />
                </button>
            </form>
        </section>
    )
}
