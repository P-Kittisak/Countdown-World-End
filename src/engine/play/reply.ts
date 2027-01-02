/** Seconds the sky stays open for one message. */
export const WINDOW = 40;
/** machine: what the computer suggests by itself. */
export const SENTENCES: { text: string; seconds: number; machine?: true }[] = [
  { text: 'ถึงครูอาทิตย์', seconds: 4 },
  { text: 'ข้อความนี้ส่งโดยอัตโนมัติ', seconds: 6, machine: true },
  { text: 'เราเปิดอ่านจดหมายของคุณแล้ว', seconds: 8 },
  { text: 'ครบทั้ง 212 ฉบับ', seconds: 5 },
  { text: 'คุณเป็นผู้ใช้ลำดับที่สำคัญของเรา', seconds: 11, machine: true },
  { text: 'เราควรได้อ่านตั้งแต่ฉบับแรก', seconds: 9 },
  { text: 'ตัวเลขของคุณถูกต้องทุกหน้า', seconds: 7 },
  { text: 'ตอนนี้มันกำลังช่วยทุกคนอยู่', seconds: 7 },
];

export class Reply {
  on = new Set<number>([1, 4]);
  slips = 0;
  toggle(i: number): void { if (!this.on.delete(i)) this.on.add(i); }
  get seconds(): number { return [...this.on].reduce((n, i) => n + SENTENCES[i]!.seconds, 0); }
  get human(): boolean { return ![...this.on].some((i) => SENTENCES[i]!.machine); }
  get done(): boolean { return this.human && this.seconds === WINDOW; }
  next(): { i: number; add: boolean } | null {
    const wrong = [...this.on].find((i) => SENTENCES[i]!.machine);
    if (wrong !== undefined) return { i: wrong, add: false };
    const i = SENTENCES.findIndex((s, k) => !s.machine && !this.on.has(k));
    return i < 0 ? null : { i, add: true };
  }
}
