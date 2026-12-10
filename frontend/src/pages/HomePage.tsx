import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import hero from '../assets/illustrations/hero.webp';
import EventCard from '../components/EventCard';
import { SearchIcon } from '../components/icons';
import { CATEGORIES, categoryArt } from '../lib/categories';
import { useEvents, type When } from '../lib/events';

const TABS: { value: When; label: string }[] = [
  { value: 'upcoming', label: 'กำลังจะมาถึง' },
  { value: 'past', label: 'ผ่านมาแล้ว' },
];

const chip = (active: boolean) =>
  `shrink-0 rounded-full px-4 py-2 text-sm transition ${
    active ? 'bg-brand-600 text-white' : 'bg-white text-neutral-600 ring-1 ring-neutral-200 hover:ring-brand-500'
  }`;

export default function HomePage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const when: When = params.get('when') === 'past' ? 'past' : 'upcoming';
  const page = Number(params.get('page')) || 1;
  const [now] = useState(() => new Date().toISOString());

  const events = useEvents({ q, category, when, page, now });

  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next);
  }

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get('q') ?? '').trim();
    update({ q: value, page: '' });
  }

  function goToPage(p: number) {
    update({ page: p > 1 ? String(p) : '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="grid items-center gap-6 overflow-hidden rounded-3xl bg-linear-to-br from-brand-50 via-white to-brand-100 p-5 ring-1 ring-brand-100 sm:p-10 lg:grid-cols-2 lg:gap-10">
        <div>
          <h1 className="font-display text-3xl leading-tight text-neutral-900 sm:text-5xl">
            กิจกรรมในมหาวิทยาลัย{' '}
            <span className="bg-linear-to-r from-accent-500 to-brand-600 bg-clip-text text-transparent">
              รวมไว้ที่เดียว
            </span>
          </h1>
          <p className="mt-3 text-neutral-600 sm:text-lg">ค้นหางานที่น่าสนใจ หรือส่งกิจกรรมของชมรมให้ทุกคนเห็น</p>

          <form key={q} onSubmit={onSearch} role="search" className="mt-6 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="q" className="sr-only">
              ค้นหากิจกรรม
            </label>
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="ค้นหาชื่องาน สถานที่ หรือรายละเอียด"
                className="w-full rounded-xl bg-white py-3 pl-11 pr-4 text-base shadow-sm outline-none ring-1 ring-neutral-200 focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <button className="min-h-11 rounded-xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700">
              ค้นหา
            </button>
          </form>
        </div>

        <img src={hero} alt="" width={1600} height={744} className="mx-auto w-full max-w-xl lg:max-w-none" />
      </section>

      <div className="space-y-4">
        <div role="group" aria-label="ช่วงเวลา" className="flex gap-1 rounded-xl bg-neutral-100 p-1 sm:w-fit">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              aria-pressed={when === tab.value}
              onClick={() => update({ when: tab.value === 'past' ? 'past' : '', page: '' })}
              className={`min-h-10 flex-1 rounded-lg px-5 text-sm font-medium transition sm:flex-none ${
                when === tab.value ? 'bg-white text-brand-600 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          role="group"
          aria-label="หมวดหมู่"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          <button type="button" aria-pressed={!category} onClick={() => update({ category: '', page: '' })} className={chip(!category)}>
            ทั้งหมด
          </button>
          {CATEGORIES.map((c) => (
            <button key={c} type="button" aria-pressed={category === c} onClick={() => update({ category: c, page: '' })} className={chip(category === c)}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <EventResults events={events} q={q} when={when} page={page} onPage={goToPage} />
    </div>
  );
}

function EventResults({
  events,
  q,
  when,
  page,
  onPage,
}: {
  events: ReturnType<typeof useEvents>;
  q: string;
  when: When;
  page: number;
  onPage: (page: number) => void;
}) {
  if (events.isPending) return <p className="text-neutral-500">กำลังโหลด...</p>;
  if (events.isError) return <p className="text-red-600">โหลดกิจกรรมไม่สำเร็จ ลองใหม่อีกครั้ง</p>;

  const { data, totalPages } = events.data;

  if (data.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-neutral-200">
        <img src={categoryArt('อื่นๆ')} alt="" className="mx-auto w-64 max-w-full" />
        <p className="mt-4 text-neutral-600">
          {when === 'upcoming' ? 'ยังไม่มีกิจกรรมที่กำลังจะมาถึง' : 'ไม่พบกิจกรรมที่ผ่านมา'}
          {q && ` ที่ตรงกับ “${q}”`}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className={`grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 ${events.isFetching ? 'opacity-60' : ''}`}>
        {data.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>

      {totalPages > 1 && (
        <nav aria-label="แบ่งหน้า" className="flex items-center justify-center gap-3">
          <button
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
            className="min-h-11 rounded-xl px-4 ring-1 ring-neutral-300 hover:bg-white disabled:opacity-40"
          >
            ก่อนหน้า
          </button>
          <span className="text-sm text-neutral-600">
            หน้า {page} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => onPage(page + 1)}
            className="min-h-11 rounded-xl px-4 ring-1 ring-neutral-300 hover:bg-white disabled:opacity-40"
          >
            ถัดไป
          </button>
        </nav>
      )}
    </>
  );
}