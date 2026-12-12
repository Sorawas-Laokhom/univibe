import { Link, useLocation } from 'react-router';
import EventImage from '../components/EventImage';
import type { EventStatus, OwnedEvent } from '../lib/api';
import { categoryArt } from '../lib/categories';
import { useDeleteEvent, useMyEvents } from '../lib/events';
import { formatShortDate } from '../lib/format';
import { primaryButton, secondaryButton } from '../lib/ui';

const STATUS: Record<EventStatus, { label: string; className: string }> = {
  PENDING: { label: 'รออนุมัติ', className: 'bg-amber-100 text-amber-800' },
  APPROVED: { label: 'อนุมัติแล้ว', className: 'bg-emerald-100 text-emerald-800' },
  REJECTED: { label: 'ไม่อนุมัติ', className: 'bg-red-100 text-red-700' },
};

export default function MyEventsPage() {
  const mine = useMyEvents();
  const remove = useDeleteEvent();
  const flash = (useLocation().state as { flash?: string } | null)?.flash;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-neutral-900 sm:text-4xl">กิจกรรมของฉัน</h1>
          <p className="mt-1 text-neutral-600">ติดตามสถานะการอนุมัติ แก้ไข หรือลบกิจกรรมที่ส่งไว้</p>
        </div>
        <Link to="/events/new" className={primaryButton}>
          + ส่งกิจกรรมใหม่
        </Link>
      </header>

      {flash && (
        <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {flash}
        </p>
      )}

      {mine.isPending && <p className="text-neutral-500">กำลังโหลด...</p>}
      {mine.isError && <p className="text-red-600">โหลดข้อมูลไม่สำเร็จ ลองใหม่อีกครั้ง</p>}

      {mine.data?.length === 0 && (
        <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-neutral-200">
          <img src={categoryArt('อื่นๆ')} alt="" className="mx-auto w-64 max-w-full" />
          <p className="mt-4 text-neutral-600">ยังไม่มีกิจกรรมที่ส่งไว้</p>
        </div>
      )}

      <ul className="space-y-3">
        {mine.data?.map((event) => (
          <MyEventRow
            key={event.id}
            event={event}
            deleting={remove.isPending && remove.variables === event.id}
            onDelete={() => {
              if (window.confirm(`ลบ "${event.title}" ใช่ไหม? ลบแล้วกู้คืนไม่ได้`)) remove.mutate(event.id);
            }}
          />
        ))}
      </ul>
    </div>
  );
}

function MyEventRow({ event, deleting, onDelete }: { event: OwnedEvent; deleting: boolean; onDelete: () => void }) {
  const status = STATUS[event.status];
  return (
    <li className="flex gap-4 rounded-2xl bg-white p-3 ring-1 ring-neutral-200 sm:p-4">
      <EventImage
        imageUrl={event.imageUrl}
        category={event.category}
        className="aspect-4/5 w-20 shrink-0 rounded-xl sm:w-24"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}>{status.label}</span>
          <span className="text-xs text-neutral-500">{formatShortDate(event.startAt)}</span>
        </div>
        <h2 className="line-clamp-2 font-semibold">{event.title}</h2>
        {event.status === 'REJECTED' && event.reviewNote && (
          <p className="text-sm text-red-700">เหตุผล: {event.reviewNote}</p>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-1 text-sm">
          {event.status === 'APPROVED' && (
            <Link to={`/events/${event.id}`} className={secondaryButton}>
              ดูหน้าเว็บ
            </Link>
          )}
          <Link to={`/me/events/${event.id}/edit`} className={secondaryButton}>
            แก้ไข
          </Link>
          <button
            onClick={onDelete}
            disabled={deleting}
            className={`${secondaryButton} text-red-600 ring-red-200 hover:bg-red-50`}
          >
            {deleting ? 'กำลังลบ...' : 'ลบ'}
          </button>
        </div>
      </div>
    </li>
  );
}