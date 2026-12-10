import clubFair from '../assets/illustrations/club-fair.webp';
import concert from '../assets/illustrations/concert.webp';
import hackathon from '../assets/illustrations/hackathon.webp';
import hangout from '../assets/illustrations/hangout.webp';
import run from '../assets/illustrations/run.webp';
import volunteer from '../assets/illustrations/volunteer.webp';

export const CATEGORIES = [
  'ตลาด & งานแสดงสินค้า',
  'กีฬา & การแข่งขัน',
  'บันเทิง & ไลฟ์สไตล์',
  'วิชาการ & การศึกษา',
  'อาสา & สังคม',
  'อื่นๆ',
] as const;

export type Category = (typeof CATEGORIES)[number];

const ART: Record<Category, string> = {
  'ตลาด & งานแสดงสินค้า': clubFair,
  'กีฬา & การแข่งขัน': run,
  'บันเทิง & ไลฟ์สไตล์': concert,
  'วิชาการ & การศึกษา': hackathon,
  'อาสา & สังคม': volunteer,
  'อื่นๆ': hangout,
};

export const categoryArt = (category: string) => ART[category as Category] ?? hangout;