import { sound } from '../audio';
import { changeSettings, DEFAULTS, settings, type Settings } from '../engine/settings';
import { h, icon } from './dom';
import { canFill, fill, installed, isFull, isIPhone, onFill } from './fullscreen';
import { split } from './talk';

/** Opens a window over the game. Esc, the cross and a tap outside close it. */
export function openDialog(title: string, body: Node[]): HTMLDialogElement {
  const close = h('button', { className: 'round', type: 'button', ariaLabel: 'ปิด' }, icon('close'));
  const el = h('dialog', { ariaLabel: title }, h('header', {}, h('h2', { textContent: title }), close), ...body);
  close.onclick = () => el.close();
  el.addEventListener('click', (e) => { if (e.target === el) el.close(); });
  el.addEventListener('close', () => el.remove());
  // Keys meant for the window must not reach the game behind it.
  el.addEventListener('keydown', (e) => e.stopPropagation());
  document.body.append(el);
  el.showModal();
  sound.play('open');
  return el;
}

export function confirmDialog(title: string, text: string, yes: string, act: () => void): void {
  const go = h('button', { className: 'main-button', type: 'button', textContent: yes });
  const no = h('button', { className: 'plain-button', type: 'button', textContent: 'ยกเลิก' });
  const el = openDialog(title, [h('p', { textContent: text }), h('footer', {}, no, go)]);
  no.onclick = () => el.close();
  go.onclick = () => { el.close(); act(); };
}

/** Puts the settings that change how things look on the page. */
export function applyLook(): void {
  document.documentElement.style.setProperty('--text-size', String(settings.textSize));
  document.documentElement.style.setProperty('--bright', String(settings.bright));
  document.documentElement.classList.toggle('relit', settings.bright !== 1);
  document.documentElement.classList.toggle('calm', settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches);
}

const SAMPLE = 'เหลือเวลาอีกหนึ่งชั่วโมง ค่อย ๆ อ่านก็ได้';
const percent = (v: number) => `${Math.round(v * 100)}%`;

export function settingsDialog(extra: { reset?: () => void } = {}): void {
  const host = h('div', { className: 'settings' });
  const change = (patch: Partial<Settings>) => { changeSettings(patch); applyLook(); sound.refresh(); };

  const slider = (label: string, key: 'music' | 'ambience' | 'sfx' | 'textSize' | 'bright', min: number, max: number) => {
    const input = h('input', { type: 'range', min: String(min), max: String(max), step: '0.05', value: String(settings[key]) });
    const out = h('output', { textContent: percent(settings[key]) });
    input.oninput = () => { change({ [key]: Number(input.value) }); out.textContent = percent(settings[key]); };
    if (key === 'sfx') input.onchange = () => sound.play('pick');
    return h('label', { className: 'row' }, h('span', { textContent: label }), h('span', { className: 'amount' }, input, out));
  };
  const choice = <K extends 'timer' | 'textSpeed' | 'auto'>(label: string, key: K, options: [Settings[K], string][], note?: string, after?: () => void) => {
    const group = h('div', { className: 'segments', role: 'radiogroup', ariaLabel: label });
    group.append(...options.map(([value, name]) => {
      const b = h('button', { type: 'button', role: 'radio', textContent: name, ariaChecked: String(settings[key] === value) });
      b.onclick = () => { change({ [key]: value } as Partial<Settings>); for (const x of group.children) x.ariaChecked = String(x === b); sound.play('tap'); after?.(); };
      return b;
    }));
    return h('div', { className: 'row' }, h('span', {}, label, note ? h('small', { textContent: note }) : null), group);
  };
  const flip = (label: string, on: boolean, act: (on: boolean) => void, note?: string) => {
    const input = h('input', { type: 'checkbox', role: 'switch', checked: on });
    input.onchange = () => { act(input.checked); sound.play('tap'); };
    return h('label', { className: 'row' }, h('span', {}, label, note ? h('small', { textContent: note }) : null), input);
  };

  // A line of the game in the size and at the speed that are set.
  const said = document.createTextNode('');
  const unsaid = h('span', { className: 'unsaid' });
  const sample = h('p', { className: 'sample', ariaHidden: 'true' }, said, unsaid);
  let typing = 0;
  const type = (from: number) => {
    clearInterval(typing);
    const letters = split(SAMPLE);
    let i = from;
    const show = () => { said.data = letters.slice(0, i).join(''); unsaid.textContent = letters.slice(i).join(''); };
    if (!settings.textSpeed) i = letters.length;
    show();
    if (i < letters.length) typing = window.setInterval(() => { i++; show(); if (i % 3 === 1 && settings.typing) sound.play('type'); if (i >= letters.length) clearInterval(typing); }, settings.textSpeed);
  };

  const draw = () => {
    const full = canFill()
      ? [flip('เต็มจอ', isFull(), (on) => void fill(on).then(follow), matchMedia('(hover: hover)').matches ? 'กดปุ่ม F ได้ทุกเมื่อ' : undefined)]
      : isIPhone() && !installed() ? [h('p', { className: 'row tip' }, h('span', {}, 'เต็มจอ', h('small', { textContent: 'iPhone ขยายจากในเกมไม่ได้ ให้กดแชร์ใน Safari แล้วเลือก "เพิ่มไปยังหน้าจอโฮม" เกมที่เปิดจากไอคอนนั้นจะเต็มจอ แต่เซฟจะแยกจากในเบราว์เซอร์' })))] : [];
    full[0]?.classList.add('full');
    const levels = h('div', { className: `levels${settings.mute ? ' muted' : ''}` },
      slider('เพลง', 'music', 0, 1), slider('เสียงรอบตัว', 'ambience', 0, 1), slider('เอฟเฟกต์', 'sfx', 0, 1),
      flip('เสียงตอนข้อความขึ้น', settings.typing, (on) => { change({ typing: on }); type(0); }));
    const back = h('button', { className: 'plain-button', type: 'button', textContent: 'คืนค่าเริ่มต้น' });
    back.onclick = () => { change({ ...DEFAULTS }); draw(); sound.play('pick'); host.querySelector<HTMLButtonElement>('.restore button')!.focus({ preventScroll: true }); };
    host.replaceChildren(
      h('h3', { textContent: 'หน้าจอ' }), ...full,
      slider('ความสว่าง', 'bright', 0.8, 1.5),
      flip('ลดแสงวาบและการสั่น', settings.calm, (on) => change({ calm: on })),
      h('h3', { textContent: 'เสียง' }),
      flip('ปิดเสียงทั้งหมด', settings.mute, (on) => { change({ mute: on }); levels.classList.toggle('muted', on); }),
      levels,
      h('h3', { textContent: 'การอ่าน' }), sample,
      slider('ขนาดตัวอักษร', 'textSize', 0.85, 1.35),
      choice('ความเร็วข้อความ', 'textSpeed', [[42, 'ช้า'], [24, 'ปกติ'], [0, 'ขึ้นทันที']], undefined, () => type(0)),
      choice('ไปต่ออัตโนมัติ', 'auto', [['off', 'ปิด'], ['slow', 'ช้า'], ['normal', 'กลาง'], ['fast', 'เร็ว']], 'บทพูดเลื่อนเองเมื่ออ่านจบ แตะเพื่อข้ามได้เสมอ'),
      h('h3', { textContent: 'การเล่น' }),
      choice('จับเวลา', 'timer', [['normal', 'ปกติ'], ['eased', 'ผ่อนลง'], ['off', 'ปิด']], 'ปิดแล้วจะไม่ได้ดาวเวลา มีผลตั้งแต่เริ่มด่านครั้งถัดไป'),
      h('footer', { className: 'restore' }, wipe ?? null, back));
    type(Infinity);
  };
  const follow = () => { const box = host.querySelector<HTMLInputElement>('.full input'); if (box) box.checked = isFull(); };

  const wipe = extra.reset && h('button', { className: 'plain-button danger', type: 'button', textContent: 'ลบความคืบหน้าทั้งหมด' });
  if (wipe) wipe.onclick = () => confirmDialog('ลบความคืบหน้า', 'ดาวและทางเลือกทั้งหมดจะหายไป ย้อนกลับไม่ได้', 'ลบ', () => { el.close(); extra.reset!(); });
  draw();
  const el = openDialog('ตั้งค่า', [host]);
  const stop = onFill(follow);
  el.addEventListener('close', () => { stop(); clearInterval(typing); });
}
