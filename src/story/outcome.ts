import type { StageId } from '../engine/types';

/** aim: how well the interceptor strikes. people: how many are somewhere safe. */
export interface Weight { name: string; aim?: number; people?: number }
export type Choices = Partial<Record<StageId, string>>;

export const DECISIONS: Partial<Record<StageId, Record<string, Weight>>> = {
  '1-1': { kids: { name: 'เด็กสามคนไปก่อน', people: 1 }, elders: { name: 'ผู้เฒ่าไปก่อน', people: 1 }, arthit: { name: 'ครูอาทิตย์กับกล่องไปก่อน', aim: 1 } },
  '1-2': { stop: { name: 'หยุดช่วยรถพยาบาล' }, go: { name: 'ขับต่อ' } },
  '1-3': { send: { name: 'ไฟให้เครื่องส่ง', aim: 1 }, light: { name: 'ไฟให้บันได', people: 1 } },
  '1-4': { wait: { name: 'รอเรือฝั่งโน้น', people: 1 }, shut: { name: 'ปิดประตูน้ำ' } },
  '1-5': { chat: { name: 'โทรหาลุงชาติ' }, all: { name: 'ประกาศให้ทุกคน' }, quiet: { name: 'วางสายแล้วนั่งด้วยกัน' } },
  '2-1': { open: { name: 'เปิดประตูตั๋ว' }, queue: { name: 'เรียงคิว' } },
  '2-2': { truth: { name: 'บอกว่าที่ไม่พอ', people: 1 }, promise: { name: 'บอกว่ามีขบวนหน้า' } },
  '2-3': { send: { name: 'ส่งขบวนเปล่าไปรับ', people: 1 }, keep: { name: 'เก็บขบวนไว้' } },
  '2-4': { ton: { name: 'ให้ต้นขับ' }, self: { name: 'ขับเอง' } },
  '2-5': { leave: { name: 'ออกตรงเวลา' }, wait: { name: 'รออีกหนึ่งนาที', people: 1 } },
  '3-1': { team: { name: 'บอกทีมทันที' }, check: { name: 'เช็กเองก่อน' } },
  '3-2': { teacher: { name: 'เชื่อครูอาทิตย์', aim: 1 }, model: { name: 'เชื่อแบบจำลอง' } },
  '3-3': { admit: { name: 'ยอมรับว่าเราพลาด' }, cover: { name: 'บอกว่าเป็นข้อมูลใหม่' } },
  '3-4': { centre: { name: 'ยิงกลาง' }, edge: { name: 'ยิงขอบ', people: 1 }, wait: { name: 'รอข้อมูลจากท่าดาว' } },
  '3-5': { sorry: { name: 'ขอโทษ' }, thanks: { name: 'ขอบคุณ' }, path: { name: 'ส่งเส้นทางจริงให้' } },
  '4-1': { everyone: { name: 'เปิดให้ทุกคน', people: 1 }, listed: { name: 'เฉพาะคนในทะเบียน' } },
  '4-2': { clinic: { name: 'ปิดห้องพยาบาล' }, seeds: { name: 'ปิดห้องเมล็ดพันธุ์' } },
  '4-3': { people: { name: 'เก็บคน', people: 1 }, stores: { name: 'เก็บเสบียง' } },
  '4-4': { open: { name: 'เปิดอีกครั้ง', people: 1 }, shut: { name: 'ไม่เปิด' } },
  '4-5': { inside: { name: 'ปิดจากข้างใน' }, outside: { name: 'ปิดจากข้างนอก' } },
  '5-1': { all: { name: 'ให้ทุกคนกลับ' }, one: { name: 'ขอให้คนหนึ่งอยู่' } },
  '5-2': { maryland: { name: 'หันเสาไปแมริแลนด์', aim: 1 }, home: { name: 'หันเสาไปท่าดาว' } },
  '5-3': { heat: { name: 'ตัดความร้อนของตัวเอง', aim: 1 }, spare: { name: 'ตัดเสาสำรอง' } },
  '5-4': { stay: { name: 'อยู่นำทาง', aim: 2 }, home: { name: 'กลับบ้าน' } },
  '5-5': { father: { name: 'พูดกับพ่อ' }, world: { name: 'พูดกับทุกคน' }, none: { name: 'ไม่พูดอะไร' } },
  // Ten years later nothing is left to choose but one letter.
  '6-1': { found: { name: 'พบป้ายทะเบียน' } },
  '6-2': { found: { name: 'ฟังเสียงที่ฝากไว้' } },
  '6-3': { found: { name: 'อ่านจดหมาย' } },
  '6-4': { found: { name: 'เคาะประตู' } },
  '6-5': { open: { name: 'เปิดอ่าน' }, keep: { name: 'วางไว้ก่อน' } },
};

export const ENDINGS = {
  noon: 'เที่ยงวันธรรมดา',
  rain: 'ฝนดาวตก',
  lights: 'เมืองที่เหลือแต่ไฟ',
  mountain: 'ใต้ภูเขา',
  silence: 'ไม่มีใครรับสาย',
} as const;
export type EndingId = keyof typeof ENDINGS;

/** What an ending means for the years after it, as facts. many: whoever was met in the hour is still around. dark: the sky was covered for years. */
export const WORLD: Record<EndingId, string[]> = {
  noon: ['end:noon', 'end:many'], rain: ['end:rain', 'end:many'], lights: ['end:lights', 'end:few'],
  mountain: ['end:mountain', 'end:many', 'end:dark'], silence: ['end:silence', 'end:few', 'end:dark'],
};

export function totals(choices: Choices): { aim: number; people: number } {
  let aim = 0;
  let people = 0;
  for (const [stage, id] of Object.entries(choices) as [StageId, string][]) {
    const w = DECISIONS[stage]?.[id];
    aim += w?.aim ?? 0;
    people += w?.people ?? 0;
  }
  // Waiting for the teacher's data helps only if chapter 1 sent it.
  if (choices['3-4'] === 'wait') aim += choices['1-3'] === 'send' ? 1 : -1;
  return { aim, people };
}

export function ending(choices: Choices): EndingId {
  const { aim, people } = totals(choices);
  if (aim >= 5) return 'noon';
  if (aim >= 3) return people >= 5 ? 'rain' : 'lights';
  return people >= 5 ? 'mountain' : 'silence';
}
