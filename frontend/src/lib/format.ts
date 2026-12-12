const TZ = 'Asia/Bangkok';

const shortDate = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium', timeZone: TZ });
const longDate = new Intl.DateTimeFormat('th-TH', { dateStyle: 'long', timeZone: TZ });
const time = new Intl.DateTimeFormat('th-TH', { timeStyle: 'short', timeZone: TZ });

export const formatShortDate = (iso: string) => shortDate.format(new Date(iso));

export function formatDateRange(start: string, end: string | null) {
  const s = longDate.format(new Date(start));
  if (!end) return s;
  const e = longDate.format(new Date(end));
  return s === e ? s : `${s} – ${e}`;
}

export function formatTimeRange(start: string, end: string | null) {
  const s = time.format(new Date(start));
  return end ? `${s} – ${time.format(new Date(end))} น.` : `${s} น.`;
}

export function formatDuration(start: string, end: string | null) {
  if (!end) return null;
  const minutes = Math.round((Date.parse(end) - Date.parse(start)) / 60_000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  return [days && `${days} วัน`, hours && `${hours} ชั่วโมง`, mins && `${mins} นาที`].filter(Boolean).join(' ');
}

const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000;

// "2026-12-20T09:00" (เวลาไทยจาก datetime-local) -> "2026-12-20T09:00:00+07:00"
export const fromBangkokInput = (value: string) => `${value}:00+07:00`;

// ISO จาก API -> "2026-12-20T09:00" ตามเวลาไทย สำหรับใส่ใน datetime-local
export const toBangkokInput = (iso: string) =>
  new Date(Date.parse(iso) + BANGKOK_OFFSET_MS).toISOString().slice(0, 16);