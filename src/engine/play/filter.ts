export const RULES = ['often', 'numbers', 'hand', 'urgent', 'daily', 'picture'] as const;
export type Rule = (typeof RULES)[number];

/** Everything that came in over eleven years, by kind. */
export const PILES: { name: string; n: number; rules: Rule[] }[] = [
  { name: 'ครูคนหนึ่งในกรุงเทพฯ', n: 212, rules: ['often', 'numbers', 'hand'] },
  { name: 'ใบปลิวขายหลุมหลบภัย', n: 1122, rules: ['often', 'urgent', 'picture'] },
  { name: 'รายงานอัตโนมัติจากสถานีตรวจอากาศ', n: 688, rules: ['often', 'numbers', 'daily'] },
  { name: 'คำทำนายวันสิ้นโลก', n: 402, rules: ['hand', 'urgent', 'picture'] },
  { name: 'รูปวาดจากเด็กประถม', n: 187, rules: ['hand', 'picture'] },
  { name: 'คนที่เห็นไฟบนเครื่องบิน', n: 146, rules: ['numbers', 'urgent', 'picture'] },
  { name: 'จดหมายรักถึงดวงจันทร์', n: 118, rules: ['often', 'hand', 'urgent'] },
  { name: 'นักข่าวขอสัมภาษณ์', n: 96, rules: ['urgent', 'daily'] },
  { name: 'การบ้านเลขที่ส่งผิดที่อยู่', n: 50, rules: ['numbers', 'hand'] },
];
export const TOTAL = PILES.reduce((n, p) => n + p.n, 0);
/** The machine only takes this many rules at once. */
export const SLOTS = 3;

export class Sieve {
  on = new Set<Rule>();
  slips = 0;
  toggle(r: Rule): boolean {
    if (this.on.delete(r)) return true;
    if (this.on.size >= SLOTS) return false;
    this.on.add(r);
    return true;
  }
  get left() { return PILES.filter((p) => [...this.on].every((r) => p.rules.includes(r))); }
  get count(): number { return this.left.reduce((n, p) => n + p.n, 0); }
  get done(): boolean { return this.left.length === 1 && this.left[0] === PILES[0]; }
  /** A rule to take away, or else one that is missing. */
  next(): { rule: Rule; add: boolean } | null {
    const want = PILES[0]!.rules;
    const wrong = [...this.on].find((r) => !want.includes(r));
    if (wrong) return { rule: wrong, add: false };
    const missing = want.find((r) => !this.on.has(r));
    return missing ? { rule: missing, add: true } : null;
  }
}
