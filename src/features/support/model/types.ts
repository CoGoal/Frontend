export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED'

// Обращение в поддержку
export interface SupportTicket {
    id: number
    subject: string
    description: string
    status: TicketStatus
    adminComment: string | null
    createdAt: string
    updatedAt: string
}

// То, что мы отправляем серверу
export interface CreateTicketBody {
    subject: string
    description: string
}