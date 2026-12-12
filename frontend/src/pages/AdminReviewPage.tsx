import { useSearchParams } from 'react-router';
import ReviewCard from '../components/ReviewCard';
import { useReviewQueue } from '../lib/admin';
import type { EventStatus } from '../lib/api';
import { secondaryButton } from '../lib/ui';

const TABS: { status: EventStatus; label: string }[] = [
  { status: 'PENDING', label: 'รอตรวจ' },
  { status: 'APPROVED', label: 'อนุมัติแล้ว' },
  { status: 'REJECTED', label: 'ไม่อนุมัติ' },
];

const isStatus = (value: string | null): value is EventStatus => TABS.some((t) => t.status === value);

export default function AdminReviewPage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('status');
  const status: EventStatus = isStatus(raw) ? raw : 'PENDING';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const queue = useReviewQueue(status, page);

  function go(next: { status?: EventStatus; page?: number }) {
    const s = next.status ?? status;
    const p = next.page ?? 1;
    const query = new URLSearchParams();
    if (s !== 'PENDING') query.set('status', s);
    if (p > 1) query.set('page', String(p));
    setParams(query);
  }

  const totalPages = queue.data?.totalPages ?? 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="font-display text-3xl text-neutral-900 sm:text-4xl">ตรวจกิจกรรม</h1>
        <p className="mt-1 text-neutral-600">อนุมัติให้ขึ้นหน้าเว็บ หรือไม่อนุมัติพร้อมเหตุผลให้ผู้จัดแก้ไข</p>
      </header>

      <div role="tablist" aria-label="สถานะ" className="flex gap-2">
        {TABS.map((t) => {
          const active = t.status === status;
          return (
            <button
              key={t.status}
              role="tab"
              aria-selected={active}
              onClick={() => go({ status: t.status })}
              className={`min-h-11 rounded-full px-4 text-sm font-medium transition ${
                active ? 'bg-brand-600 text-white' : 'bg-white text-neutral-700 ring-1 ring-neutral-300 hover:bg-neutral-50'
              }`}
            >
              {t.label}
              {active && queue.data && !queue.isPlaceholderData ? ` (${queue.data.total})` : ''}
            </button>
          );
        })}
      </div>

      {queue.isPending && <p className="text-neutral-500">กำลังโหลด...</p>}
      {queue.isError && <p className="text-red-600">โหลดข้อมูลไม่สำเร็จ ลองใหม่อีกครั้ง</p>}

      {queue.data?.data.length === 0 && (
        <div className="rounded-2xl bg-white p-8 text-center text-neutral-600 ring-1 ring-neutral-200">
          <p>{status === 'PENDING' ? 'ไม่มีกิจกรรมรอตรวจ' : 'ยังไม่มีรายการ'}</p>
          {page > 1 && (
            <button onClick={() => go({ page: 1 })} className={`${secondaryButton} mt-4`}>
              กลับไปหน้าแรก
            </button>
          )}
        </div>
      )}

      <ul className={`space-y-4 transition-opacity ${queue.isPlaceholderData ? 'opacity-60' : ''}`}>
        {queue.data?.data.map((event) => <ReviewCard key={event.id} event={event} />)}
      </ul>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button disabled={page <= 1} onClick={() => go({ page: page - 1 })} className={secondaryButton}>
            ก่อนหน้า
          </button>
          <span className="text-sm text-neutral-600">
            หน้า {page} / {totalPages}
          </span>
          <button disabled={page >= totalPages} onClick={() => go({ page: page + 1 })} className={secondaryButton}>
            ถัดไป
          </button>
        </div>
      )}
    </div>
  );
}