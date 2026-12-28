import { sound } from '../audio';
import { changeSettings, settings, type Settings } from '../engine/settings';
import { h, icon } from './dom';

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
  document.documentElement.classList.toggle('calm', settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches);
}

export function settingsDialog(extra: { reset?: () => void } = {}): void {
  const change = (patch: Partial<Settings>) => { changeSettings(patch); applyLook(); sound.refresh(); };
  const slider = (label: string, key: 'music' | 'ambience' | 'sfx' | 'textSize', min: number, max: number, step: number) => {
    const input = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(settings[key]) });
    input.oninput = () => change({ [key]: Number(input.value) });
    if (key === 'sfx') input.onchange = () => sound.play('pick');
    return h('label', { className: 'row' }, h('span', { textContent: label }), input);
  };
  const choice = <K extends 'timer' | 'textSpeed'>(label: string, key: K, options: [Settings[K], string][], note?: string) => {
    const group = h('div', { className: 'segments', role: 'radiogroup', ariaLabel: label });
    group.append(...options.map(([value, name]) => {
      const b = h('button', { type: 'button', role: 'radio', textContent: name, ariaChecked: String(settings[key] === value) });
      b.onclick = () => { change({ [key]: value } as Partial<Settings>); for (const x of group.children) x.ariaChecked = String(x === b); sound.play('tap'); };
      return b;
    }));
    return h('div', { className: 'row' }, h('span', {}, label, note ? h('small', { textContent: note }) : null), group);
  };
  const calm = h('input', { type: 'checkbox', checked: settings.calm });
  calm.onchange = () => change({ calm: calm.checked });
  const body: Node[] = [h('div', { className: 'settings' },
    slider('เพลง', 'music', 0, 1, 0.05), slider('เสียงรอบตัว', 'ambience', 0, 1, 0.05), slider('เอฟเฟกต์', 'sfx', 0, 1, 0.05),
    choice('จับเวลา', 'timer', [['normal', 'ปกติ'], ['eased', 'ผ่อนลง'], ['off', 'ปิด']], 'ปิดแล้วจะไม่ได้ดาวเวลา มีผลตั้งแต่เริ่มด่านครั้งถัดไป'),
    choice('ข้อความ', 'textSpeed', [[42, 'ช้า'], [24, 'ปกติ'], [0, 'ขึ้นทันที']]),
    slider('ขนาดตัวอักษร', 'textSize', 0.85, 1.35, 0.05),
    h('label', { className: 'row' }, h('span', {}, 'ลดแสงวาบและการสั่น'), calm),
  )];
  if (extra.reset) {
    const wipe = h('button', { className: 'plain-button danger', type: 'button', textContent: 'ลบความคืบหน้าทั้งหมด' });
    wipe.onclick = () => confirmDialog('ลบความคืบหน้า', 'ดาวและทางเลือกทั้งหมดจะหายไป ย้อนกลับไม่ได้', 'ลบ', () => { el.close(); extra.reset!(); });
    body.push(h('footer', {}, wipe));
  }
  const el = openDialog('ตั้งค่า', body);
}
