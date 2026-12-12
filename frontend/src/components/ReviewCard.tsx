import { useState, type FormEvent } from 'react';
import type { AdminEvent } from '../lib/api';
import { useReviewEvent } from '../lib/admin';
import { errorMessage, fieldErrors } from '../lib/errors';
import { formatDateRange, formatShortDate, formatTimeRange } from '../lib/format';
import { dangerButton, dangerOutlineButton, inputClass, primaryButton, secondaryButton } from '../lib/ui';
import EventImage from './EventImage';
import StatusBadge from './StatusBadge';

export default function ReviewCard({ event }: { event: AdminEvent }) {
  const review = useReviewEvent();
  const [rejecting, setRejecting] = useState(false);
  const errors = fieldErrors(review.error);
  const busy = review.isPending || review.isSuccess;

  function reject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const reviewNote = String(new FormData(e.currentTarget).get('reviewNote') ?? '').trim();
    review.mutate({ id: event.id, status: 'REJECTED', reviewNote });
  }

  const extras = [
    ['ผู้เข้าร่วม', event.participate],
    ['การแต่งกาย', event.dressCode],
    ['ช่องทางติดตาม', event.socialMedia],
  ] as const;
  const links = [
    ['ลิงก์ลงทะเบียน', event.evLink],
    ['ลิงก์รูปโปสเตอร์', event.imageUrl],
  ] as const;

  return (
    <li className="rounded-2xl bg-white p-4 ring-1 ring-neutral-200 sm:p-5">
      <div className="flex gap-4">
        <EventImage
          imageUrl={event.imageUrl}
          category={event.category}
          className="aspect-4/5 w-24 shrink-0 rounded-xl sm:w-32"
        />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={event.status} />
            <span className="text-xs text-neutral-500">{event.category}</span>
          </div>
          <h2 className="font-semibold text-neutral-900">{event.title}</h2>
          <p className="text-sm text-neutral-600">
            {formatDateRange(event.startAt, event.endAt)} · {formatTimeRange(event.startAt, event.endAt)}
          </p>
          <p className="text-sm text-neutral-600">{event.location}</p>
          <p className="break-words text-xs text-neutral-500">
            ผู้จัด {event.organizerName} · ส่งโดย {event.submittedBy.name} ({event.submittedBy.email}) ·{' '}
            {formatShortDate(event.createdAt)}
          </p>
        </div>
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium text-brand-700">ดูรายละเอียดทั้งหมด</summary>
        <p className="mt-2 whitespace-pre-line text-neutral-700">{event.description}</p>
        <dl className="mt-3 grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
          {extras.map(([label, value]) =>
            value ? (
              <div key={label} className="contents">
                <dt className="text-neutral-500">{label}</dt>
                <dd className="text-neutral-800">{value}</dd>
              </div>
            ) : null,
          )}
          {links.map(([label, url]) =>
            url ? (
              <div key={label} className="contents">
                <dt className="text-neutral-500">{label}</dt>
                <dd className="min-w-0">
                  <a href={url} target="_blank" rel="noopener noreferrer" className="break-all text-brand-700 underline">
                    {url}
                  </a>
                </dd>
              </div>
            ) : null,
          )}
        </dl>
      </details>

      {event.status === 'REJECTED' && event.reviewNote && (
        <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">เหตุผล: {event.reviewNote}</p>
      )}

      {event.status === 'PENDING' && (
        <div className="mt-4 border-t border-neutral-100 pt-4">
          {rejecting ? (
            <form onSubmit={reject} className="space-y-3">
              <label htmlFor={`note-${event.id}`} className="block text-sm font-medium text-neutral-700">
                เหตุผลที่ไม่อนุมัติ (ผู้จัดจะเห็นข้อความนี้)
              </label>
              <textarea
                id={`note-${event.id}`}
                name="reviewNote"
                rows={3}
                required
                maxLength={500}
                autoFocus
                className={inputClass(errors.reviewNote)}
              />
              {errors.reviewNote && <p className="text-sm text-red-600">{errors.reviewNote}</p>}
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => setRejecting(false)} disabled={busy} className={secondaryButton}>
                  ยกเลิก
                </button>
                <button disabled={busy} className={dangerButton}>
                  {review.isPending ? 'กำลังบันทึก...' : 'ยืนยันไม่อนุมัติ'}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap justify-end gap-2">
              <button onClick={() => setRejecting(true)} disabled={busy} className={dangerOutlineButton}>
                ไม่อนุมัติ
              </button>
              <button
                onClick={() => review.mutate({ id: event.id, status: 'APPROVED' })}
                disabled={busy}
                className={primaryButton}
              >
                {review.isPending ? 'กำลังบันทึก...' : 'อนุมัติ'}
              </button>
            </div>
          )}
          {review.error != null && !errors.reviewNote && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {errorMessage(review.error, { 409: 'กิจกรรมนี้ถูกตรวจไปแล้ว รายการจะอัปเดตเอง' })}
            </p>
          )}
        </div>
      )}
    </li>
  );
}