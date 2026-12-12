import { useNavigate, useParams } from 'react-router';
import EventForm from '../components/EventForm';
import { useMyEvents, useSaveEvent } from '../lib/events';
import NotFoundPage from './NotFoundPage';

export default function EditEventPage() {
  const { id } = useParams();
  const eventId = Number(id);
  const mine = useMyEvents();
  const save = useSaveEvent(eventId);
  const navigate = useNavigate();

  if (mine.isPending) return <p className="text-neutral-500">กำลังโหลด...</p>;
  if (mine.isError) return <p className="text-red-600">โหลดข้อมูลไม่สำเร็จ ลองใหม่อีกครั้ง</p>;

  const event = mine.data.find((e) => e.id === eventId);
  if (!event) return <NotFoundPage />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="font-display text-3xl text-neutral-900 sm:text-4xl">แก้ไขกิจกรรม</h1>
      </header>

      {event.status === 'APPROVED' && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          กิจกรรมนี้อนุมัติแล้ว ถ้าบันทึกการแก้ไข กิจกรรมจะถูกซ่อนจากหน้าเว็บจนกว่าผู้ดูแลจะอนุมัติอีกครั้ง
        </p>
      )}
      {event.status === 'REJECTED' && event.reviewNote && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">เหตุผลที่ไม่อนุมัติ: {event.reviewNote}</p>
      )}

      <EventForm
        initial={event}
        submitLabel="บันทึกและส่งตรวจอีกครั้ง"
        pending={save.isPending}
        error={save.error}
        onSubmit={(input) =>
          save.mutate(input, {
            onSuccess: () => navigate('/me/events', { state: { flash: 'บันทึกแล้ว รอผู้ดูแลตรวจอีกครั้ง' } }),
          })
        }
      />
    </div>
  );
}