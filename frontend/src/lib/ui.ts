export const inputClass = (error?: string) =>
  `w-full rounded-xl bg-white px-4 py-3 text-base outline-none ring-1 transition focus:ring-2 ${
    error ? 'ring-red-400 focus:ring-red-500' : 'ring-neutral-300 focus:ring-brand-500'
  }`;

export const primaryButton =
  'inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-600 px-6 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60';

export const secondaryButton =
  'inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-neutral-700 ring-1 ring-neutral-300 transition hover:bg-neutral-50';