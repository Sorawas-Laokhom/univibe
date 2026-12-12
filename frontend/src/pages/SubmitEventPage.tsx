import { useNavigate } from 'react-router';
import EventForm from '../components/EventForm';
import { useSaveEvent } from '../lib/events';

export default function SubmitEventPage() {
  const save = useSaveEvent();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="font-display text-3xl text-neutral-900 sm:text-4xl">ส่งกิจกรรม</h1>
        <p className="mt-1 text-neutral-600">ผู้ดูแลจะตรวจก่อนแสดงบนหน้าเว็บ</p>
      </header>
      <EventForm
        submitLabel="ส่งให้ผู้ดูแลตรวจ"
        pending={save.isPending}
        error={save.error}
        onSubmit={(input) =>
          save.mutate(input, {
            onSuccess: () => navigate('/me/events', { state: { flash: 'ส่งกิจกรรมแล้ว รอผู้ดูแลอนุมัติ' } }),
          })
        }
      />
    </div>
  );
}