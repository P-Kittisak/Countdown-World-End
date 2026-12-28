// What every picture in the game is asked to be. One look, one list, so nothing drifts.
// The too-bright star is never painted here: the game draws it, so it sits and grows the same way in every scene.

const LOOK = 'Very thin delicate lineart, soft cel shading with gentle gradients, glossy hair highlights, large detailed expressive anime eyes, television anime key visual quality';
const PAINTED = 'Cinematic anime film background art, painterly gouache brushwork, soft edges without outlines, rich atmospheric light, glowing haze, fine detail, clear perspective';
const DUSK = 'The sky fades from deep orange at the horizon through rose to indigo above, clear empty sky, long soft shadows, warm rim light';

/** The same evening, later and later. */
const LATE = 'Late dusk: a thin band of dark red glows at the horizon under violet and deep indigo, clear empty sky';
const BLUE = 'Blue hour: deep blue and violet sky with a last thin red glow at the horizon, clear empty sky, quiet reflections';
const NIGHT = 'Night: deep indigo sky, clear and empty, only very few small lights in the dark city';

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

/** Khim as she looks in the finished portrait, for pictures of events. */
const KHIM2 = 'an adult 25-year-old Thai woman with light tan skin, dark brown hair in a messy low side ponytail tied with an orange band, choppy bangs, amber eyes, wearing a navy blue rescue jacket with a single broad orange band across the chest and back and pale grey rolled cuffs, black fingerless gloves and dark cargo pants';
const NURSE = 'a 29-year-old Thai emergency nurse with a short black bob, a small white plaster on her forehead, light blue scrubs under a dark blue vest and a stethoscope around her neck';
const TEACHER = 'a thin 71-year-old retired Thai teacher with neatly combed grey hair, thin metal glasses, a grey moustache and a faded light blue short-sleeved shirt';
const ONE = 'a cheerful 40-year-old Thai man with short black hair, stubble, thick-framed glasses and a headset around his neck, wearing a navy blue rescue volunteer jacket with one broad orange band, sitting in a wheelchair';
const CHAT = 'a sturdy 58-year-old Thai man with a short grey crew cut, a round tanned friendly face, a thin grey moustache and laugh lines, wearing a faded orange sleeveless motorcycle taxi vest over a checked shirt and a checked cotton cloth around his neck';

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

  // ---------- 1-2, every alley she knows
  cross: scene(`A wide intersection in old Bangkok completely jammed with dozens of abandoned cars, bright pink taxis, green and yellow taxis, an old bus and a blue tuk-tuk, their doors left open. An old white pickup truck with a broad orange stripe stands at the left in the foreground, seen from the front three-quarter view. In the middle a small white traffic booth on a round concrete island under a glowing red traffic light. Old shop houses, tangled power lines, a concrete pedestrian overpass across the background. Open empty asphalt in the right foreground. ${DUSK}.`),
  stand: scene(`A small motorcycle taxi stand under a tin roof at the mouth of a narrow alley in old Bangkok. A big white board with a thin hand-drawn street map of plain lines hangs on the wall at the left, a row of bright orange sleeveless vests hangs on hooks in the middle, a long wooden bench below, helmets on a shelf, a steel water cooler, a steel bowl on the ground, one small red motorcycle at the right, the dark mouth of a very narrow alley at the far right. ${DUSK}.`),
  overpass: scene(`View from the top of an old concrete pedestrian overpass in Bangkok, its iron railing in the foreground. Far below, streets jammed with tiny abandoned cars, a maze of narrow alleys between tin roofs, a canal, a golden temple roof, a thin column of smoke, one small red flashing light in a narrow alley far away. Huge open sky. ${DUSK}.`),
  alley: scene(`A narrow alley in old Bangkok beside the weathered brick wall of an ice factory. A white ambulance van lies tipped over on its side across half of the alley, its red roof light glowing, rear doors hanging open, a folding stretcher, blankets and medical bags scattered on the wet ground. Empty wet ground in the foreground. ${DUSK}.`),
  police: person('1man, solo. A tired but gentle 52-year-old Thai traffic officer with a very short grey buzz cut, a tanned friendly face with laugh lines and a small grey moustache, wearing a plain dark brown short-sleeved shirt without badges, a bright yellow-green reflective vest, white gloves and dark trousers, a silver whistle hanging on a cord on his chest, stands upright, one palm raised at shoulder height to stop traffic, the other arm down. Closed mouth, small kind smile. Full body, looking at viewer.',
    { negative: `${NO_BODY}, weapon, gun, badge, insignia, medal, angry, young, bowl cut, bangs, long hair, whistle in mouth, fat` }),
  dean: person(`1woman, solo. ${NURSE[0].toUpperCase()}${NURSE.slice(1)}, white sneakers, a little dust on her cheek, stands with both hands clasped, worried but strong. Full body, looking at viewer.`,
    { negative: `${NO_BODY}, nurse cap, short skirt, blood, child, multiple girls` }),
  dog: person('1 dog, animal, no humans. A medium-sized cream-white Thai street dog with upright ears, a curled tail, one light brown patch over its left eye and a worn orange cloth collar sits and tilts its head with a happy open mouth. Full body, looking at viewer.',
    { negative: `${NO}, white outline, sticker, human, person, extra legs, puppy, breed show dog` }),
  'cg-stop': event(`2 women, upper body, front view. ${KHIM2[0].toUpperCase()}${KHIM2.slice(1)}, a soft youthful feminine face and large bright amber eyes with long eyelashes, holds a tired pregnant young Thai woman close with one arm around her shoulders and helps her walk toward the viewer. The pregnant woman has long black hair tied back and wears a loose simple flowered cotton dress, one hand on her round belly, the other hand squeezing the rescuer's hand, eyes shut in effort, brave. In the blurred background a small nurse in light blue scrubs carries a medical bag beside a white ambulance van with a glowing red roof light in a narrow alley. ${DUSK}. Urgent, tender, warm. ${PAINTED}.`,
    { negative: `${NO_BODY}, blood, gore, bare belly, huge belly, 4 people, scary, muscular, 1boy, man, male, masculine, square jaw` }),
  'cg-go': event(`From behind, 1girl, solo. ${NURSE[0].toUpperCase()}${NURSE.slice(1)}, stands alone in the middle of a narrow wet alley in old Bangkok, small in the wide picture, her arms hanging down, watching an old white pickup truck with a broad orange stripe drive away far down the alley, its two red tail lights glowing. At the left the rear of a white ambulance van with an open hatch, its red roof light shining on the wall. ${DUSK}. Lonely, silent, guilt. ${PAINTED}.`,
    { negative: `${NO_BODY}, blood, gore, crowd, scary, looking at viewer, facing viewer, text on car` }),

  // ---------- 1-3, the mast
  transmit: scene(`Interior of a small old radio transmitter room on the top floor of a parking building. Tall grey metal transmitter racks with round dials and small amber lamps along the back wall, a long desk in the middle with two radio sets, headphones, a desk lamp and a tall stack of old school notebooks, a big grey power panel with two large lever switches on the wall at the right, a window at the left showing a violet evening sky. Dim warm lamp light, deep violet shadows, open floor in the foreground.`),
  stairs: scene(`A dark concrete stairwell of a parking building seen from a landing, broad stairs going down at the left and up at the right, an iron handrail, no electric light, only the pale beam of a flashlight from below throwing long shadows on the wall. A worn cardboard box tied with string stands open on the landing with old notebooks inside. Deep blue and violet darkness with one small warm light.`),
  roof: scene(`The flat concrete rooftop of a nine-storey parking building in old Bangkok. In the center a big old white satellite dish antenna on a rusty steel mount with a hand crank wheel points at the sky, at the right a tall red and white steel radio mast with cables, at the left a small stair house with an open door. Low parapet, beyond it dark roofs, a canal and temple spires. ${LATE}, first faint stars.`),
  one: person(`1man, solo. ${ONE[0].toUpperCase()}${ONE.slice(1)}. Handsome friendly face, relaxed, leaning back comfortably in the chair, one hand on a wheel, a warm teasing smile. Seen at eye level, slightly from the side, full body.`,
    { negative: `${NO_BODY}, from above, foreshortening, leaning forward, big grin, teeth, hospital, old, sad, multiple people, missing wheel, name tag, patch, badge, muscular, chibi` }),
  'cg-send': event(`2 men. ${TEACHER[0].toUpperCase()}${TEACHER.slice(1)}, stands at a microphone on a rooftop beside a big white satellite dish, an open old notebook in his hands, reading aloud with tears behind his glasses and a small proud smile. Behind him ${ONE} listens and smiles. ${LATE}. ${PAINTED}.`,
    { negative: `${NO_BODY}, young man, crowd, suit, evil` }),
  'cg-light': event(`A concrete stairwell of a parking building suddenly bright with warm electric light. In front a 9-year-old Thai boy with short spiky black hair and a white collared shirt lowers a mobile phone and grins at the viewer. Behind him many Thai people of all ages on the stairs, an old woman holding the handrail, look up in relief. Warm golden light, long shadows vanishing. Hopeful. ${PAINTED}.`,
    { negative: `${NO_BODY}, scary, panic, crying, dark` }),

  // ---------- 1-4, the floodgate
  lock: scene(`An old small canal lock in Bangkok. A long narrow concrete lock chamber with dark green water lies in the middle, closed at both ends by tall rusty steel gates with big iron hand wheels on top, a concrete walkway with an iron railing along the side in the foreground, a small concrete control hut with a lit window at the right, the wide river beyond the outer gate at the left. ${BLUE}.`),
  control: scene(`Interior of a tiny old floodgate control hut. A steel tool cabinet with an open door and a big iron crank handle hanging inside at the left, a row of four large iron levers in the middle, a faded blank enamel plate on the wall above them, an old open logbook and a hurricane lamp with a warm flame on a wooden desk at the right, a window showing dark water and a deep blue evening sky. Warm lamp light against blue shadows.`),
  bank: scene(`A concrete path along a high old grey flood wall beside a wide river in Bangkok. On the wall at the left an old white enamel water gauge board with plain black tick marks and one long thin horizontal line in faded pale blue paint high above the path, brown water stains below it. At the foot of the wall a small shelf with marigold garlands and a lit oil lamp. At the right the wide calm dark river with two or three tiny warm boat lights near the far bank. ${BLUE}.`,
    { negative: `${NO_PEOPLE}, red paint, blood, dripping paint, hand prints, graffiti, posters` }),
  monk: person('1man, solo, old man. A serene 70-year-old Thai Theravada Buddhist monk with a shaved head, shaved eyebrows and thin glasses, tanned skin, gentle smile. He wears only a traditional Thai monk robe: one large plain saffron orange cloth without any seams, sleeves or collar, wrapped around the whole body and both shoulders, its rolled edge around the neck, falling in long loose folds to the ankles, one hand coming out of the cloth at the side. Standing calm, bare feet in simple sandals. Full body, looking at viewer.',
    { negative: `${NO_BODY}, young, hair, weapon, bare chest, multiple people, collar, sleeves, shirt, buttons, kimono, hanfu, coat, prayer beads, belt, japanese monk, chinese monk` }),
  'cg-wait': event(`A wooden boat with one lamp has just arrived at a canal pier. A Thai mother and father in simple clothes kneel on the pier and hug three small Thai children in white shirts tightly, a boy with short spiky black hair, a girl with two braids and a small boy with a bowl cut. Tears and relief. ${BLUE}, warm lamp light on their faces. ${PAINTED}.`,
    { negative: `${NO_BODY}, 4 children, scary, blood` }),
  'cg-shut': event(`From behind, 1girl, solo. ${KHIM2[0].toUpperCase()}${KHIM2.slice(1)}, turns a big iron hand wheel on top of a closed rusty steel lock gate, her head lowered. Beyond the gate on the wide dark river a small boat with a single warm lamp turns away. ${BLUE}. Heavy, silent. ${PAINTED}.`,
    { negative: `${NO_BODY}, multiple girls, looking at viewer, smile` }),

  // ---------- 1-5, the roof
  mats: scene(`The flat rooftop of a parking building where people wait together: colorful woven Thai reed mats spread on the concrete, small oil lamps and candles in jars, folded blankets, thermos flasks, paper cups, school backpacks. Low parapet and the dark city beyond. ${NIGHT}. Warm small lights near the ground, open mats in the foreground.`),
  edge: scene(`The corner of a rooftop beside a low parapet. A small old brass telescope on a wooden tripod in the center points at the sky, a big clay flower pot with a dry half-dead shrub with a single small white bud stands at the left, a plastic water bottle beside it. Beyond the parapet the dark silent city of old Bangkok with a canal. ${NIGHT}.`),
  mast: scene(`The foot of a tall steel radio mast on a rooftop. A folding table with an old two-way radio set, a microphone, coiled cables and a small warm lamp in the middle, four large grey loudspeaker horns mounted on the mast above, a plastic crate, the dark city beyond the parapet. ${NIGHT}. One small red light on the mast.`),
  chat: person(`1man, solo. ${CHAT[0].toUpperCase()}${CHAT.slice(1)}, stands with his hands on his hips and laughs warmly. Cowboy shot, looking at viewer.`,
    { negative: `${NO_BODY}, young, evil, police, weapon, fat, multiple people` }),
  'cg-chat': event(`1man, solo. ${CHAT[0].toUpperCase()}${CHAT.slice(1)}, sits on the roof of a car on a big bridge jammed with abandoned cars at night, holds an old mobile phone to his ear and laughs softly with wet eyes, looking up at the sky. The river and the dark city below. ${NIGHT}. Tender. ${PAINTED}.`,
    { negative: `${NO_BODY}, young, crowd, scary` }),
  'cg-all': event(`1girl, solo. ${KHIM2[0].toUpperCase()}${KHIM2.slice(1)}, stands on a rooftop at night and speaks into an old desk microphone with closed eyes and a soft smile, big grey loudspeaker horns on a mast behind her. Below and beyond, dozens of tiny warm flashlights light up along the dark canal city. ${NIGHT}. ${PAINTED}.`,
    { negative: `${NO_BODY}, multiple girls, idol, concert stage` }),
  'cg-quiet': event(`From behind, a row of Thai people sit close together on reed mats on a rooftop at night, holding hands and looking up at the huge sky. In the middle ${KHIM2}, beside her a small grandmother with short white hair and a black cat, a woman with shoulder-length black hair in a pale yellow blouse, three small children in white shirts and an old man in a light blue shirt. Small lamps on the mats. ${NIGHT}. Quiet, peaceful, together. ${PAINTED}.`,
    { negative: `${NO_BODY}, looking at viewer, facing viewer, crying, scary, fireworks` }),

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
export const CHOSEN = { yard: 2002, radio: 2001, pier: 2003, title: 1002, 'title-tall': 1002, 'cg-elders': 2001, 'cg-arthit': 2001, 'cg-kids': 'output/paint/kan-1.png',
  cross: 1001, stand: 1001, overpass: 1002, alley: 1002, transmit: 1002, stairs: 1001, roof: 1002, lock: 1002, control: 1001, bank: 1012, mats: 1002, edge: 1002, mast: 1001,
  'cg-stop': 'output/paint/stop-khim-4.png', 'cg-go': 'output/paint/go-pickup-final.png', 'cg-send': 'output/paint/send-chin-final.png', 'cg-light': 1002, 'cg-wait': 1003, 'cg-shut': 1003, 'cg-chat': 'output/paint/chat-vest-final.png', 'cg-all': 1001, 'cg-quiet': 'output/paint/quiet-sky-final.png',
};
for (const [name, pick] of Object.entries(CHOSEN)) PROMPTS[`${name}-hd`] = larger(name, pick);
