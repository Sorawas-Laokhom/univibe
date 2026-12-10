// Sample approved events for local development. Never run in production.
import { PrismaClient } from '@prisma/client';

if (process.env.NODE_ENV === 'production') {
  throw new Error('seed-dev must not run in production');
}

const prisma = new PrismaClient();
const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
if (!admin) throw new Error('Run `npx prisma db seed` first to create the admin');

const DAY = 24 * 60 * 60 * 1000;
const BANGKOK_OFFSET = 7 * 60 * 60 * 1000;
const at = (days, hour) => {
  const date = new Date(Date.now() + days * DAY + BANGKOK_OFFSET).toISOString().slice(0, 10);
  return `${date}T${String(hour).padStart(2, '0')}:00:00+07:00`;
};

const MARKET = 'ตลาด & งานแสดงสินค้า';
const SPORTS = 'กีฬา & การแข่งขัน';
const ENTERTAINMENT = 'บันเทิง & ไลฟ์สไตล์';
const ACADEMIC = 'วิชาการ & การศึกษา';
const VOLUNTEER = 'อาสา & สังคม';
const OTHER = 'อื่นๆ';

const samples = [
  { title: 'CPE Open House 2027', category: ACADEMIC, startAt: at(10, 9), endAt: at(10, 16),
    location: 'อาคาร EN18 คณะวิศวกรรมศาสตร์', organizerName: 'ภาควิชาวิศวกรรมคอมพิวเตอร์',
    description: 'เปิดบ้านวิศวกรรมคอมพิวเตอร์ ชมโปรเจคนักศึกษา แล็บ IoT และ AI\nมีกิจกรรมสำหรับน้องมัธยมตลอดวัน',
    participate: 'นักเรียนมัธยมปลายและผู้สนใจ', evLink: 'https://example.com/open-house' },
  { title: 'KKU Fun Run 5K', category: SPORTS, startAt: at(5, 6), endAt: at(5, 9),
    location: 'บึงสีฐาน', organizerName: 'สโมสรนักศึกษา',
    description: 'วิ่งรอบบึงสีฐาน รับเหรียญทุกคนที่เข้าเส้นชัย', dressCode: 'ชุดกีฬา' },
  { title: 'ดนตรีในสวน ครั้งที่ 12', category: ENTERTAINMENT, startAt: at(7, 17), endAt: at(7, 21),
    location: 'ลานหน้าหอสมุด', organizerName: 'ชมรมดนตรีสากล', description: 'ฟังดนตรีสดยามเย็น นำเสื่อมานั่งได้' },
  { title: 'ค่ายอาสาพัฒนาโรงเรียน', category: VOLUNTEER, startAt: at(20, 8), endAt: at(22, 17),
    location: 'อ.ภูเวียง จ.ขอนแก่น', organizerName: 'ชมรมอาสาพัฒนา',
    description: 'ทาสีอาคารเรียน สร้างห้องสมุด และสอนน้องๆ 3 วัน 2 คืน', participate: 'นักศึกษาทุกชั้นปี (รับ 40 คน)' },
  { title: 'Workshop: เขียน CV ให้ได้สัมภาษณ์', category: ACADEMIC, startAt: at(3, 13), endAt: at(3, 16),
    location: 'ห้อง EN12-201', organizerName: 'งานแนะแนวและพัฒนาอาชีพ',
    description: 'เรียนรู้การเขียน CV และ portfolio สำหรับสหกิจศึกษา พร้อมรีวิว CV จริง' },
  { title: 'ตลาดนัดศิลปะ "ขอนแก่นยามเย็น"', category: MARKET, startAt: at(14, 16), endAt: at(14, 22),
    location: 'ลานกิจกรรม คณะศิลปกรรมศาสตร์', organizerName: 'ชมรมถ่ายภาพ',
    description: 'ขายงานคราฟต์ โปสการ์ด และภาพถ่ายจากสมาชิกชมรม' },
  { title: 'Hackathon: AI for Community', category: ACADEMIC, startAt: at(30, 9), endAt: at(31, 9),
    location: 'Co-working Space อาคารพิมล กลกิจ', organizerName: 'CPE Club',
    description: 'แข่งสร้างโปรเจค AI ที่ช่วยชุมชน 24 ชั่วโมง ทีมละ 3–5 คน', evLink: 'https://example.com/hackathon' },
  ...['หมากล้อม', 'โรบอท', 'การ์ตูน', 'ปีนผา', 'เต้น', 'บอร์ดเกม'].map((club, i) => ({
    title: `ชมรม${club}เปิดรับสมาชิกใหม่`, category: OTHER, startAt: at(1 + i, 12),
    location: 'ลานกิจกรรมนักศึกษา', organizerName: `ชมรม${club}`, description: `แวะมาทำความรู้จักชมรม${club}ได้ที่บูธ`,
  })),
  // past events, for the "ผ่านมาแล้ว" tab
  { title: 'Freshy Night 2026', category: ENTERTAINMENT, startAt: at(-20, 18), endAt: at(-20, 23),
    location: 'สนามกีฬากลาง', organizerName: 'สโมสรนักศึกษา', description: 'คอนเสิร์ตต้อนรับน้องใหม่' },
  { title: 'แข่งฟุตบอลประเพณี', category: SPORTS, startAt: at(-9, 15), endAt: at(-9, 18),
    location: 'สนามฟุตบอล มข.', organizerName: 'ชมรมฟุตบอล', description: 'นัดชิงชนะเลิศระหว่างคณะ' },
  { title: 'ปลูกป่าชายบึง', category: VOLUNTEER, startAt: at(-3, 7), endAt: at(-3, 11),
    location: 'บึงสีฐาน', organizerName: 'ชมรมอนุรักษ์', description: 'ร่วมปลูกต้นไม้ 500 ต้นรอบบึง' },
];

await prisma.event.deleteMany({ where: { submittedById: admin.id } });
await prisma.event.createMany({
  data: samples.map((event) => ({ ...event, status: 'APPROVED', submittedById: admin.id })),
});

console.log(`Created ${samples.length} sample events`);
await prisma.$disconnect();