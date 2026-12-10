import { useMutation } from '@tanstack/react-query';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import AuthCard from '../components/AuthCard';
import TextField from '../components/TextField';
import { useAuth } from '../lib/auth-context';
import { errorMessage, fieldErrors } from '../lib/errors';

export default function RegisterPage() {
  const { user, register } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const mutation = useMutation({
    mutationFn: (form: FormData) =>
      register(String(form.get('name')), String(form.get('email')), String(form.get('password'))),
  });

  if (user) return <Navigate to={from} replace />;

  const errors = fieldErrors(mutation.error);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    mutation.mutate(new FormData(e.currentTarget));
  }

  return (
    <AuthCard title="สมัครสมาชิก" subtitle="สร้างบัญชีผู้จัดเพื่อส่งกิจกรรมของชมรมหรือหน่วยงาน">
      <form onSubmit={onSubmit} className="space-y-4">
        <TextField label="ชื่อที่แสดง" name="name" autoComplete="name" required maxLength={100} error={errors.name} />
        <TextField label="อีเมล" name="email" type="email" autoComplete="email" required error={errors.email} />
        <TextField
          label="รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          error={errors.password}
        />

        {mutation.isError && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage(mutation.error, { 409: 'อีเมลนี้มีบัญชีอยู่แล้ว ลองเข้าสู่ระบบแทน' })}
          </p>
        )}

        <button
          disabled={mutation.isPending}
          className="min-h-11 w-full rounded-xl bg-brand-600 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {mutation.isPending ? 'กำลังสร้างบัญชี...' : 'สมัครสมาชิก'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-600">
        มีบัญชีแล้ว?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-brand-600 hover:underline">
          เข้าสู่ระบบ
        </Link>
      </p>
    </AuthCard>
  );
}