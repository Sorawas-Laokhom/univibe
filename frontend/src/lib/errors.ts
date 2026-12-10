import { ApiError } from './api';

export function fieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return {};
  return Object.fromEntries(error.details.map((d) => [d.path, d.message]));
}

export function errorMessage(error: unknown, byStatus: Record<number, string> = {}) {
  if (!(error instanceof ApiError)) return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง';
  if (byStatus[error.status]) return byStatus[error.status];
  if (error.status === 400) return 'กรุณาตรวจสอบข้อมูลที่กรอก';
  return 'เกิดข้อผิดพลาด ลองใหม่อีกครั้ง';
}