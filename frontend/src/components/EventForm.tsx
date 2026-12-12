import type { FormEvent, ReactNode } from 'react';
import type { OwnedEvent } from '../lib/api';
import { CATEGORIES } from '../lib/categories';
import { errorMessage, fieldErrors } from '../lib/errors';
import type { EventInput } from '../lib/events';
import { fromBangkokInput, toBangkokInput } from '../lib/format';
import { inputClass, primaryButton } from '../lib/ui';
import TextField, { Field } from './TextField';

interface Props {
  initial?: OwnedEvent;
  submitLabel: string;
  pending: boolean;
  error: unknown;
  onSubmit: (input: EventInput) => void;
}

const text = (form: FormData, key: string) => String(form.get(key) ?? '').trim();
const optional = (form: FormData, key: string) => text(form, key) || undefined;

export default function EventForm({ initial, submitLabel, pending, error, onSubmit }: Props) {
  const errors = fieldErrors(error);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const endAt = text(form, 'endAt');
    onSubmit({
      title: text(form, 'title'),
      description: text(form, 'description'),
      startAt: fromBangkokInput(text(form, 'startAt')),
      endAt: endAt ? fromBangkokInput(endAt) : undefined,
      location: text(form, 'location'),
      category: text(form, 'category'),
      organizerName: text(form, 'organizerName'),
      participate: optional(form, 'participate'),
      dressCode: optional(form, 'dressCode'),
      evLink: optional(form, 'evLink'),
      socialMedia: optional(form, 'socialMedia'),
      imageUrl: optional(form, 'imageUrl'),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Section title="ข้อมูลหลัก">
        <TextField
          label="ชื่อกิจกรรม"
          name="title"
          required
          minLength={3}
          maxLength={150}
          defaultValue={initial?.title}
          error={errors.title}
        />
        <Field label="รายละเอียด" name="description" error={errors.description}>
          <textarea
            id="description"
            name="description"
            rows={6}
            required
            maxLength={5000}
            defaultValue={initial?.description}
            className={inputClass(errors.description)}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="หมวดหมู่" name="category" error={errors.category}>
            <select
              id="category"
              name="category"
              required
              defaultValue={initial?.category ?? ''}
              className={inputClass(errors.category)}
            >
              <option value="" disabled>
                เลือกหมวดหมู่
              </option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <TextField
            label="ผู้จัด (ชมรม / หน่วยงาน)"
            name="organizerName"
            required
            maxLength={150}
            defaultValue={initial?.organizerName}
            error={errors.organizerName}
          />
        </div>
      </Section>

      <Section title="วัน เวลา และสถานที่">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="เริ่ม (เวลาไทย)"
            name="startAt"
            type="datetime-local"
            required
            defaultValue={initial ? toBangkokInput(initial.startAt) : undefined}
            error={errors.startAt}
          />
          <TextField
            label="สิ้นสุด (ไม่บังคับ)"
            name="endAt"
            type="datetime-local"
            defaultValue={initial?.endAt ? toBangkokInput(initial.endAt) : undefined}
            error={errors.endAt}
          />
        </div>
        <TextField
          label="สถานที่"
          name="location"
          required
          maxLength={200}
          defaultValue={initial?.location}
          error={errors.location}
        />
      </Section>

      <Section title="ข้อมูลเพิ่มเติม (ไม่บังคับ)">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="ผู้เข้าร่วม" name="participate" maxLength={200} defaultValue={initial?.participate ?? undefined} error={errors.participate} />
          <TextField label="การแต่งกาย" name="dressCode" maxLength={100} defaultValue={initial?.dressCode ?? undefined} error={errors.dressCode} />
          <TextField label="ลิงก์ลงทะเบียน / รายละเอียด" name="evLink" type="url" placeholder="https://" defaultValue={initial?.evLink ?? undefined} error={errors.evLink} />
          <TextField label="ช่องทางติดตาม" name="socialMedia" maxLength={200} placeholder="เช่น IG: @cpe.club" defaultValue={initial?.socialMedia ?? undefined} error={errors.socialMedia} />
        </div>
        <TextField
          label="ลิงก์รูปโปสเตอร์"
          name="imageUrl"
          type="url"
          placeholder="https://"
          hint="แนะนำโปสเตอร์แนวตั้ง 4:5 ถ้าไม่ใส่ จะแสดงภาพประกอบตามหมวดหมู่"
          defaultValue={initial?.imageUrl ?? undefined}
          error={errors.imageUrl}
        />
      </Section>

      {error != null && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage(error)}
        </p>
      )}

      <div className="flex justify-end">
        <button disabled={pending} className={`${primaryButton} w-full sm:w-auto`}>
          {pending ? 'กำลังบันทึก...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:p-6">
      <legend className="sr-only">{title}</legend>
      <h2 className="font-semibold text-neutral-900">{title}</h2>
      {children}
    </fieldset>
  );
}