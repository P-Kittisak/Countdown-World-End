// How every picture in the game is asked for. One look, one place, so nothing drifts between the chapters.
// The too-bright star is never painted here: the game draws it, so it sits and grows the same way in every scene.

export const LOOK = 'Very thin delicate lineart, soft cel shading with gentle gradients, glossy hair highlights, large detailed expressive anime eyes, television anime key visual quality';
export const PAINTED = 'Cinematic anime film background art, painterly gouache brushwork, soft edges without outlines, rich atmospheric light, glowing haze, fine detail, clear perspective';

const NO = 'worst quality, low quality, blurry, jpeg artifacts, artist name, signature, watermark, text, letters, numbers, logo, signboard text, 3d render, photo, realistic';
export const NO_BODY = `${NO}, white outline, sticker, extra fingers, missing fingers, fused fingers, bad hands, extra arms, extra legs, thick outline, bold lineart, western cartoon, comic style, flat color, nsfw, sensitive, cleavage, bare midriff, short skirt, tight clothes, cropped head`;
export const NO_PEOPLE = `${NO}, thick outline, bold lineart, comic style, flat color, western cartoon, people, person, 1girl, 1boy, crowd, animal, moon, sun disc, fireworks, distorted perspective`;

export const scene = (text, extra = {}) => ({
  width: 1344, height: 768, negative: NO_PEOPLE,
  positive: `masterpiece, best quality, newest, highres, safe, scenery, no humans, background. ${text} ${PAINTED}, no people.`, ...extra,
});
export const person = (text, extra = {}) => ({
  width: 896, height: 1344, negative: NO_BODY,
  positive: `masterpiece, best quality, newest, highres, safe, original character. ${text} Front view, space above the head. ${LOOK}. Plain flat light grey background, simple background.`, ...extra,
});
export const event = (text, extra = {}) => ({
  width: 1344, height: 768, negative: NO_BODY,
  positive: `masterpiece, best quality, newest, highres, safe, original character, detailed background, event illustration. ${text} Cinematic composition, ${LOOK}, painted scenic background.`, ...extra,
});
export const column = (text, extra = {}) => ({
  width: 704, height: 1408, negative: NO_PEOPLE,
  positive: `masterpiece, best quality, newest, highres, safe, scenery, no humans, background, tall vertical composition. ${text} ${PAINTED}, no people.`, ...extra,
});
export const NO_ANIMAL = NO;
/** Adds words to what a picture must not show. */
export const not = (words, base = NO_BODY) => ({ negative: `${base}, ${words}` });
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
