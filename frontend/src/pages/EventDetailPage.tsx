import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import EventImage from '../components/EventImage';
import { CalendarIcon, ClockIcon, HourglassIcon, PinIcon, TagIcon, UsersIcon } from '../components/icons';
import { ApiError } from '../lib/api';
import { useEvent } from '../lib/events';
import { formatDateRange, formatDuration, formatTimeRange } from '../lib/format';
import NotFoundPage from './NotFoundPage';

export default function EventDetailPage() {
  const { id = '' } = useParams();
  const query = useEvent(id);

  if (query.isPending) return <p className="text-neutral-500">กำลังโหลด...</p>;
  if (query.error instanceof ApiError && query.error.status === 404) return <NotFoundPage />;
  if (query.isError) return <p className="text-red-600">โหลดข้อมูลไม่สำเร็จ ลองใหม่อีกครั้ง</p>;

  const event = query.data;
  const duration = formatDuration(event.startAt, event.endAt);

  return (
    <article className="isolate">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <EventImage imageUrl={event.imageUrl} category={event.category} className="h-full scale-110 opacity-30 blur-2xl" />
      </div>

      <Link to="/" className="inline-flex min-h-11 items-center text-sm text-brand-600 hover:underline">
        ← กลับไปหน้ากิจกรรม
      </Link>

      <div className="mt-2 grid gap-6 rounded-3xl bg-white/85 p-4 shadow-xl ring-1 ring-white backdrop-blur-md sm:p-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10 lg:p-8">
        <EventImage
          imageUrl={event.imageUrl}
          category={event.category}
          alt={`โปสเตอร์ ${event.title}`}
          className="mx-auto aspect-4/5 max-w-md rounded-2xl lg:max-w-none"
        />

        <div className="space-y-6">
          <header className="space-y-3">
            <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700">{event.category}</span>
            <h1 className="font-display text-3xl leading-tight text-neutral-900 sm:text-4xl">{event.title}</h1>
            <p className="text-neutral-600">โดย {event.organizerName}</p>
          </header>

          <dl className="grid gap-3 sm:grid-cols-2">
            <Info icon={<CalendarIcon />} label="วันที่" value={formatDateRange(event.startAt, event.endAt)} />
            <Info icon={<ClockIcon />} label="เวลา" value={formatTimeRange(event.startAt, event.endAt)} />
            {duration && <Info icon={<HourglassIcon />} label="ระยะเวลา" value={duration} />}
            <Info icon={<PinIcon />} label="สถานที่" value={event.location} />
            {event.participate && <Info icon={<UsersIcon />} label="ผู้เข้าร่วม" value={event.participate} />}
            {event.dressCode && <Info icon={<TagIcon />} label="การแต่งกาย" value={event.dressCode} />}
            {event.socialMedia && <Info icon={<TagIcon />} label="ติดตาม" value={event.socialMedia} />}
          </dl>

          <p className="whitespace-pre-line border-l-4 border-brand-200 pl-4 leading-relaxed text-neutral-700">
            {event.description}
          </p>

          {event.evLink && (
            <a
              href={event.evLink}
              target="_blank"
              rel="noopener noreferrer"
              className="block min-h-11 rounded-xl bg-brand-600 px-6 py-3 text-center font-semibold text-white hover:bg-brand-700 sm:inline-block"
            >
              ดูรายละเอียด / ลงทะเบียน
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function Info({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex gap-3 rounded-xl bg-neutral-50 p-3">
      <span className="mt-0.5 text-brand-600">{icon}</span>
      <div>
        <dt className="text-sm text-neutral-500">{label}</dt>
        <dd className="font-medium">{value}</dd>
      </div>
    </div>
  );
}