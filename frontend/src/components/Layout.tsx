import { useRef } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import logoMark from '../assets/brand/logo-mark.png';
import { useReviewQueue } from '../lib/admin';
import { useAuth } from '../lib/auth-context';
import { UserIcon } from './icons';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `hidden rounded-lg px-3 py-2 sm:block ${isActive ? 'font-semibold text-brand-600' : 'text-neutral-600 hover:text-brand-600'}`;

export default function Layout() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const pendingCount = useReviewQueue('PENDING', 1, isAdmin).data?.total ?? 0;
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDetailsElement>(null);
  const closeMenu = () => menuRef.current?.removeAttribute('open');

  function handleLogout() {
    closeMenu();
    logout();
    navigate('/');
  }

  return (
    <div className="flex min-h-dvh flex-col bg-neutral-50 text-neutral-800">
      <header className="sticky top-0 z-20 border-b border-neutral-200/70 bg-white/80 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <Link to="/" aria-label="Univibe หน้าแรก" className="flex items-center gap-2">
            <img src={logoMark} alt="" width={128} height={123} className="h-9 w-auto" />
            <span className="bg-linear-to-r from-accent-500 to-brand-600 bg-clip-text font-display text-2xl text-transparent sm:text-3xl">
              Univibe
            </span>
          </Link>

          <div className="flex items-center gap-1 text-sm sm:gap-2">
            <NavLink to="/" end className={navClass}>
              กิจกรรม
            </NavLink>

            {user ? (
              <>
                <Link
                  to="/events/new"
                  className="rounded-xl bg-brand-600 px-3 py-2 font-semibold text-white hover:bg-brand-700 sm:px-4"
                >
                  + ส่งกิจกรรม
                </Link>

                <details ref={menuRef} className="relative">
                  <summary
                    aria-label="เมนูบัญชี"
                    className="relative flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full bg-brand-100 text-brand-700 hover:bg-brand-200 [&::-webkit-details-marker]:hidden"
                  >
                    <UserIcon className="h-5 w-5" />
                    {pendingCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-accent-500 ring-2 ring-white" />
                    )}
                  </summary>
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-neutral-200">
                    <div className="px-3 py-2">
                      <p className="truncate font-medium">{user.name}</p>
                      <p className="truncate text-xs text-neutral-500">{user.email}</p>
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={closeMenu}
                        className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-neutral-50"
                      >
                        ตรวจกิจกรรม
                        {pendingCount > 0 && (
                          <span className="rounded-full bg-accent-500 px-2 text-xs font-semibold text-white">
                            {pendingCount}
                          </span>
                        )}
                      </Link>
                    )}
                    <Link to="/me/events" onClick={closeMenu} className="block rounded-lg px-3 py-2 hover:bg-neutral-50">
                      กิจกรรมของฉัน
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full rounded-lg px-3 py-2 text-left text-red-600 hover:bg-red-50"
                    >
                      ออกจากระบบ
                    </button>
                  </div>
                </details>
              </>
            ) : (
              <Link to="/login" className="rounded-xl bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700">
                เข้าสู่ระบบ
              </Link>
            )}
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-neutral-200 py-6 text-center text-sm text-neutral-500">
        Univibe · รวมกิจกรรมในมหาวิทยาลัย
      </footer>
    </div>
  );
}