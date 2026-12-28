import type { RouteMap } from '../engine/route';

export interface Place {
  name: string;
  /** Where it stands on the map: on a wide sheet of 1000 x 580, and on a tall one of 600 x 930. */
  wide: [number, number];
  tall: [number, number];
}

export const PLACES: Record<string, Place> = {
  cross: { name: 'สี่แยก', wide: [85, 300], tall: [300, 72] },
  market: { name: 'ตลาด', wide: [225, 128], tall: [100, 165] },
  barber: { name: 'ร้านตัดผม', wide: [235, 452], tall: [500, 165] },
  school: { name: 'โรงเรียน', wide: [402, 78], tall: [88, 335] },
  court: { name: 'สนามบาส', wide: [395, 288], tall: [300, 290] },
  garage: { name: 'อู่ลุงชาติ', wide: [410, 500], tall: [526, 352] },
  ice: { name: 'โรงน้ำแข็ง', wide: [572, 178], tall: [152, 512] },
  temple: { name: 'วัดท่าดาว', wide: [572, 392], tall: [398, 500] },
  shrine: { name: 'ศาลเจ้า', wide: [738, 82], tall: [84, 706] },
  bridge: { name: 'สะพานปูน', wide: [745, 284], tall: [286, 662] },
  dog: { name: 'ตรอกหมา', wide: [738, 498], tall: [508, 706] },
  pier: { name: 'ท่าน้ำ', wide: [912, 330], tall: [300, 846] },
};

/**
 * Found by trying hundreds of thousands of closing times: exactly one way is left, it takes six moves,
 * and every way that would be shorter on an ordinary evening shuts one move too soon.
 */
export const THA_DAO: RouteMap = {
  start: 'cross',
  goal: 'pier',
  roads: [
    { a: 'cross', b: 'market', shuts: 6 }, { a: 'cross', b: 'barber', shuts: 6 }, { a: 'cross', b: 'court', shuts: 7 },
    { a: 'market', b: 'school', shuts: 7 }, { a: 'market', b: 'court', shuts: 4 },
    { a: 'barber', b: 'court', shuts: 5 }, { a: 'barber', b: 'garage', shuts: 1 },
    { a: 'school', b: 'ice', shuts: 6 }, { a: 'school', b: 'shrine', shuts: 3 },
    { a: 'court', b: 'ice', shuts: 3 }, { a: 'court', b: 'temple', shuts: 1 },
    { a: 'garage', b: 'temple', shuts: 3 }, { a: 'garage', b: 'dog', shuts: 6 },
    { a: 'ice', b: 'shrine', shuts: 8 }, { a: 'ice', b: 'bridge', shuts: 4 },
    { a: 'temple', b: 'bridge', shuts: 4 }, { a: 'temple', b: 'dog', shuts: 7 },
    { a: 'shrine', b: 'pier', shuts: 3 }, { a: 'bridge', b: 'pier', shuts: 3 }, { a: 'bridge', b: 'dog', shuts: 2 },
    // Too narrow for a fire engine, so nobody shuts it. A pickup fits with its mirrors folded.
    { a: 'dog', b: 'pier' },
  ],
};
