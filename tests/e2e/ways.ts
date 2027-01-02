import type { EndingId } from '../../src/story/outcome';
import type { Choices } from './play';

/** Choices that lead to each end of the story, as few as it takes. */
export const WAYS: Record<EndingId, Choices> = {
  noon: { '1-1': 'arthit', '1-3': 'send', '3-2': 'teacher', '5-2': 'maryland', '5-3': 'heat', '5-4': 'stay' },
  rain: { '1-1': 'kids', '1-3': 'send', '1-4': 'wait', '2-2': 'truth', '2-3': 'send', '2-5': 'wait', '3-2': 'teacher', '5-2': 'maryland', '5-3': 'spare', '5-4': 'home' },
  lights: { '1-1': 'arthit', '1-3': 'send', '1-4': 'shut', '2-2': 'promise', '2-3': 'keep', '2-5': 'leave', '3-2': 'teacher', '4-1': 'listed', '4-3': 'stores', '4-4': 'shut', '5-2': 'home', '5-3': 'spare', '5-4': 'home' },
  mountain: { '1-1': 'kids', '1-3': 'light', '1-4': 'wait', '2-2': 'truth', '2-3': 'send', '2-5': 'wait', '3-2': 'model', '5-2': 'home', '5-3': 'spare', '5-4': 'home' },
  silence: { '1-1': 'kids', '1-3': 'light', '1-4': 'shut', '2-2': 'promise', '2-3': 'keep', '2-5': 'leave', '3-2': 'model', '4-1': 'listed', '4-3': 'stores', '4-4': 'shut', '5-2': 'home', '5-3': 'spare', '5-4': 'home' },
};
