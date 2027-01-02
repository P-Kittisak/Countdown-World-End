import type { Stage, StageId } from '../engine/types';
import { stage11 } from './stage-1-1';
import { stage12 } from './stage-1-2';
import { stage13 } from './stage-1-3';
import { stage14 } from './stage-1-4';
import { stage15 } from './stage-1-5';
import { stage21 } from './stage-2-1';
import { stage22 } from './stage-2-2';
import { stage23 } from './stage-2-3';
import { stage24 } from './stage-2-4';
import { stage25 } from './stage-2-5';
import { stage31 } from './stage-3-1';
import { stage32 } from './stage-3-2';
import { stage33 } from './stage-3-3';
import { stage34 } from './stage-3-4';
import { stage35 } from './stage-3-5';
import { stage41 } from './stage-4-1';
import { stage42 } from './stage-4-2';
import { stage43 } from './stage-4-3';
import { stage44 } from './stage-4-4';
import { stage45 } from './stage-4-5';
import { stage51 } from './stage-5-1';
import { stage52 } from './stage-5-2';
import { stage53 } from './stage-5-3';
import { stage54 } from './stage-5-4';
import { stage55 } from './stage-5-5';
import { stage61 } from './stage-6-1';
import { stage62 } from './stage-6-2';
import { stage63 } from './stage-6-3';
import { stage64 } from './stage-6-4';
import { stage65 } from './stage-6-5';

/** Every stage that can be played. One that is planned but missing here shows on the timeline as not open yet. */
export const STAGES: Partial<Record<StageId, Stage>> = {
  '1-1': stage11, '1-2': stage12, '1-3': stage13, '1-4': stage14, '1-5': stage15,
  '2-1': stage21, '2-2': stage22, '2-3': stage23, '2-4': stage24, '2-5': stage25,
  '3-1': stage31, '3-2': stage32, '3-3': stage33, '3-4': stage34, '3-5': stage35,
  '4-1': stage41, '4-2': stage42, '4-3': stage43, '4-4': stage44, '4-5': stage45,
  '5-1': stage51, '5-2': stage52, '5-3': stage53, '5-4': stage54, '5-5': stage55,
  '6-1': stage61, '6-2': stage62, '6-3': stage63, '6-4': stage64, '6-5': stage65,
};

export interface Chapter {
  n: 1 | 2 | 3 | 4 | 5 | 6;
  place: string;
  /** Fits above a narrow column. */
  short?: string;
  /** Local clock when the shared hour starts. */
  clock: string;
  who: string;
  role: string;
  line: string;
  sky: string;
  stages: { id: StageId; title: string; tMinus: number }[];
}

const stages = (n: Chapter['n'], list: [string, number][]): Chapter['stages'] =>
  list.map(([title, minutes], i) => ({ id: `${n}-${i + 1}` as StageId, title, tMinus: minutes * 60 }));

export const CHAPTERS: Chapter[] = [
  { n: 1, place: 'กรุงเทพฯ', clock: '18:00', who: 'ขิม', role: 'วินมอเตอร์ไซค์ อาสากู้ภัย', line: 'รถเหลือคันเดียว คนเหลือเก้า', sky: 'col-thai',
    stages: stages(1, [['รถคันสุดท้าย', 60], ['ทุกซอยที่รู้จัก', 49], ['เสาส่งของท่าดาว', 36], ['ประตูน้ำ', 21], ['ดาดฟ้าชั้นเก้า', 6]]) },
  { n: 2, place: 'โตเกียว', clock: '20:00', who: 'ฮารุกิ', role: 'นายสถานีกะดึก', line: 'ทั้งชีวิตไม่เคยปล่อยรถออกช้า', sky: 'col-japan',
    stages: stages(2, [['ขบวนสุดท้าย', 58], ['เสียงประกาศ', 46], ['รางที่ถูกสลับ', 33], ['ที่นั่งคนขับ', 19], ['ชานชาลาหมายเลขสาม', 5]]) },
  { n: 3, place: 'แมริแลนด์', clock: '06:00', who: 'จูน', role: 'วิศวกรวงโคจร', line: 'มีจดหมาย 212 ฉบับที่ไม่มีใครเปิด', sky: 'col-usa',
    stages: stages(3, [['กล่องจดหมายเข้า', 59], ['เส้นที่ไม่ตรง', 47], ['คนที่ต้องเซ็น', 34], ['สามแผน', 22], ['ตอบกลับ', 7]]) },
  { n: 4, place: 'เทือกเขาแอลป์', short: 'แอลป์', clock: '12:00', who: 'เอเลียส', role: 'คนเฝ้าหลุมหลบภัย', line: 'ประตูหนักสิบสองตัน เปิดได้อีกครั้งเดียว', sky: 'col-europe',
    stages: stages(4, [['ประตูสิบสองตัน', 57], ['อากาศสำหรับสามร้อยคน', 44], ['ชั้นวางสุดท้าย', 31], ['คนที่มาทีหลัง', 16], ['ปิดประตู', 4]]) },
  { n: 5, place: 'วงโคจร', clock: '11:00', who: 'มะลิ', role: 'วิศวกรคนสุดท้ายบนสถานี', line: 'ชื่อเดียวกับดาวที่ต้องทำลาย', sky: 'col-orbit',
    stages: stages(5, [['ที่นั่งว่างหนึ่งที่', 60], ['บ้านอยู่ข้างล่าง', 42], ['ไฟไม่พอ', 28], ['นำทางตะเกียง', 20], ['ชื่อเดียวกัน', 15]]) },
  { n: 6, place: 'สิบปีหลังจากนั้น', clock: '', who: 'เปา', role: 'เด็กที่ท่าดาวในวันนั้น', line: 'ตามหาสิ่งที่ห้าคนทิ้งไว้', sky: 'col-after',
    stages: stages(6, [['ทะเบียนรถ', 0], ['โทรศัพท์ของยายสร้อย', 0], ['จดหมาย 212 ฉบับ', 0], ['หลังประตู', 0], ['ดาวที่ไม่ขยับ', 0]]) },
];
