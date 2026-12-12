import type { EventStatus } from '../lib/api';

const STATUS: Record<EventStatus, { label: string; className: string }> = {
  PENDING: { label: 'รออนุมัติ', className: 'bg-amber-100 text-amber-800' },
  APPROVED: { label: 'อนุมัติแล้ว', className: 'bg-emerald-100 text-emerald-800' },
  REJECTED: { label: 'ไม่อนุมัติ', className: 'bg-red-100 text-red-700' },
};

export default function StatusBadge({ status }: { status: EventStatus }) {
  const { label, className } = STATUS[status];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{label}</span>;
}