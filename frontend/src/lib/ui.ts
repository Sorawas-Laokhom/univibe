export const inputClass = (error?: string) =>
  `w-full rounded-xl bg-white px-4 py-3 text-base outline-none ring-1 transition focus:ring-2 ${
    error ? 'ring-red-400 focus:ring-red-500' : 'ring-neutral-300 focus:ring-brand-500'
  }`;

// ห้ามต่อ class สีทับ variant (เช่น `${secondaryButton} text-red-600`) เพราะ Tailwind ไม่การันตีว่าตัวไหนชนะ
const button = 'inline-flex min-h-11 items-center justify-center rounded-xl transition disabled:opacity-60';

export const primaryButton = `${button} bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700`;
export const dangerButton = `${button} bg-red-600 px-6 font-semibold text-white hover:bg-red-700`;
export const secondaryButton = `${button} px-4 text-neutral-700 ring-1 ring-neutral-300 hover:bg-neutral-50`;
export const dangerOutlineButton = `${button} px-4 text-red-600 ring-1 ring-red-200 hover:bg-red-50`;