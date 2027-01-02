import type { Stage } from '../engine/types';
import { mali, note, say, story, unless, when } from './lines';

/** 11:18. Two voices somewhere on the turning Earth, and one antenna. */
export const stage52: Stage = {
  id: '5-2',
  title: 'บ้านอยู่ข้างล่าง',
  place: 'สถานีอวกาศฮาร์เบอร์',
  tMinus: 42 * 60,
  localStart: 11 * 3600 + 18 * 60,
  seconds: 180,
  timeStar: 60,

  intro: {
    view: 'cupola',
    lines: [
      ...when('5-1:one', say('mateo', 'ผมเฝ้าห้องควบคุมให้ คุณหาสัญญาณไปเลย')),
      ...when('5-1:all', story('ทั้งสถานีมีแต่เสียงพัดลม มะลิพูดกับตัวเองเบา ๆ จะได้มีเสียงคน')),
      mali('ดาวเทียมสื่อสารดับไปครึ่งฟ้าแล้ว เหลือแต่เสาของเราเอง', 'serious'),
      mali('ข้างล่างมีคนพยายามเรียกเราอยู่ เบามาก', 'worried'),
      mali('ฝั่งหนึ่งเช้าแล้ว ฝั่งหนึ่งเพิ่งค่ำ', 'neutral'),
      mali('บ้านหนูอยู่ฝั่งที่เพิ่งค่ำ', 'worried'),
    ],
  },

  task: 'หาเสียงคนในสัญญาณรบกวน',
  ready: 'ครบแล้ว กลับไปที่โดมหน้าต่าง',
  goals: [
    { fact: 'pattern', name: 'จังหวะของเสียงคน', icon: 'wave' },
    { fact: 'motor', name: 'มอเตอร์เสา', icon: 'wheel' },
    { fact: 'where', name: 'เส้นแบ่งกลางคืน', icon: 'orbit' },
  ],
  notes: [
    { fact: 'pattern', title: 'การ์ดสอนฟังสัญญาณ', text: 'เครื่องเต้นเท่ากันตลอด คนเต้นสามครั้งแล้วเว้น', by: 'อันยาเขียนให้' },
    { fact: 'where', title: 'นาฬิกาสองฝั่งโลก', text: 'เสียงอ่อนมาจากฝั่งที่เพิ่งมืด แถวแสงไฟเมือง', by: 'บันทึกการผ่านฟ้า' },
    { fact: 'message', title: 'ข้อความที่ส่งเมื่อสี่ปีก่อน', text: 'พ่อเลิกเขียนไปหาเขาเถอะ คนที่ทำงานหนูเขาหัวเราะกัน', by: 'มะลิ' },
    { fact: 'answer', title: 'ข้อความตอบกลับ', text: 'โอเคลูก พ่อจะไม่ใส่นามสกุลแล้ว', by: 'พ่อ' },
  ],

  views: [
    { id: 'cupola', name: 'โดมหน้าต่าง', picture: 'cupola', star: [71, 16], start: 50 },
    { id: 'comms', name: 'ห้องควบคุม', picture: 'comms', start: 48, props: [{ art: 'mateo-orbit', at: [14, 92], height: 62, when: { needs: ['5-1:one'] } }] },
    { id: 'quarters', name: 'ห้องนอน', picture: 'quarters', start: 50 },
  ],

  spots: [
    {
      id: 'stick', view: 'cupola', label: 'คันหันเสา', at: [63, 44],
      looks: [
        { needs: ['pattern', 'motor', 'where'], opens: true, lines: [mali('สามครั้งแล้วเว้น ...พูดอีกทีนะคะ หนูฟังอยู่', 'serious')] },
        { needs: ['motor'], lines: [mali('เสาหมุนได้แล้ว แต่ยังไม่รู้ว่าต้องฟังอะไร', 'neutral')] },
        { lines: [mali('คันหันเสาไม่ตอบสนอง มอเตอร์ยังไม่ได้ไฟ', 'neutral')] },
      ],
    },
    { id: 'city', view: 'cupola', label: 'แสงไฟเมือง', at: [53, 68], looks: [{ lines: [mali('แสงเล็ก ๆ ริมอ่าวนั่นไง กรุงเทพฯ ...มืดไปเกือบหมดแล้ว', 'worried')] }] },
    { id: 'camera', view: 'cupola', label: 'หน้าต่างบานซ้าย', at: [21, 70], looks: [{ lines: [mali('แปดเดือน ถ่ายรูปบ้านตัวเองจากบานนี้ไว้สี่ร้อยกว่ารูป ไม่เคยส่งให้ใครดู', 'neutral')] }] },
    { id: 'star', view: 'cupola', label: 'ดาวดวงนั้น', at: [71, 16], looks: [{ lines: [mali('จากตรงนี้มันไม่ใช่ดาว มันเป็นก้อนหินที่มีเงา', 'serious')] }] },

    {
      id: 'board', view: 'comms', label: 'แผงสวิตช์', at: [87, 50],
      looks: [
        { needs: ['motor'], lines: [mali('ไฟเข้ามอเตอร์แล้ว', 'neutral')] },
        { gives: ['motor'], lines: [story('มะลิไล่นิ้วไปตามสวิตช์สามแถว กดตัวเดียวที่ไม่มีใครติดป้ายไว้'), mali('ติดแล้ว', 'smile')] },
      ],
    },
    {
      id: 'card', view: 'comms', label: 'การ์ดใต้หนังยาง', at: [85, 79],
      looks: [
        { needs: ['pattern'], lines: [mali('คนเต้นสามครั้งแล้วเว้น', 'neutral')] },
        { gives: ['pattern'], lines: [note('เครื่องเต้นเท่ากันตลอด คนเต้นสามครั้งแล้วเว้น'), mali('อันยาเขียนให้วันแรกที่มาถึง เธอบอกว่าสักวันจะได้ใช้', 'smile')] },
      ],
    },
    {
      id: 'mateo', view: 'comms', label: 'มาเตโอ', at: [14, 56], person: true, when: { needs: ['5-1:one'] },
      looks: [
        { needs: ['met-mateo2'], lines: [say('mateo', 'เจอแล้วเปิดให้ผมฟังด้วยนะ ผมคิดถึงเสียงคนที่ไม่ใช่เราสองคน')] },
        { gives: ['met-mateo2'], lines: [say('mateo', 'ดวงอาทิตย์เสียงดังสุด อย่าไปหลงมัน'), mali('มีเสียงแบบไหนอีกคะ', 'neutral'), say('mateo', 'ดาวเทียมอากาศ เต้นตึ๊ก ๆ เท่ากันเป๊ะ น่าเบื่อมาก')] },
      ],
    },
    {
      id: 'passes', view: 'comms', label: 'บันทึกการผ่านฟ้า', at: [45, 58],
      looks: [
        { needs: ['where'], lines: [mali('ฝั่งที่เพิ่งมืด แถวแสงไฟเมือง', 'neutral')] },
        { gives: ['where'], lines: [note('เสียงอ่อนมาจากฝั่งที่เพิ่งมืด แถวแสงไฟเมือง'), mali('อีกหกนาทีเราจะผ่านเหนือกรุงเทพฯ พอดี', 'surprised')] },
      ],
    },

    {
      id: 'laptop', view: 'quarters', label: 'ข้อความเก่า', at: [72, 54], hidden: true,
      looks: [
        { needs: ['message'], lines: [mali('ตอนนั้นพิมพ์เร็วมาก ไม่ได้อ่านทวนเลย', 'worried')] },
        { gives: ['message'], lines: [note('พ่อเลิกเขียนไปหาเขาเถอะ คนที่ทำงานหนูเขาหัวเราะกัน'), mali('...หนูเป็นคนส่งเอง', 'worried')] },
      ],
    },
    {
      id: 'pouch', view: 'quarters', label: 'ข้อความถัดไป', at: [55, 48], hidden: true, when: { needs: ['message'] },
      looks: [
        { needs: ['answer'], lines: [mali('พ่อใส่จุดท้ายประโยคทุกครั้ง ครั้งนี้ไม่ได้ใส่', 'worried')] },
        { gives: ['answer'], lines: [note('โอเคลูก พ่อจะไม่ใส่นามสกุลแล้ว'), mali('พ่อไม่ได้เลิกเขียน ...พ่อแค่ทำให้ไม่มีใครรู้ว่าเป็นพ่อหนู', 'worried')] },
      ],
    },
    { id: 'drawing', view: 'quarters', label: 'ภาพวาดดอกไม้', at: [73, 80], looks: [{ lines: [mali('วาดตอนเจ็ดขวบ ดอกไม้ที่เป็นดาว หรือดาวที่เป็นดอกไม้ จำไม่ได้แล้ว', 'smile')] }] },
    { id: 'sleeping', view: 'quarters', label: 'ถุงนอน', at: [34, 46], looks: [{ lines: [mali('ไม่ได้นอนมาสองวัน แต่ไม่ง่วงเลย', 'neutral')] }] },
  ],

  hints: [
    { not: ['motor'], text: 'มอเตอร์เสายังไม่มีไฟ แผงสวิตช์อยู่ในห้องควบคุม' },
    { not: ['pattern'], text: 'การ์ดสอนฟังสัญญาณอยู่ใต้หนังยางในห้องควบคุม' },
    { not: ['where'], text: 'บันทึกการผ่านฟ้าบนจอในห้องควบคุมบอกว่าเสียงมาจากทางไหน' },
    { text: 'ครบแล้ว กลับไปที่คันหันเสาในโดมหน้าต่าง' },
  ],
  puzzle: {
    id: 'seek',
    task: 'หันเสาไปหาเสียงคน',
    note: 'คนเต้นสามครั้งแล้วเว้น มาจากฝั่งที่เพิ่งมืด',
    how: 'ลากวงเล็งไปบนโลก ดูเส้นคลื่น แล้วกดค้างเพื่อจับสัญญาณ',
    slip: 'จับผิดเสียง',
    clean: 'จับเสียงคนได้ตั้งแต่ครั้งแรก',
    slips: 'จับผิดเสียง {n} ครั้ง',
  },

  secret: {
    needs: ['message', 'answer'],
    name: 'พ่อไม่ได้เลิกเขียน',
    lines: [mali('หนูอายเขา', 'worried'), mali('แล้วพ่อก็ช่วยให้หนูไม่ต้องอาย ...แทนที่จะโกรธ', 'worried')],
  },

  question: {
    view: 'cupola', side: 'left',
    lines: [
      mali('สองเสียง เรียกมาพร้อมกันเลย', 'surprised'),
      say('june5', '...ฮาร์เบอร์ นี่แมริแลนด์ เรามีเส้นทางใหม่จะส่งให้ตะเกียง ต้องใช้เสาหลักทั้งหกนาที'),
      say('father', '...มะลิ ...ได้ยิน ...ท่าดาว'),
      mali('เสาหลักหันได้ทางเดียว อีกทางจะเหลือแค่วิทยุมือถือ', 'worried'),
    ],
    ask: 'จะหันเสาไปทางไหน',
  },

  options: [
    {
      id: 'maryland', title: 'หันไปแมริแลนด์', detail: 'ตะเกียงจะได้ตัวเลขครบทุกตัว ส่วนพ่อจะได้ยินเธอแค่ขาด ๆ หาย ๆ',
      act: 'รับเส้นทางใหม่', art: 'mali5-serious', ambience: 'comms', picture: 'cg-west', focus: 78,
      lines: [
        mali('แมริแลนด์ ฮาร์เบอร์พร้อมรับค่ะ', 'serious'),
        story('ตัวเลขไหลขึ้นมาเต็มจอ มะลิหยิบวิทยุมือถือด้วยมืออีกข้าง'),
        mali('...ท่าดาว นี่ฮาร์เบอร์ มีใครได้ยินไหมคะ', 'worried'),
        ...when('1-3:send', say('father', '...เล่ม 132 หน้าสุดท้าย ...เชื่อพ่อนะ'), mali('หนูเชื่อพ่อค่ะ', 'worried')),
        ...when('1-3:light', say('father', '...ได้ยินเสียงก็พอแล้ว'), mali('พ่อ ...พ่อคะ', 'worried')),
      ],
      ripples: [{ to: '5-4', when: '11:40 น. ในวงโคจร', text: 'ตะเกียงรู้ทุกอย่างที่แมริแลนด์รู้ เหลือแค่ให้มือของเธอนิ่งพอ' }],
    },
    {
      id: 'home', title: 'หันไปท่าดาว', detail: 'จะได้ยินเสียงพ่อชัด ๆ หกนาทีเต็ม ส่วนตัวเลขของตะเกียงจะมาไม่ครบ', known: 'สี่ปีที่ไม่ได้โทรกลับ',
      act: 'หันเสากลับบ้าน', art: 'mali5-worried', ambience: 'cupola', picture: 'cg-east', focus: 54,
      lines: [
        say('father', 'มะลิ? ...ชัดแล้ว ได้ยินชัดเลยลูก'),
        ...when('answer', mali('พ่อ ...หนูขอโทษนะ เรื่องข้อความนั้น', 'worried'), say('father', 'ข้อความไหน พ่อแก่แล้ว จำไม่ได้หรอก')),
        ...unless('answer', mali('พ่อ กินข้าวหรือยัง', 'worried'), say('father', 'ยังเลย คนบนตึกเขากำลังแบ่งกันอยู่')),
        ...when('1-3:send', say('father', 'เดี๋ยวพ่อส่งสมุดขึ้นไปให้ทั้งกล่องเลยนะ เปิดเครื่องรับไว้')),
        ...when('1-3:light', say('father', 'ไฟที่นี่ต้องเอาไปส่องบันไดก่อน สมุดเลยส่งให้ไม่ได้ ...ไม่เป็นไรนะลูก')),
        mali('อีกนิดเดียวนะคะ ยังผ่านไม่หมดฟ้า', 'worried'),
      ],
      ripples: [{ to: '5-5', when: 'สิบห้านาทีสุดท้าย ในวงโคจร', text: 'เธอรู้แล้วว่าพ่ออยู่ตรงไหนของแสงไฟข้างล่าง' }],
    },
  ],
  summary: { title: '11:28 น.', lead: 'มะลิเลือก' },

  fail: [
    mali('เลยขอบฟ้าไปแล้ว', 'worried'),
    mali('อีกเก้าสิบนาทีถึงจะวนกลับมา ...ไม่เอา ลองอีกที', 'serious'),
  ],
};
