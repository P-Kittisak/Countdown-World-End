import type { Stage, StageId, Who } from '../engine/types';
import { stage11 } from './stage-1-1';

/** Every stage that can be played today. The rest of the hour is on the timeline, marked as not open yet. */
export const STAGES: Partial<Record<StageId, Stage>> = { '1-1': stage11 };

export const NAMES: Record<Exclude<Who, 'story'>, string> = {
  khim: 'ขิม', radio: 'พี่หนึ่ง (วิทยุ)', speaker: 'เสียงตามสาย', nam: 'ครูน้ำ', pao: 'เปา',
  soi: 'ยายสร้อย', arthit: 'ลุงอาทิตย์', note: 'ลายมือบนกระดาษ',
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
    stages: stages(5, [['ที่นั่งว่างหนึ่งที่', 60], ['บ้านอยู่ข้างล่าง', 42], ['ไฟไม่พอ', 28], ['นำทางตะเกียง', 20], ['ชื่อเดียวกัน', 13]]) },
  { n: 6, place: 'สิบปีหลังจากนั้น', clock: '', who: 'เปา', role: 'เด็กที่ท่าดาวในวันนั้น', line: 'ตามหาสิ่งที่ห้าคนทิ้งไว้', sky: 'col-after',
    stages: stages(6, [['ทะเบียนรถ', 0], ['โทรศัพท์ของยายสร้อย', 0], ['จดหมาย 212 ฉบับ', 0], ['หลังประตู', 0], ['ดาวที่ไม่ขยับ', 0]]) },
];
