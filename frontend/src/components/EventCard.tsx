import { Link } from 'react-router';
import type { PublicEvent } from '../lib/api';
import { formatShortDate } from '../lib/format';
import EventImage from './EventImage';
import { PinIcon } from './icons';

export default function EventCard({ event }: { event: PublicEvent }) {
  return (
    <Link
      to={`/events/${event.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-neutral-200 transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
    >
      <EventImage imageUrl={event.imageUrl} category={event.category} className="aspect-4/5" />
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <p className="text-xs font-semibold text-brand-600 sm:text-sm">{formatShortDate(event.startAt)}</p>
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-brand-600 sm:text-base">
          {event.title}
        </h3>
        <p className="mt-auto flex gap-1 pt-1 text-xs text-neutral-500 sm:text-sm">
          <PinIcon className="mt-0.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span className="line-clamp-2">{event.location}</span>
        </p>
      </div>
    </Link>
  );
}