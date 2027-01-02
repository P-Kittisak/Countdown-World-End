import type { Progress } from './progress';
import type { StageId } from './types';

export interface Memory { id: string; name: string; text: string; /** Something only hinted at until it is earned. */ hidden?: true; got(p: Progress): boolean }

const has = (p: Progress, choices: Partial<Record<StageId, string>>) => (Object.entries(choices) as [StageId, string][]).every(([id, c]) => p.stages[id]?.choice === c);
const count = (p: Progress, star: 0 | 1 | 2) => Object.values(p.stages).filter((s) => s!.stars[star]).length;
const chapter = (n: number) => (p: Progress) => !!p.stages[`${n}-5` as StageId];

/** Small things to be proud of. All of them follow from the saved game, so nothing can be lost or missed. */
export const MEMORIES: Memory[] = [
  { id: 'c1', name: 'เที่ยวพรุ่งนี้หกโมงเช้า', text: 'อยู่กับขิมจนครบชั่วโมง', got: chapter(1) },
  { id: 'c2', name: 'ช้าไปหนึ่งนาทีเสมอ', text: 'อยู่กับฮารุกิจนครบชั่วโมง', got: chapter(2) },
  { id: 'c3', name: 'จดหมายฉบับที่ 213', text: 'อยู่กับจูนจนครบชั่วโมง', got: chapter(3) },
  { id: 'c4', name: 'สิบสองตัน', text: 'อยู่กับเอเลียสจนครบชั่วโมง', got: chapter(4) },
  { id: 'c5', name: 'ชื่อเดียวกัน', text: 'อยู่กับมะลิจนครบชั่วโมง', got: chapter(5) },
  { id: 'c6', name: 'คนส่งจดหมาย', text: 'เดินทางไปกับเปาจนสุดทาง', got: chapter(6) },
  { id: 'phone', name: 'สายที่โทรติด', text: 'ให้ยายสร้อยขึ้นรถเที่ยวแรก แล้วให้หลานของยายได้ขับรถไฟ', hidden: true, got: (p) => has(p, { '1-1': 'elders', '2-4': 'ton' }) },
  { id: 'data', name: 'ส่งต่อกันสามทอด', text: 'สมุดของครูไปถึงคนที่รออยู่', hidden: true, got: (p) => has(p, { '1-3': 'send', '3-4': 'wait' }) },
  { id: 'voice', name: 'พ่อได้ยินแล้ว', text: 'มะลิได้คุยกับท่าดาวจนถึงคำสุดท้าย', hidden: true, got: (p) => has(p, { '1-3': 'send', '5-2': 'home', '5-5': 'father' }) },
  { id: 'doors', name: 'ไม่มีประตูไหนปิดใส่ใคร', text: 'ทุกครั้งที่ต้องเลือก ยังเหลือที่ให้อีกคน', hidden: true, got: (p) => has(p, { '1-4': 'wait', '2-5': 'wait', '4-1': 'everyone', '4-4': 'open' }) },
  { id: 'letter', name: 'คนแปลกหน้า', text: 'เปิดอ่านจดหมายที่ไม่รู้ว่าใครส่งมา', hidden: true, got: (p) => (p.endings ?? []).some((e) => e.endsWith(':open')) },
  { id: 'clean', name: 'มือไม่สั่น', text: 'แก้ปริศนาโดยไม่พลาดเลย 15 ด่าน', got: (p) => count(p, 1) >= 15 },
  { id: 'secrets', name: 'คนที่หยุดดู', text: 'เจอความลับ 15 เรื่อง', got: (p) => count(p, 2) >= 15 },
  { id: 'all', name: 'ไม่มีอะไรถูกลืม', text: 'เจอความลับครบทั้ง 30 เรื่อง', got: (p) => count(p, 2) >= 30 },
  { id: 'stars', name: 'ดาวเต็มฟ้า', text: 'เก็บดาวครบ 90 ดวง', got: (p) => count(p, 0) + count(p, 1) + count(p, 2) >= 90 },
  { id: 'five', name: 'ห้าวันพรุ่งนี้', text: 'เห็นฉากจบครบทั้งห้าแบบ', got: (p) => new Set((p.endings ?? []).map((e) => e.split(':')[0])).size >= 5 },
];

/** Names of what the newer game has and the older one had not. */
export const earnedBetween = (before: Progress, after: Progress): string[] =>
  MEMORIES.filter((m) => m.got(after) && !m.got(before)).map((m) => m.name);

export const endingsSeen = (p: Progress) => new Set((p.endings ?? []).map((e) => e.split(':')[0]!));
