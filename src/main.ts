import '@fontsource/bai-jamjuree/400.css';
import '@fontsource/bai-jamjuree/600.css';
import '@fontsource/mali/500.css';
import '@fontsource/saira-extra-condensed/600.css';
import './style.css';
import { sound } from './audio';
import { clearProgress, emptyProgress, loadProgress, record, saveProgress } from './engine/progress';
import type { Option, StageId } from './engine/types';
import { STAGES } from './story';
import { applyLook, openDialog } from './ui/dialogs';
import { h } from './ui/dom';
import { playStage } from './ui/stage';
import { timelineScreen } from './ui/timeline';
import { titleScreen } from './ui/title';

const app = document.querySelector<HTMLElement>('#app')!;
let progress = loadProgress();
let leave: () => void = () => {};

function open(build: () => () => void): void {
  leave();
  app.replaceChildren();
  sound.engine(false);
  sound.crank(false);
  leave = build();
}

function reset(): void {
  clearProgress();
  progress = emptyProgress();
  title();
}

const title = () => open(() => titleScreen(app, { play: () => play('1-1'), timeline: () => timeline(), reset, started: !!progress.stages['1-1'] }));

function timeline(news?: { from: StageId; option: Option }): void {
  const ripple = news?.option.ripples[0];
  open(() => timelineScreen(app, { progress, play, home: title, reset, ...(ripple && { news: { from: news!.from, ripple } }) }));
}

function play(id: StageId): void {
  const stage = STAGES[id];
  if (!stage) return;
  open(() => playStage(app, stage, {
    first: !progress.stages[id],
    finished: (result) => {
      progress = record(progress, id, result);
      if (!saveProgress(progress)) openDialog('บันทึกไม่ได้', [h('p', { textContent: 'เบราว์เซอร์ไม่ยอมให้เก็บข้อมูล เล่นต่อได้ แต่ความคืบหน้าจะหายเมื่อปิดหน้านี้' })]);
    },
    leave: (option) => timeline(option && { from: id, option }),
  }));
}

for (const tap of ['pointerup', 'click', 'keydown'] as const) addEventListener(tap, () => void sound.unlock(), true);
applyLook();
title();
