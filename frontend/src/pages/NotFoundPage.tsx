import { Link } from 'react-router';
import { categoryArt } from '../lib/categories';

export default function NotFoundPage() {
  return (
    <div className="py-12 text-center sm:py-20">
      <img src={categoryArt('อื่นๆ')} alt="" className="mx-auto w-72 max-w-full" />
      <p className="mt-6 font-display text-6xl text-brand-600">404</p>
      <p className="mt-2 text-neutral-600">ไม่พบหน้าหรือกิจกรรมที่คุณต้องการ</p>
      <Link to="/" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700">
        กลับหน้าแรก
      </Link>
    </div>
  );
}