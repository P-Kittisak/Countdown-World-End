import type { Face, Hero, StageId, Who } from '../engine/types';

export interface Person {
  name: string;
  /** The cut-out that shows them. Heroes have one for each face instead. */
  art?: string;
  /** What the small portrait shows of it: the width of the cut-out and its place, in percent. */
  bust?: [width: number, x: number, y: number];
  /** Only a voice from far away. */
  far?: true;
}

/** Who the player is, chapter by chapter. */
export const HEROES: readonly Hero[] = ['khim', 'haruki', 'june', 'elias', 'mali5', 'pao19'];
export const FACES: readonly Face[] = ['neutral', 'serious', 'worried', 'smile', 'surprised'];
export const heroOf = (id: StageId): Hero => HEROES[Number(id[0]) - 1]!;

export const CAST: Record<Exclude<Who, 'story'>, Person> = {
  khim: { name: 'ขิม', bust: [235, 47, 3] },
  radio: { name: 'พี่หนึ่ง (วิทยุ)', far: true },
  speaker: { name: 'เสียงตามสาย', far: true },
  nam: { name: 'ครูน้ำ', art: 'nam', bust: [311, 45, 0] },
  pao: { name: 'เปา', art: 'nam', bust: [338, 0, 50] },
  soi: { name: 'ยายสร้อย', art: 'soi', bust: [145, 48, 0] },
  arthit: { name: 'ลุงอาทิตย์', art: 'arthit', bust: [163, 53, 0] },
  one: { name: 'พี่หนึ่ง', art: 'one', bust: [150, 40, 0] },
  police: { name: 'จ่าเวียง', art: 'police', bust: [170, 55, 0] },
  dean: { name: 'พยาบาลเดือน', art: 'dean', bust: [124, 47, 0] },
  prae: { name: 'แพร' },
  monk: { name: 'หลวงพ่อ', art: 'monk', bust: [170, 50, 0] },
  boat: { name: 'เสียงจากเรือ', far: true },
  mali: { name: 'มะลิ (สถานีอวกาศฮาร์เบอร์)', far: true },
  chat: { name: 'ลุงชาติ', art: 'chat', bust: [180, 46, 5] },

  haruki: { name: 'ฮารุกิ', bust: [230, 50, 3] },
  ton: { name: 'ต้น', art: 'ton', bust: [198, 39, 0] },
  kudo: { name: 'หัวหน้าคุโด', art: 'kudo', bust: [120, 47, 0] },
  hana: { name: 'คุณยายฮานะ', art: 'hana', bust: [121, 50, 0] },
  mio: { name: 'มิโอะ', art: 'mio', bust: [174, 48, 0] },
  station: { name: 'เสียงประกาศสถานี', far: true },
  wire: { name: 'สถานีก่อนหน้า (วิทยุ)', far: true },

  june: { name: 'จูน', bust: [215, 50, 0] },
  theo: { name: 'ธีโอ', art: 'theo', bust: [118, 53, 0] },
  ward: { name: 'ผู้อำนวยการวอร์ด', art: 'ward', bust: [106, -4, 0] },
  rosa: { name: 'โรซา', art: 'rosa', bust: [147, 47, 0] },
  ryder: { name: 'ไรเดอร์', art: 'ryder', bust: [129, 39, 0] },
  harbour: { name: 'มะลิ (สถานีอวกาศฮาร์เบอร์)', far: true },

  elias: { name: 'เอเลียส', bust: [225, 48, 2] },
  marta: { name: 'หมอมาร์ตา', art: 'marta', bust: [130, 63, 0] },
  jonas: { name: 'โยนาส', art: 'jonas', bust: [159, 46, 0] },
  lina: { name: 'ลีนา', art: 'lina', bust: [159, 82, 0] },
  urs: { name: 'ลุงอูร์ส', art: 'urs', bust: [151, 6, 0] },
  anna: { name: 'อันนา' },
  outside: { name: 'เสียงเคาะจากข้างนอก', far: true },
  far: { name: 'เสียงในวิทยุคลื่นสั้น', far: true },

  mali5: { name: 'มะลิ', bust: [215, 52, 5] },
  anya: { name: 'อันยา', art: 'anya', bust: [145, 65, 0] },
  mateo: { name: 'มาเตโอ', art: 'mateo', bust: [145, 56, 0] },
  june5: { name: 'จูน (แมริแลนด์)', far: true },
  father: { name: 'พ่อ (ท่าดาว)', far: true },

  pao19: { name: 'เปา', bust: [225, 50, 4] },
  khim35: { name: 'พี่ขิม', art: 'khim35', bust: [146, 34, 0] },
  ton34: { name: 'ต้น', art: 'ton34', bust: [152, 35, 0] },
  june48: { name: 'จูน', art: 'june48', bust: [132, 50, 0] },
  lina18: { name: 'ลีนา', art: 'lina18', bust: [121, 44, 0] },
  soi10: { name: 'เสียงที่ยายสร้อยฝากไว้', far: true },
  malifar: { name: 'เสียงจากวงโคจร', far: true },

  note: { name: 'ลายมือบนกระดาษ' },
};

export const isHero = (who: Who): who is Hero => (HEROES as readonly Who[]).includes(who);

/** The picture of whoever speaks, or nothing for voices and paper. */
export function figure(who: Who, face: Face, changed: Partial<Record<Who, string>> = {}): string {
  if (who === 'story') return '';
  return isHero(who) ? `${who}-${face}` : changed[who] ?? CAST[who].art ?? '';
}
