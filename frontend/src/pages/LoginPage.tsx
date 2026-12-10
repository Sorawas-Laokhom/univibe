import { useMutation } from '@tanstack/react-query';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import AuthCard from '../components/AuthCard';
import TextField from '../components/TextField';
import { useAuth } from '../lib/auth-context';
import { errorMessage } from '../lib/errors';

export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const mutation = useMutation({
    mutationFn: (form: FormData) => login(String(form.get('email')), String(form.get('password'))),
  });

  if (user) return <Navigate to={from} replace />;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    mutation.mutate(new FormData(e.currentTarget));
  }

  return (
    <AuthCard title="เข้าสู่ระบบ" subtitle="สำหรับผู้จัดกิจกรรมและผู้ดูแลระบบ">
      <form onSubmit={onSubmit} className="space-y-4">
        <TextField label="อีเมล" name="email" type="email" autoComplete="email" required />
        <TextField label="รหัสผ่าน" name="password" type="password" autoComplete="current-password" required />

        {mutation.isError && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage(mutation.error, { 401: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' })}
          </p>
        )}

        <button
          disabled={mutation.isPending}
          className="min-h-11 w-full rounded-xl bg-brand-600 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {mutation.isPending ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-600">
        ยังไม่มีบัญชี?{' '}
        <Link to="/register" state={location.state} className="font-semibold text-brand-600 hover:underline">
          สมัครสมาชิก
        </Link>
      </p>
    </AuthCard>
  );
}