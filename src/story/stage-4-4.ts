import type { Line, Stage } from '../engine/types';
import { elias, note, say, story, unless, when } from './lines';

const flash: Line[] = [
  say('jonas', 'คุณเอเลียส ดูช่องมองที่ประตูสิครับ'),
  { ...story('แสงขาวลอดเข้ามาทุกรอยต่อของเหล็กหนาครึ่งเมตร ไม่มีเสียงเลย'), flash: true },
  story('นานทีเดียวกว่าในอุโมงค์จะกลับมามืดเท่าเดิม'),
];

/** 12:44. The door is shut. Then the pipe begins to speak. */
export const stage44: Stage = {
  id: '4-4',
  title: 'คนที่มาทีหลัง',
  place: 'หลุมหลบภัยไอเซนทาล เทือกเขาแอลป์',
  tMinus: 16 * 60,
  localStart: 12 * 3600 + 44 * 60,
  seconds: 180,
  timeStar: 60,

  intro: {
    view: 'tunnel',
    lines: [
      story('ประตูสิบสองตันปิดแล้ว ในอุโมงค์เงียบจนได้ยินเสียงหยดน้ำ'),
      elias('เปิดได้อีกครั้งเดียว แรงดันในถังเหลือแค่นั้น', 'neutral'),
      ...when('4-3:people', say('jonas', 'ยังเหลือที่นอนอีกร้อยกว่าที่เลยครับ')),
      ...when('4-3:stores', say('jonas', 'เต็มทุกตารางนิ้วแล้วครับ ผมนอนบนกระสอบแป้ง')),
      say('lina', 'แม่ยังไม่มาเลยค่ะ'),
      elias('...', 'worried'),
      say('outside', 'ก๊อก ...ก๊อก'),
      elias('ท่อในห้องวิทยุ ใครสักคนกำลังเคาะ', 'surprised'),
    ],
  },

  task: 'ฟังให้ออกว่าเขาเคาะว่าอะไร',
  ready: 'ครบแล้ว ไปที่ท่อเหล็กในห้องวิทยุ',
  goals: [
    { fact: 'chart', name: 'ตารางเคาะ', icon: 'note' },
    { fact: 'hammer', name: 'ค้อนเล็ก', icon: 'tool' },
    { fact: 'hush', name: 'ความเงียบ', icon: 'ear' },
  ],
  notes: [
    { fact: 'chart', title: 'ตารางบนกระดาษเก่า', text: 'เคาะเลขแถวก่อน เว้น แล้วเคาะเลขช่อง ได้หนึ่งคำ', by: 'คนเฝ้ารุ่นแรก' },
    { fact: 'rhythm', title: 'จังหวะที่จำได้', text: 'เคาะแล้วหยุดนานกว่าปกตินิดหนึ่ง เหมือนเด็กที่นับนิ้วก่อนเคาะ', by: 'เอเลียส' },
    { fact: 'scratch', title: 'รอยขีดเตี้ย ๆ ข้างท่อ', text: 'อันนา 7 ขวบ อันนา 8 ขวบ อันนา 9 ขวบ', by: 'วัดส่วนสูง' },
  ],

  views: [
    { id: 'tunnel', name: 'อุโมงค์', picture: 'tunnel-shut', start: 52, props: [{ art: 'jonas-rock', at: [64, 94], height: 58 }, { art: 'lina-rock', at: [37, 93], height: 40 }] },
    { id: 'radio-nook', name: 'ห้องวิทยุ', picture: 'radio-nook', start: 52 },
    { id: 'mechanism', name: 'ห้องกลไก', picture: 'mechanism', start: 52 },
  ],

  spots: [
    {
      id: 'jonas', view: 'tunnel', label: 'โยนาส', at: [62, 50], person: true,
      looks: [
        { needs: ['hush'], lines: [say('jonas', 'ไม่มีใครหายใจดังเลยครับ แพะก็ด้วย')] },
        {
          gives: ['hush'],
          lines: [
            elias('ขอให้ทุกคนเงียบก่อน แค่สามนาที', 'serious'),
            say('jonas', 'ได้ครับ ...เงียบ! ...ขอโทษครับ เงียบ'),
            story('ความเงียบเดินไปตามอุโมงค์ ทีละคน จนถึงโถงนอน'),
          ],
        },
      ],
    },
    {
      id: 'lina', view: 'tunnel', label: 'ลีนา', at: [38, 66], person: true,
      looks: [
        { needs: ['met-lina4'], lines: [say('lina', 'แม่ใส่เสื้อสีเหลืองค่ะ ถ้าเห็นบอกหนูนะ')] },
        { gives: ['met-lina4'], lines: [say('lina', 'แม่บอกว่าเห็นไฟแล้วให้วิ่งเลย แม่จะตามมา'), elias('แม่หนูเก่งมากนะ', 'worried'), say('lina', 'หนูรู้ค่ะ')] },
      ],
    },
    { id: 'door', view: 'tunnel', label: 'หลังประตู', at: [48, 49], looks: [{ lines: [elias('เหล็กหนาครึ่งเมตร ไม่มีเสียงอะไรผ่านได้ นอกจากท่อเส้นเดียว', 'neutral')] }] },

    {
      id: 'pipe', view: 'radio-nook', label: 'ท่อเหล็ก', at: [75, 76],
      looks: [
        { needs: ['chart', 'hammer', 'hush'], opens: true, lines: [story('เอเลียสเคาะกลับไปหนึ่งครั้ง ...ปลายท่ออีกฝั่งเงียบไป แล้วเริ่มเคาะใหม่'), elias('ฟังอยู่นะ พูดมาเลย', 'serious')] },
        { lines: [say('outside', 'ก๊อก ...ก๊อก'), elias('มีความหมายแน่ ๆ แต่ยังแปลไม่ออก', 'worried')] },
      ],
    },
    {
      id: 'chart', view: 'radio-nook', label: 'กระดาษบนโต๊ะ', at: [50, 68],
      looks: [
        { needs: ['chart'], lines: [elias('แถวก่อน แล้วช่อง', 'neutral')] },
        { gives: ['chart'], lines: [note('เคาะเลขแถวก่อน เว้น แล้วเคาะเลขช่อง ได้หนึ่งคำ'), elias('ไม่มีใครใช้มาสี่สิบปีแล้ว ผมเคยสอนเด็กคนเดียว', 'neutral')] },
      ],
    },
    {
      id: 'scratch', view: 'radio-nook', label: 'รอยขีดข้างท่อ', at: [69, 84], hidden: true,
      looks: [
        { needs: ['scratch'], lines: [elias('หยุดที่เก้าขวบ', 'worried')] },
        { gives: ['scratch'], lines: [note('อันนา 7 ขวบ อันนา 8 ขวบ อันนา 9 ขวบ'), elias('ตรงนี้เป็นที่ที่เธอนั่งเล่นทุกบ่าย', 'worried')] },
      ],
    },
    {
      id: 'headset', view: 'radio-nook', label: 'หูฟังแนบท่อ', at: [29, 66], hidden: true,
      looks: [
        { needs: ['rhythm'], lines: [elias('ก๊อก ...แล้วหยุด เหมือนนับนิ้ว', 'worried')] },
        { gives: ['rhythm'], lines: [story('เอเลียสหลับตาฟังโดยไม่ได้นับ ฟังแค่จังหวะ'), elias('เคาะแล้วหยุดนานไปนิดหนึ่ง ...เหมือนเด็กที่ต้องนับนิ้วก่อน', 'surprised')] },
      ],
    },

    {
      id: 'hammer', view: 'mechanism', label: 'ค้อนเล็ก', at: [13, 57],
      looks: [
        { needs: ['hammer'], lines: [elias('ค้อนอยู่ในมือแล้ว', 'neutral')] },
        { gives: ['hammer'], lines: [elias('ค้อนทองแดง เคาะเหล็กแล้วไม่เกิดประกายไฟ', 'neutral')] },
      ],
    },
    { id: 'gauge', view: 'mechanism', label: 'มาตรวัดแรงดัน', at: [79, 30], looks: [{ lines: [elias('เปิดได้อีกครั้งเดียว ปิดได้อีกครั้งเดียว แล้วถังก็หมด', 'serious')] }] },
    { id: 'wheel', view: 'mechanism', label: 'วงล้อแดง', at: [79, 70], looks: [{ lines: [elias('ยี่สิบปี ผมซ้อมหมุนมันทุกวันจันทร์ ไม่เคยคิดว่าจะมีวันศุกร์แบบนี้', 'neutral')] }] },
  ],

  hints: [
    { not: ['chart'], text: 'ในห้องวิทยุมีตารางเก่าอยู่บนโต๊ะ ใช้แปลเสียงเคาะ' },
    { not: ['hammer'], text: 'ต้องมีค้อนไว้เคาะตอบ อยู่บนโต๊ะในห้องกลไก' },
    { not: ['hush'], text: 'ในอุโมงค์เสียงดังเกินไป ขอให้โยนาสช่วยบอกทุกคน' },
    { text: 'ครบแล้ว ไปที่ท่อเหล็กในห้องวิทยุ' },
  ],
  puzzle: {
    id: 'knock', plan: 'hear',
    task: 'แปลเสียงเคาะเป็นคำ',
    note: 'เลขแถวก่อน เว้น แล้วเลขช่อง',
    how: 'ฟังหรือดูแสงที่ท่อ นับสองชุด แล้วแตะคำในตาราง',
    slip: 'แปลผิดคำ',
    clean: 'ฟังออกทุกคำ',
    slips: 'แปลผิด {n} คำ',
  },

  secret: {
    needs: ['scratch', 'rhythm'],
    name: 'จังหวะของเด็กเก้าขวบ',
    lines: [elias('มีเด็กคนเดียวในโลกที่เคาะแบบนี้', 'surprised'), elias('ผมเป็นคนสอนเธอเอง ตรงนี้ ข้างท่อนี้', 'worried')],
  },

  question: {
    view: 'tunnel', side: 'right',
    lines: [
      elias('คน สาม หนาว ...พ่อ', 'surprised'),
      say('jonas', 'พ่อ? พ่อใครครับ'),
      story('เอเลียสไม่ตอบ มือเขายังจับค้อนอยู่'),
      say('jonas', 'เปิดได้อีกครั้งเดียวนะครับ ถ้าเปิดแล้วปิดไม่ทัน ...ทั้งภูเขานี่'),
    ],
    ask: 'เปิดประตูอีกครั้งไหม',
  },

  options: [
    {
      id: 'open', title: 'เปิดอีกครั้ง', detail: 'คนสามคนจะได้เข้ามา ถ้าแรงดันในถังพอจะปิดได้ทัน', known: 'หนึ่งในนั้นเรียกเขาว่าพ่อ',
      act: 'หมุนวงล้อแดง', art: 'elias-serious', ambience: 'snow', picture: 'cg-again', focus: 44,
      lines: [
        story('ประตูแง้มออกแค่ไหล่คน หิมะพุ่งเข้ามาก่อน แล้วตามด้วยคนสามคน'),
        say('anna', '...พ่อยังเฝ้าอยู่จริง ๆ ด้วย'),
        elias('ประตูน่ะเหรอ', 'worried'),
        elias('...เปล่า เฝ้ารอ', 'smile'),
        say('lina', 'แม่!'),
        story('ผู้หญิงเสื้อเหลืองข้างหลังทรุดลงกอดลีนา หิมะยังเต็มผม'),
        ...flash,
      ],
      ripples: [
        { to: '4-5', when: '12:56 น. หลังประตู', text: 'แรงดันในถังเหลือศูนย์ ครั้งนี้ต้องมีคนปิดประตูด้วยมือ' },
        { to: '6-4', when: 'สิบปีจากนี้', text: 'เตียงหมายเลข 300 มีป้ายชื่อแขวนอยู่' },
      ],
    },
    {
      id: 'shut', title: 'ไม่เปิด', detail: 'คนหลายร้อยคนข้างในจะปลอดภัยแน่นอน ต้องเคาะบอกคนข้างนอกว่าไปทางไหน', known: 'เขาจะต้องเคาะคำนั้นด้วยตัวเอง',
      act: 'ยกค้อนขึ้นเคาะ', art: 'elias-worried', ambience: 'radio-nook', picture: 'cg-shutdoor', focus: 54,
      lines: [
        story('เอเลียสเคาะยาวที่สุดในชีวิต บอกทางไปอุโมงค์รถไฟเก่า สองกิโลเมตร ขวามือ มีตะเกียง'),
        story('ปลายท่ออีกฝั่งเงียบไปนาน แล้วเคาะกลับมาสองชุด ห้า ...สี่'),
        elias('ขอบคุณ ...เธอเคาะว่าขอบคุณ', 'worried'),
        ...when('4-1:listed', story('ที่อุโมงค์รถไฟเก่ายังมีคนเก้าสิบหกคน กับตะเกียงที่โยนาสแบ่งไว้ให้')),
        ...unless('4-1:listed', say('jonas', 'ที่นั่นลึกพอครับ ผมเคยไปดูมาแล้ว ลึกพอจริง ๆ')),
        ...flash,
      ],
      ripples: [
        { to: '4-5', when: '12:56 น. หลังประตู', text: 'ยังเหลือแรงดันในถังอีกหนึ่งครั้ง และคนคนหนึ่งที่มองมันไม่วางตา' },
        { to: '6-4', when: 'สิบปีจากนี้', text: 'บนท่อเหล็กมีรอยค้อนบุ๋มลึกอยู่จุดเดียว เคาะซ้ำที่เดิมมาสิบปี' },
      ],
    },
  ],
  summary: { title: '12:48 น.', lead: 'เอเลียสเลือก' },

  fail: [
    story('เสียงเคาะเบาลง เบาลง แล้วหายไป'),
    elias('อย่าเพิ่งไป ...เคาะอีกที ผมฟังอยู่', 'worried'),
    say('outside', 'ก๊อก'),
  ],
};
