import type { Face, Hero, Line, Who } from '../engine/types';

/** Short ways to write what people say. */
export const say = (who: Who, text: string): Line => ({ who, text });
const hero = (who: Hero) => (text: string, face?: Face): Line => ({ who, text, ...(face && { face }) });
export const khim = hero('khim');
export const haruki = hero('haruki');
export const june = hero('june');
export const elias = hero('elias');
export const mali = hero('mali5');
export const pao = hero('pao19');
export const story = (text: string): Line => ({ who: 'story', text });
export const note = (text: string): Line => ({ who: 'note', text });

/** Lines that are only said when something is known or was done, such as '1-1:kids'. Several facts are joined with a plus. */
export const when = (facts: string, ...lines: Line[]): Line[] => lines.map((l) => ({ ...l, needs: [...(l.needs ?? []), ...facts.split('+')] }));
export const unless = (facts: string, ...lines: Line[]): Line[] => lines.map((l) => ({ ...l, not: [...(l.not ?? []), ...facts.split('+')] }));
