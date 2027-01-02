/** The wall chart of the shelter: knock the row, wait, knock the column. */
export const CHART = [
  ['คน', 'เด็ก', 'หมา', 'แพะ', 'รถ'],
  ['หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า'],
  ['หนาว', 'เจ็บ', 'หิว', 'มืด', 'สบายดี'],
  ['ซ้าย', 'ขวา', 'หน้า', 'หลัง', 'บน'],
  ['เปิด', 'รอ', 'ไป', 'ขอบคุณ', 'พ่อ'],
] as const;
export const MESSAGES = { hear: ['คน', 'สาม', 'หนาว', 'พ่อ'], send: ['คน', 'หนึ่ง', 'สบายดี'] } as const;
export type Mode = keyof typeof MESSAGES;

export const placeOf = (word: string): [row: number, column: number] => {
  const row = CHART.findIndex((r) => (r as readonly string[]).includes(word));
  return [row + 1, (CHART[row] as readonly string[]).indexOf(word) + 1];
};

/** Words that go through a door as knocks. */
export class Knock {
  found = 0;
  slips = 0;
  constructor(readonly mode: Mode) {}
  get words(): readonly string[] { return MESSAGES[this.mode]; }
  get word(): string | undefined { return this.words[this.found]; }
  get done(): boolean { return this.found >= this.words.length; }
  guess(word: string): boolean {
    if (word !== this.word) { this.slips++; return false; }
    this.found++;
    return true;
  }
  /** Two counted groups of knocks, when the player is the one who knocks. */
  strike(row: number, column: number): boolean { return this.guess(CHART[row - 1]?.[column - 1] ?? ''); }
}
