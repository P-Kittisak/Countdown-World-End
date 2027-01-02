import type { Stage } from '../engine/types';
import { elias, note, say, story, when } from './lines';

/** 12:16. Air for three hundred, and three rooms that want it. */
export const stage42: Stage = {
  id: '4-2',
  title: 'อากาศสำหรับสามร้อยคน',
  place: 'หลุมหลบภัยไอเซนทาล เทือกเขาแอลป์',
  tMinus: 44 * 60,
  localStart: 12 * 3600 + 16 * 60,
  seconds: 180,
  timeStar: 60,
  extra: [{ needs: ['4-1:listed'], seconds: 20, why: 'คนในหลุมเท่ากับที่ออกแบบไว้ อากาศยังเหลือ +20 วินาที' }],

  intro: {
    view: 'air-plant',
    lines: [
      say('marta', 'เอเลียส คนไข้ฉันเริ่มหายใจถี่ อากาศในห้องพยาบาลไม่เดินเลย'),
      elias('ท่อหลุดจากกันตอนทำความสะอาด เหมือนเฟืองนั่นแหละ', 'worried'),
      ...when('4-1:everyone', say('jonas', 'สามร้อยเก้าสิบหกคน กับแพะหนึ่ง ต้องหายใจเยอะกว่าเดิมหนึ่งในสามครับ')),
      ...when('4-1:listed', say('jonas', 'สามร้อยคนพอดีครับ แต่ท่อไม่ต่อก็ไม่มีใครได้หายใจอยู่ดี')),
      elias('พัดลมตัวเดียวต้องส่งให้ถึงสามห้อง โถงนอน ห้องพยาบาล ห้องเมล็ดพันธุ์', 'serious'),
      say('marta', 'เมล็ดพันธุ์ก็ต้องหายใจเหรอ'),
      elias('มันต้องแห้ง ถ้าชื้นก็ตายหมด', 'neutral'),
    ],
  },

  task: 'ต่ออากาศให้ถึงทั้งสามห้อง',
  ready: 'ครบแล้ว กลับไปที่ผังท่อในห้องอากาศ',
  goals: [
    { fact: 'wrench', name: 'ประแจ', icon: 'tool' },
    { fact: 'vent', name: 'ช่องลมเปิด', icon: 'wind' },
    { fact: 'valve', name: 'วาล์วหลัก', icon: 'wheel' },
  ],
  notes: [
    { fact: 'rule', title: 'ป้ายข้างพัดลม', text: 'สองท่อขึ้นสนิม อย่าฝืน ไล่จากพัดลมออกไป', by: 'เอเลียส เขียนเตือนตัวเอง' },
    { fact: 'packet', title: 'ซองเมล็ดในลิ้นชักล่าง', text: 'มะลิ จากกรุงเทพฯ ฝากไว้โดย: อันนา', by: 'สามปีก่อน' },
    { fact: 'form', title: 'ใบรับฝากเมล็ดพันธุ์', text: 'นักพฤกษศาสตร์: อันนา ผู้เซ็นรับ: เอเลียส', by: 'ลายเซ็นของเขาเอง' },
  ],

  views: [
    { id: 'air-plant', name: 'ห้องอากาศ', picture: 'air-plant', start: 54, props: [{ art: 'jonas-rock', at: [33, 95], height: 60 }] },
    { id: 'clinic', name: 'ห้องพยาบาล', picture: 'clinic', start: 40, props: [{ art: 'marta-rock', at: [20, 96], height: 66 }] },
    { id: 'seed-vault', name: 'ห้องเมล็ดพันธุ์', picture: 'seed-vault', start: 50 },
  ],

  spots: [
    {
      id: 'schema', view: 'air-plant', label: 'ผังท่อ', at: [78, 68],
      looks: [
        { needs: ['wrench', 'vent', 'valve'], opens: true, lines: [elias('ไล่จากพัดลมออกไปทีละข้อ', 'serious')] },
        { lines: [elias('ผังท่อยังอ่านออก แต่ยังขาดเครื่องมือ', 'neutral')] },
      ],
    },
    {
      id: 'valve', view: 'air-plant', label: 'วาล์วหลัก', at: [11.5, 17],
      looks: [
        { needs: ['valve'], lines: [elias('เปิดสุดแล้ว', 'neutral')] },
        { gives: ['valve'], lines: [story('เอเลียสโหนทั้งตัวลงบนวงล้อ มันขยับดังเอี๊ยด แล้วหมุน'), elias('ยังจำกันได้อยู่นะ', 'smile')] },
      ],
    },
    { id: 'plate', view: 'air-plant', label: 'ป้ายข้างพัดลม', at: [78, 49], looks: [{ gives: ['rule'], lines: [note('สองท่อขึ้นสนิม อย่าฝืน ไล่จากพัดลมออกไป'), elias('ผมเขียนเตือนตัวเองไว้ ตอนนั้นยังหนุ่ม', 'neutral')] }] },
    {
      id: 'jonas', view: 'air-plant', label: 'โยนาส', at: [33, 52], person: true,
      looks: [
        { needs: ['wrench'], lines: [say('jonas', 'ผมเคยเขียนรายงานเรื่องอากาศนะครับ ในแง่ปรัชญา')] },
        { gives: ['wrench'], lines: [say('jonas', 'ประแจครับ คราวนี้ผมไม่ได้เอาไปตอกอะไร'), elias('ดีมาก', 'smile'), ...when('4-1:listed', say('jonas', 'พวกที่อุโมงค์รถไฟเก่าปลอดภัยดีครับ ผมแบ่งตะเกียงให้เขาไปแล้ว'))] },
      ],
    },

    {
      id: 'marta', view: 'clinic', label: 'หมอมาร์ตา', at: [20, 50], person: true,
      looks: [
        { needs: ['met-marta'], lines: [say('marta', 'หกเตียง เก้าคน ฉันให้เขานอนสลับหัวกัน')] },
        {
          gives: ['met-marta'],
          lines: [
            say('marta', 'ถ้าต้องปิดห้องนี้จริง ฉันย้ายคนไข้ไปโถงนอนได้นะ แต่จะคุมไข้ยากขึ้น'),
            elias('ยังไม่มีใครบอกว่าจะปิด', 'worried'),
            say('marta', 'เธอทำหน้าแบบนั้นมาตั้งแต่เดินเข้าประตูแล้ว'),
          ],
        },
      ],
    },
    {
      id: 'vent', view: 'clinic', label: 'ช่องลม', at: [80.5, 30],
      looks: [
        { needs: ['vent'], lines: [elias('โล่งแล้ว', 'neutral')] },
        { gives: ['vent'], lines: [elias('มีผ้าเช็ดตัวอุดอยู่ คงมีคนหนาว', 'neutral'), story('เอเลียสดึงผ้าออก แล้วเอาผ้าพันคอตัวเองให้คนไข้ที่นอนใต้ช่องลม')] },
      ],
    },
    { id: 'flower', view: 'clinic', label: 'แจกันดอกไม้', at: [48, 48], looks: [{ lines: [elias('ดอกมะลิดอกเดียว มาจากห้องเมล็ดพันธุ์ หมอแอบไปเด็ดมาแน่ ๆ', 'smile')] }] },
    { id: 'beds', view: 'clinic', label: 'เตียงคนไข้', at: [52, 76], looks: [{ lines: [elias('ปู่คนหนึ่งขอให้เปิดเพลงเบา ๆ เพลงอะไรก็ได้ ขอให้มีคนร้อง', 'neutral')] }] },

    { id: 'drawers', view: 'seed-vault', label: 'ลิ้นชักเมล็ดพันธุ์', at: [16, 40], looks: [{ lines: [elias('ข้าวสาลีจากสี่สิบประเทศ ข้าวจากสามสิบ ใครสักคนหวังว่าเราจะได้ปลูกอีก', 'neutral')] }] },
    { id: 'seedling', view: 'seed-vault', label: 'กล้ามะลิ', at: [53, 76], looks: [{ lines: [elias('กล้าต้นเดียวที่งอกเองในห้องที่หนาวขนาดนี้ ผมรดน้ำให้มันทุกวัน', 'smile')] }] },
    {
      id: 'packet', view: 'seed-vault', label: 'ลิ้นชักล่างสุด', at: [84, 80], hidden: true,
      looks: [
        { needs: ['packet'], lines: [elias('ลายมือเธอยังเอียงไปทางซ้ายเหมือนเดิม', 'worried')] },
        { gives: ['packet'], lines: [note('มะลิ จากกรุงเทพฯ ฝากไว้โดย: อันนา'), elias('...อันนา?', 'surprised')] },
      ],
    },
    {
      id: 'form', view: 'seed-vault', label: 'แฟ้มใบรับฝาก', at: [41, 86], hidden: true,
      looks: [
        { needs: ['form'], lines: [elias('ผมเซ็นทุกใบโดยไม่อ่าน', 'worried')] },
        { gives: ['form'], lines: [note('นักพฤกษศาสตร์: อันนา ผู้เซ็นรับ: เอเลียส'), elias('ผมเซ็นเอง ...แล้วผมไม่ได้อ่านชื่อเลยเหรอ', 'worried')] },
      ],
    },
  ],

  hints: [
    { not: ['wrench'], text: 'โยนาสในห้องอากาศถือประแจอยู่' },
    { not: ['valve'], text: 'วาล์วหลักในห้องอากาศยังปิดอยู่' },
    { not: ['vent'], text: 'ช่องลมในห้องพยาบาลมีอะไรอุดอยู่' },
    { text: 'ครบแล้ว กลับไปที่ผังท่อในห้องอากาศ' },
  ],
  puzzle: {
    id: 'tiles', plan: 'ducts',
    task: 'ต่อท่ออากาศให้ถึงสามห้อง',
    note: 'สองท่อขึ้นสนิม หมุนไม่ได้ ไล่จากพัดลมออกไป',
    how: 'แตะท่อเพื่อหมุน เมื่อคิดว่าครบแล้วกดเดินพัดลม',
    slip: 'ลมรั่วกลางทาง',
    clean: 'ลมเดินถึงทุกห้องในครั้งเดียว',
    slips: 'ลมรั่วกลางทาง {n} ครั้ง',
  },

  secret: {
    needs: ['packet', 'form'],
    name: 'เมล็ดพันธุ์ของอันนา',
    lines: [elias('ลูกผมส่งเมล็ดมาฝากไว้กับผม สามปีแล้ว', 'surprised'), elias('เธอรู้อยู่แล้วว่าใครเฝ้าประตูนี้', 'worried')],
  },

  question: {
    view: 'air-plant', side: 'left',
    lines: [
      say('jonas', 'ลมเดินแล้วครับ! แต่เข็มบอกว่า ...พอแค่สองห้อง'),
      say('marta', 'โถงนอนปิดไม่ได้ คนอยู่เต็ม'),
      elias('งั้นเหลือห้องพยาบาล กับห้องเมล็ดพันธุ์', 'worried'),
      say('marta', 'คนไข้ย้ายได้ แต่จะเหนื่อย เมล็ดย้ายไม่ได้ แต่ไม่เจ็บ ...เธอเลือกเถอะ'),
    ],
    ask: 'จะปิดลมห้องไหน',
  },

  options: [
    {
      id: 'clinic', title: 'ปิดห้องพยาบาล', detail: 'คนไข้เก้าคนต้องย้ายไปอยู่รวมกับทุกคน เมล็ดพันธุ์ทั้งห้องจะรอด',
      act: 'ย้ายคนไข้', art: 'marta', ambience: 'bunks', picture: 'cg-noclinic', focus: 26,
      lines: [
        say('marta', 'ขอทางหน่อยค่ะ คนไข้ผ่าน'),
        story('ยังไม่ทันพูดจบ คนทั้งแถวก็ลุกจากเตียงล่าง'),
        say('urs', 'นอนตรงนี้เลย ฉันนอนกับแพะได้ มันอุ่นกว่า'),
        elias('เมล็ดพวกนั้นไม่รู้หรอกว่ามีคนเก้าคนลุกให้มัน', 'neutral'),
      ],
      ripples: [{ to: '6-4', when: 'สิบปีจากนี้', text: 'ลิ้นชักไม้หลายร้อยลิ้นชักถูกเปิดว่างเปล่า เพราะของข้างในไปอยู่ข้างนอกหมดแล้ว' }],
    },
    {
      id: 'seeds', title: 'ปิดห้องเมล็ดพันธุ์', detail: 'คนไข้จะได้นอนพักต่อ เมล็ดส่วนใหญ่จะไม่ผ่านฤดูหนาวนี้', known: 'ซองหนึ่งในนั้นเป็นของอันนา',
      act: 'ปิดประตูเหล็ก', art: 'elias-worried', ambience: 'seed-vault', picture: 'cg-noseeds', focus: 44,
      lines: [
        story('เอเลียสดึงประตูเหล็กเข้ามาช้า ๆ ในอ้อมแขนมีกระถางใบเดียว'),
        ...when('packet', story('กับซองกระดาษหนึ่งซอง ในกระเป๋าเสื้อข้างซ้าย')),
        elias('ขอโทษนะ ทุกคนในนั้น', 'worried'),
        say('marta', 'เธอพูดกับเมล็ดเหรอ'),
        elias('ยี่สิบปี ไม่ค่อยมีใครให้พูดด้วย', 'smile'),
      ],
      ripples: [{ to: '6-4', when: 'สิบปีจากนี้', text: 'มีคนเก้าคนเขียนชื่อไว้บนผนังห้องพยาบาล พร้อมวันที่หายป่วย' }],
    },
  ],
  summary: { title: '12:19 น.', lead: 'เอเลียสเลือก' },

  fail: [
    say('marta', 'เอเลียส ไฟเทียนในโถงเริ่มหรี่แล้วนะ'),
    elias('ทุกคนนั่งลงก่อน หายใจช้า ๆ ผมจะเริ่มใหม่', 'serious'),
  ],
};
