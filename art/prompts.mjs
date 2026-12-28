// What every picture in the game is asked to be. One look, one list, so nothing drifts.
// The too-bright star is never painted here: the game draws it, so it sits and grows the same way in every scene.

const LOOK = 'Very thin delicate lineart, soft cel shading with gentle gradients, glossy hair highlights, large detailed expressive anime eyes, television anime key visual quality';
const PAINTED = 'Cinematic anime film background art, painterly gouache brushwork, soft edges without outlines, rich atmospheric light, glowing haze, fine detail, clear perspective';
const DUSK = 'The sky fades from deep orange at the horizon through rose to indigo above, clear empty sky, long soft shadows, warm rim light';

const NO = 'worst quality, low quality, blurry, jpeg artifacts, artist name, signature, watermark, text, letters, numbers, logo, signboard text, 3d render, photo, realistic';
const NO_BODY = `${NO}, white outline, sticker, extra fingers, missing fingers, fused fingers, bad hands, extra arms, extra legs, thick outline, bold lineart, western cartoon, comic style, flat color, nsfw, sensitive, cleavage, bare midriff, short skirt, tight clothes, cropped head`;
const NO_PEOPLE = `${NO}, thick outline, bold lineart, comic style, flat color, western cartoon, people, person, 1girl, 1boy, crowd, animal, moon, sun disc, fireworks, distorted perspective`;

const scene = (text, extra = {}) => ({
  width: 1344, height: 768, negative: NO_PEOPLE,
  positive: `masterpiece, best quality, newest, highres, safe, scenery, no humans, background. ${text} ${PAINTED}, no people.`, ...extra,
});
const person = (text, extra = {}) => ({
  width: 896, height: 1344, negative: NO_BODY,
  positive: `masterpiece, best quality, newest, highres, safe, original character. ${text} Front view, space above the head. ${LOOK}. Plain flat light grey background, simple background.`, ...extra,
});
const event = (text, extra = {}) => ({
  width: 1344, height: 768, negative: NO_BODY,
  positive: `masterpiece, best quality, newest, highres, safe, original character, detailed background, event illustration. ${text} Cinematic composition, ${LOOK}, painted scenic background.`, ...extra,
});
const column = (text, extra = {}) => ({
  width: 704, height: 1408, negative: NO_PEOPLE,
  positive: `masterpiece, best quality, newest, highres, safe, scenery, no humans, background, tall vertical composition. ${text} ${PAINTED}, no people.`, ...extra,
});

export const KHIM = 'an adult 25-year-old Thai woman with a soft youthful feminine face, light tan skin, dark brown hair with choppy bangs and a messy low side ponytail tied with an orange band resting on her shoulder, large bright amber eyes with detailed irises, wearing a navy blue rescue volunteer jacket with orange reflective stripes and rolled-up sleeves over a white t-shirt, black fingerless gloves, a small two-way radio clipped to her chest, a small white jasmine garland around her left wrist and loose dark cargo pants';

export const PROMPTS = {
  yard: scene(`The front yard of a small community rescue station beside a canal in old Bangkok. An old white pickup truck with a broad orange stripe is parked at the left, seen from the front three-quarter view with its hood closed. At the right stands a colorful Thai party sound truck stacked with a wall of big black loudspeakers. A small red motorcycle leans near the wall in the middle. Corrugated iron roof, potted plants, tangled power lines overhead, damp concrete ground reflecting the light. ${DUSK}.`),
  radio: scene(`Interior of a small cluttered community rescue radio room in old Bangkok in the evening. A wooden desk with an old two-way radio set and a desk microphone in the center, a red metal toolbox on a workbench at the left, a cork notice board with a few pinned yellowed newspaper clippings and blank notes on the wall at the right, a small wooden key rack with hooks and a few keys on the wall between them, an electric fan, an orange rescue helmet. Warm orange evening light falls through a louvered window.`),
  pier: scene(`A wooden canal pier in an old Bangkok riverside community. A small ornate Thai spirit house on a white pedestal with flower garlands and little offerings stands at the far left. Old wooden stilt houses with tin roofs line the canal, a moored long-tail boat, still water mirroring the sky, wide empty wooden deck in the foreground. ${DUSK}.`),

  khim: person(`1girl, solo. ${KHIM[0].toUpperCase()}${KHIM.slice(1)}. She stands facing the viewer with relaxed arms, calm, warm, quick-witted and determined, small closed mouth. Slim natural build. Cowboy shot, looking at viewer.`,
    { negative: `${NO_BODY}, multiple girls, child, loli, police, military uniform, weapon, badge text, man, masculine, muscular, broad shoulders, exposed forehead, half-closed eyes, smug` }),
  nam: person(`1woman, 3 children, group. An adult 31-year-old Thai primary school teacher with shoulder-length black hair, round glasses and a kind tired smile, wearing a pale yellow blouse and a long brown skirt, stands holding hands with three small Thai children in white collared shirts and navy shorts with small colorful nylon backpacks: a tall boy with short spiky black hair and a clever curious look, a cheerful girl with two short braids and a smaller boy with a round bowl cut hugging a green dinosaur toy. Full body group shot, looking at viewer, wholesome.`,
    { negative: `${NO_BODY}, crying, scary, uniform text, randoseru, leather satchel, child age number` }),
  soi: person(`1woman, solo, old woman. A small cheerful 78-year-old Thai grandmother with short white hair, deep smile wrinkles, wearing a lace-trimmed cream blouse and a dark purple patterned Thai sarong, sits upright on a low wooden stool and holds a plump black cat in her arms. A small cloth bag hangs from her elbow. Full body, looking at viewer.`,
    { negative: `${NO_BODY}, young, multiple people, witch, scary` }),
  arthit: person(`1man, solo, old man. A thin upright 71-year-old retired Thai physics teacher with neatly combed grey hair, thin metal glasses and a short grey moustache, wearing a faded light blue short-sleeved shirt with pens in the chest pocket and brown trousers, holds a big worn cardboard archive box tied with string against his chest with both arms. Quiet, stubborn, gentle eyes. Full body, looking at viewer.`,
    { negative: `${NO_BODY}, young, multiple people, evil, muscular` }),

  title: event(`From behind, 1girl, solo. ${KHIM[0].toUpperCase()}${KHIM.slice(1)}, sits sideways on a small red motorcycle at the right side of the picture on a canal bridge, looking up at the sky away from the viewer. Below, a wide view over old Bangkok: a canal, wooden houses, tin roofs, temple spires and distant towers with few lights on. Huge open sky fills the left and upper two thirds of the picture. ${DUSK}. Quiet, still, melancholic.`,
    { negative: `${NO_BODY}, moon, sun disc, multiple girls, looking at viewer` }),
  'title-tall': event(`From behind, 1girl, solo. ${KHIM[0].toUpperCase()}${KHIM.slice(1).replace('with orange reflective stripes and rolled-up sleeves', 'with a single plain orange band across the back and pale grey rolled-up cuffs')}, sits sideways on a small red motorcycle on a canal bridge at the bottom of the picture, looking up at the sky away from the viewer. Below, a view over old Bangkok: a canal, wooden houses, tin roofs, temple spires and distant towers with few lights on. Huge open sky fills the upper two thirds. ${DUSK}. Quiet, still, melancholic.`,
    { width: 832, height: 1408, negative: `${NO_BODY}, moon, sun disc, multiple girls, looking at viewer` }),

  'cg-kids': event(`4 people, 1woman, 2boys, 1girl. The open back of an old white pickup truck driving away on a grey asphalt road, seen from behind over the closed tailgate. In front a 9-year-old Thai boy with short spiky black hair, a white collared shirt and a red backpack leans on the tailgate, looking at the viewer with a small brave smile. Behind him a 31-year-old Thai teacher with shoulder-length black hair, round glasses and a pale yellow blouse sits with one arm around a little girl with two braids. Beside them a smaller boy with a bowl cut hugs a green dinosaur plush toy. The dry road surface is visible under and behind the truck. Old wooden Bangkok shop houses line both sides of the road, a canal glints far away. ${DUSK}. Bittersweet, wind in their hair, wholesome. ${PAINTED}.`,
    { negative: `${NO_BODY}, water around the truck, flooded road, truck in water, boat, steering wheel, extra child, 5 people, crying, scary` }),
  'cg-elders': event(`Close-up, 1woman, very old woman, elderly, grandmother, solo focus. A small 80-year-old Thai grandmother with a deeply wrinkled kind face, short white hair combed back, a lace-trimmed cream blouse and a dark purple sarong sits in the back of an old pickup truck and holds a glowing mobile phone to her ear with both hands, laughing with tears of joy, eyes nearly closed. A plump black cat lies on her lap. Behind her two other elderly Thai people smile at her. The canal and old wooden Bangkok houses pass behind. ${DUSK}. ${PAINTED}.`,
    { negative: `${NO_BODY}, young, young woman, girl, smooth skin, teenager, scary, witch` }),
  'cg-arthit': event(`1man, old man, solo. In the passenger seat of an old pickup truck, a thin 71-year-old retired Thai teacher with neatly combed grey hair, thin metal glasses, a grey moustache and a faded light blue shirt hugs a big worn cardboard box tied with string on his lap and looks up through the open side window at the evening sky. A jasmine garland hangs from the rear-view mirror. Old Bangkok canal houses pass outside. ${DUSK}. Quiet, wistful. ${PAINTED}.`,
    { negative: `${NO_BODY}, young, evil, multiple people` }),

  'col-thai': column(`Looking up from a narrow Bangkok canal between old wooden stilt houses with tin roofs and tangled power lines, a temple spire far away, huge sky above. ${DUSK}.`),
  'col-japan': column('A quiet Tokyo railway platform at night seen along its length, a stopped commuter train with lit windows at the bottom, overhead wires, dark office towers with only a few lit windows, huge deep blue night sky with small faint stars above. Cool blue and teal night colors with small warm lamps.'),
  'col-usa': column('A big white radio telescope dish on a grassy hill in Maryland at the very first light of dawn, a low laboratory building with a few lit windows at the bottom, mist over the trees, huge sky above fading from pale peach at the horizon to cold blue. Cold, silent early morning.'),
  'col-europe': column('A massive round steel shelter door set in a snowy mountainside in the Swiss Alps at noon, a narrow road leading to it at the bottom, fir trees, steep white peaks, huge pale overcast winter sky above, flat cold daylight, soft falling snow.'),
  'col-orbit': column('View from a space station in low orbit: a white station module with solar panels at the bottom, below it the curved blue rim of the Earth with thin glowing atmosphere, huge black space above with very small faint stars. Clean, silent, cold light.',
    { negative: `${NO_PEOPLE}, spaceship battle, planet with rings` }),
  'col-after': scene('A wide empty landscape many years after a disaster: an overgrown canal city half reclaimed by green plants and water, white jasmine flowers growing everywhere over rooftops and power poles, a clear pale morning sky, soft hopeful light, silence.'),
};

/** The chosen pictures, redrawn half again as large so they stay sharp on big screens. Little may change. */
const larger = (name, pick, extra = {}) => {
  const base = PROMPTS[name];
  return { ...base, init: typeof pick === 'string' ? pick : `output/${name}/${name}-${pick}.png`, width: Math.round(base.width * 1.5), height: Math.round(base.height * 1.5), denoise: 0.32, ...extra };
};
/** A seed, or the path of a drawing that was corrected afterwards. */
export const CHOSEN = { yard: 2002, radio: 2001, pier: 2003, title: 1002, 'title-tall': 1002, 'cg-elders': 2001, 'cg-arthit': 2001, 'cg-kids': 'output/paint/kan-1.png' };
for (const [name, pick] of Object.entries(CHOSEN)) PROMPTS[`${name}-hd`] = larger(name, pick);
