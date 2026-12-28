import type { Face, Who } from '../engine/types';

export interface Person {
  name: string;
  /** The cut-out that shows them. Khim has one for each face instead. */
  art?: string;
  /** What the small portrait shows of it: the width of the cut-out and its place, in percent. */
  bust?: [width: number, x: number, y: number];
  /** Only a voice from far away. */
  far?: true;
}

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
  note: { name: 'ลายมือบนกระดาษ' },
};

/** The picture of whoever speaks, or nothing for voices and paper. */
export function figure(who: Who, face: Face, changed: Partial<Record<Who, string>> = {}): string {
  if (who === 'story') return '';
  return who === 'khim' ? `khim-${face}` : changed[who] ?? CAST[who].art ?? '';
}
