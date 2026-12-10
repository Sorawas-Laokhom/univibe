import type { ReactNode } from 'react';
import { categoryArt } from '../lib/categories';

export default function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md">
      <img src={categoryArt('ตลาด & งานแสดงสินค้า')} alt="" className="mx-auto w-56 sm:w-64" />
      <div className="mt-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 sm:p-8">
        <h1 className="font-display text-3xl text-neutral-900">{title}</h1>
        <p className="mt-1 text-neutral-600">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}