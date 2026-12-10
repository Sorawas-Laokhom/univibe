import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api, type Page, type PublicEvent } from './api';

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
    queryKey: ['events', id],
    queryFn: async () => (await api<{ event: PublicEvent }>(`/events/${id}`)).event,
  });
}