import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type OwnedEvent, type Page, type PublicEvent } from './api';

export type When = 'upcoming' | 'past';

export interface EventFilters {
  q: string;
  category: string;
  when: When;
  page: number;
  now: string;
}

export function useEvents(filters: EventFilters) {
  const { q, category, when, page, now } = filters;
  const range = when === 'upcoming' ? { from: now, order: 'asc' } : { to: now, order: 'desc' };

  return useQuery({
    queryKey: ['events', filters],
    queryFn: () => api<Page<PublicEvent>>('/events', { query: { q, category, page, limit: 12, ...range } }),
    placeholderData: keepPreviousData,
  });
}

export function useEvent(id: string) {
  return useQuery({
    queryKey: ['events', 'detail', id],
    queryFn: async () => (await api<{ event: PublicEvent }>(`/events/${id}`)).event,
  });
}

export interface EventInput {
  title: string;
  description: string;
  startAt: string;
  endAt?: string;
  location: string;
  category: string;
  organizerName: string;
  participate?: string;
  dressCode?: string;
  evLink?: string;
  socialMedia?: string;
  imageUrl?: string;
}

export function useMyEvents() {
  return useQuery({
    queryKey: ['events', 'mine'],
    queryFn: async () => (await api<{ data: OwnedEvent[] }>('/events/mine')).data,
  });
}

export function useSaveEvent(id?: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: EventInput) =>
      api<{ event: OwnedEvent }>(id ? `/events/${id}` : '/events', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api<void>(`/events/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}