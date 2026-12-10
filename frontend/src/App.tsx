import { useQuery } from '@tanstack/react-query';
import { api } from './lib/api';

interface Health {
  status: string;
  db: string;
}

export default function App() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => api<Health>('/health'),
  });

  let message = 'กำลังตรวจสอบ...';
  if (health.isError) message = 'เชื่อมต่อ API ไม่ได้';
  if (health.data) message = `API ${health.data.status} · DB ${health.data.db}`;

  return (
    <main className="grid min-h-screen place-items-center bg-brand-50">
      <div className="text-center">
        <h1 className="font-display text-6xl text-brand-500">Univibe</h1>
        <p className="mt-3 text-neutral-600">{message}</p>
      </div>
    </main>
  );
}