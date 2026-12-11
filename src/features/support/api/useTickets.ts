import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../../entities/session/api/client'
import { ENDPOINTS } from '../../../shared/api/endpoints'
import { queryKeys } from '../../../shared/api/queryKeys'
import type { CreateTicketBody, SupportTicket } from '../model/types'

export function useMyTickets() {
    return useQuery({
        queryKey: queryKeys.supportTickets,
        queryFn: ({ signal }) => api<SupportTicket[]>(ENDPOINTS.supportTickets, { signal }),
    })
}

export function useCreateTicket() {
    const client = useQueryClient()
    return useMutation({
        mutationFn: (body: CreateTicketBody) =>
        api<SupportTicket>(ENDPOINTS.supportTickets, { method: 'POST', body }),
        // После отправки список обращений нужно загрузить заново
        onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.supportTickets }),
    })
}