import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type AdminEvent, type EventStatus, type Page } from './api';

export interface ReviewInput {
  id: number;
  status: 'APPROVED' | 'REJECTED';
  reviewNote?: string;
}

export function useReviewQueue(status: EventStatus, page: number, enabled = true) {
  return useQuery({
    queryKey: ['events', 'admin', status, page],
    queryFn: () => api<Page<AdminEvent>>('/admin/events', { query: { status, page, limit: 10 } }),
    // ใช้ข้อมูลเดิมระหว่างโหลดเฉพาะตอนเปลี่ยนหน้าในแท็บเดียวกัน ถ้าเปลี่ยนแท็บแล้วยังโชว์ข้อมูลเดิม
    // จะเห็นรายการ "รอตรวจ" อยู่ใต้แท็บ "อนุมัติแล้ว"
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === status ? previous : undefined,
    enabled,
  });
}

export function useReviewEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...decision }: ReviewInput) =>
      api<{ event: AdminEvent }>(`/admin/events/${id}/review`, {
        method: 'PATCH',
        body: JSON.stringify(decision),
      }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}