import { Link, NavLink, Outlet } from 'react-router';
import logoMark from '../assets/brand/logo-mark.png';
import { useAuth } from '../lib/auth-context';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 ${isActive ? 'font-semibold text-brand-600' : 'text-neutral-600 hover:text-brand-600'}`;

export default function Layout() {
    const { user, logout } = useAuth();

    return (
        <div className="flex min-h-dvh flex-col bg-neutral-50 text-neutral-800">
        <header className="sticky top-0 z-20 border-b border-neutral-200/70 bg-white/80 backdrop-blur">
            <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 sm:px-6">
            <Link to="/" aria-label="Univibe หน้าแรก" className="flex items-center gap-2">
                <img src={logoMark} alt="" width={128} height={123} className="h-9 w-auto" />
                <span className="bg-linear-to-r from-accent-500 to-brand-600 bg-clip-text font-display text-2xl text-transparent sm:text-3xl">
                Univibe
                </span>
            </Link>
            <div className="flex items-center gap-1 text-sm">
                <NavLink to="/" end className={navClass}>
                กิจกรรม
                </NavLink>
                {user ? (
                <>
                    <span className="hidden px-2 text-neutral-500 sm:inline">สวัสดี, {user.name}</span>
                    <button onClick={logout} className="rounded-lg px-3 py-2 text-neutral-600 hover:text-brand-600">
                    ออกจากระบบ
                    </button>
                </>
                ) : (
                <Link
                    to="/login"
                    className="ml-1 rounded-xl bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700"
                >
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