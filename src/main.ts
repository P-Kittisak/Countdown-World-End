import '@fontsource/bai-jamjuree/400.css';
import '@fontsource/bai-jamjuree/600.css';
import '@fontsource/mali/500.css';
import '@fontsource/saira-extra-condensed/600.css';
import './style.css';
import './puzzles.css';
import { sound } from './audio';
import { clearProgress, emptyProgress, loadProgress, nextStage, pastFacts, record, saveProgress } from './engine/progress';
import type { Option, StageId } from './engine/types';
import { CHAPTERS, STAGES } from './story';
import { applyLook, openDialog } from './ui/dialogs';
import { h } from './ui/dom';
import { chapterRecap } from './ui/recap';
import { playStage } from './ui/stage';
import { timelineScreen } from './ui/timeline';
import { titleScreen } from './ui/title';

const app = document.querySelector<HTMLElement>('#app')!;
const ORDER = CHAPTERS.flatMap((c) => c.stages.map((s) => s.id));
let progress = loadProgress();
let leave: () => void = () => {};

function open(build: () => () => void): void {
  leave();
  app.replaceChildren();
  sound.quiet();
  leave = build();
}

function reset(): void {
  clearProgress();
  progress = emptyProgress();
  title();
}

const next = () => nextStage(progress, ORDER, (id) => !!STAGES[id]);

function title(): void {
  const id = next();
  open(() => titleScreen(app, { ...(id && { next: STAGES[id]! }), started: Object.keys(progress.stages).length > 0, play: (s) => play(s.id), timeline: () => timeline(), reset }));
}

function timeline(news?: { from: StageId; option: Option }): void {
  open(() => timelineScreen(app, { progress, next: next(), play, home: title, reset, ...(news && { news }) }));
}

function play(id: StageId): void {
  const stage = STAGES[id];
  if (!stage) return;
  open(() => playStage(app, stage, {
    ...(progress.stages[id] && { before: progress.stages[id] }),
    past: pastFacts(progress, id),
    finished: (result) => {
      progress = record(progress, id, result);
      if (!saveProgress(progress)) openDialog('บันทึกไม่ได้', [h('p', { textContent: 'เบราว์เซอร์ไม่ยอมให้เก็บข้อมูล เล่นต่อได้ แต่ความคืบหน้าจะหายเมื่อปิดหน้านี้' })]);
    },
    chapter: () => chapterRecap(progress, Number(id[0])),
    leave: (option) => timeline(option && { from: id, option }),
  }));
}

for (const tap of ['pointerup', 'click', 'keydown'] as const) addEventListener(tap, () => void sound.unlock(), true);
applyLook();
title();
