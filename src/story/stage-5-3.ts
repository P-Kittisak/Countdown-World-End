import type { Stage } from '../engine/types';
import { mali, note, say, story, unless, when } from './lines';

/** 11:32. Twenty-one units of power, and a list that needs thirty. */
export const stage53: Stage = {
  id: '5-3',
  title: 'ไฟไม่พอ',
  place: 'สถานีอวกาศฮาร์เบอร์',
  tMinus: 28 * 60,
  localStart: 11 * 3600 + 32 * 60,
  seconds: 180,
  timeStar: 60,
  extra: [{ needs: ['5-1:one'], seconds: 30, why: 'มาเตโอช่วยถอดแบตเตอรี่รอไว้แล้ว +30 วินาที' }],

  intro: {
    view: 'powerbay',
    lines: [
      mali('ฝุ่นจากมะลิบังแผงโซลาร์ ไฟเข้าแค่ครึ่งเดียว', 'worried'),
      ...when('5-1:one', say('mateo', 'เหลือแบตหกก้อน ผมเรียงตามขนาดให้แล้ว สวยไหม')),
      ...when('5-1:all', mali('เหลือแบตหกก้อน ...มาเตโอ ช่วยหยิบ', 'neutral'), story('ไม่มีใครตอบ มะลิหันไปหยิบเอง')),
      mali('สายนำทางต้องการเก้า อากาศเจ็ด คอมพิวเตอร์ห้า', 'serious'),
      mali('รวมแล้วพอดีเป๊ะ ไม่เหลือให้อย่างอื่นเลย', 'worried'),
    ],
  },

  task: 'แบ่งไฟให้สามระบบ',
  ready: 'ครบแล้ว กลับไปที่ตู้แบตเตอรี่ในห้องไฟ',
  goals: [
    { fact: 'gloves', name: 'ถุงมือกันไฟ', icon: 'hand' },
    { fact: 'numbers', name: 'ตัวเลขที่ต้องใช้', icon: 'note' },
    { fact: 'bus', name: 'รางไฟสำรอง', icon: 'battery' },
  ],
  notes: [
    { fact: 'numbers', title: 'แผ่นแปะหน้าตู้', text: 'สายนำทาง 9 อากาศ 7 คอมพิวเตอร์ 5 ห้ามขาด ห้ามเกิน', by: 'คู่มือฉุกเฉิน' },
    { fact: 'label', title: 'ป้ายกระถางในห้องแล็บ', text: 'การทดลองที่ 41: พืชไม่ทราบชนิด ไม่ได้อยู่ในรายการ', by: 'อันยา แกล้งไม่รู้' },
    { fact: 'parcel', title: 'ซองพัสดุเปล่า', text: 'ถึงลูก ปลูกไว้ดูเล่น ไม่ต้องตอบก็ได้', by: 'พ่อ ก่อนวันปล่อยยาน' },
  ],

  views: [
    { id: 'powerbay', name: 'ห้องไฟ', picture: 'powerbay', start: 48, props: [{ art: 'mateo-orbit', at: [78, 90], height: 64, when: { needs: ['5-1:one'] } }] },
    { id: 'greenlab', name: 'ห้องแล็บ', picture: 'greenlab', start: 46 },
    { id: 'comms', name: 'ห้องควบคุม', picture: 'comms', start: 48 },
  ],

  spots: [
    {
      id: 'cabinet', view: 'powerbay', label: 'ตู้แบตเตอรี่', at: [40, 30],
      looks: [
        { needs: ['gloves', 'numbers', 'bus'], opens: true, lines: [mali('หกก้อน สามระบบ ไม่ให้เหลือแม้แต่หน่วยเดียว', 'serious')] },
        { lines: [mali('แตะมือเปล่าไม่ได้ แล้วก็ยังไม่รู้ว่าต้องแบ่งเท่าไหร่', 'neutral')] },
      ],
    },
    {
      id: 'bus', view: 'powerbay', label: 'รางไฟสำรอง', at: [40, 82],
      looks: [
        { needs: ['bus'], lines: [mali('รางไฟพร้อมแล้ว', 'neutral')] },
        { gives: ['bus'], lines: [story('มะลิมุดเข้าไปครึ่งตัว ดันสวิตช์ตัวใหญ่ด้วยเท้า'), mali('ไม่มีแรงโน้มถ่วงก็ดีแบบนี้แหละ', 'smile')] },
      ],
    },
    { id: 'frost', view: 'powerbay', label: 'น้ำแข็งบนท่อ', at: [6, 60], looks: [{ lines: [mali('ห้องนี้ติดลบแล้ว หายใจเป็นควันเลย', 'worried')] }] },
    {
      id: 'mateo', view: 'powerbay', label: 'มาเตโอ', at: [76, 72], person: true, when: { needs: ['5-1:one'] },
      looks: [
        { needs: ['met-mateo3'], lines: [say('mateo', 'อย่าถามว่าหนาวไหม ผมมาจากปาตาโกเนีย')] },
        { gives: ['met-mateo3'], lines: [say('mateo', 'ตอนเด็กผมเป็นคนแบ่งเค้ก เพราะใครแบ่งต้องเลือกทีหลัง'), mali('แล้วได้ชิ้นเล็กตลอดเลยไหมคะ', 'smile'), say('mateo', 'เปล่า ผมแบ่งเท่ากันเก่งมาก')] },
      ],
    },

    {
      id: 'gloves', view: 'greenlab', label: 'ตู้อุปกรณ์', at: [79, 52],
      looks: [
        { needs: ['gloves'], lines: [mali('ใส่แล้ว หนาไปหน่อยแต่อุ่นดี', 'neutral')] },
        { gives: ['gloves'], lines: [mali('ถุงมือกันไฟอยู่กับช็อกโกแลตที่มาเตโอซ่อนไว้', 'smile')] },
      ],
    },
    {
      id: 'plant', view: 'greenlab', label: 'ต้นมะลิ', at: [12, 64],
      looks: [
        { needs: ['label', 'parcel'], lines: [mali('โตขึ้นทุกวัน ทั้งที่ไม่มีข้างบนข้างล่างให้มันเลือก', 'smile')] },
        { lines: [mali('ต้นไม้ต้นเดียวบนสถานี ไฟปลูกยังติดอยู่', 'smile')] },
      ],
    },
    {
      id: 'label', view: 'greenlab', label: 'ป้ายกระถาง', at: [15, 83], hidden: true,
      looks: [
        { needs: ['label'], lines: [mali('อันยารู้ตั้งแต่วันแรก แต่ไม่เคยฟ้องใคร', 'smile')] },
        { gives: ['label'], lines: [note('การทดลองที่ 41: พืชไม่ทราบชนิด ไม่ได้อยู่ในรายการ'), mali('หนูแอบเอาเมล็ดขึ้นมา ซ่อนในรองเท้า', 'neutral')] },
      ],
    },
    {
      id: 'parcel', view: 'greenlab', label: 'ซองในลิ้นชัก', at: [33, 66], hidden: true,
      looks: [
        { needs: ['parcel'], lines: [mali('"ไม่ต้องตอบก็ได้" ...พ่อรู้ว่าหนูจะไม่ตอบ', 'worried')] },
        { gives: ['parcel'], lines: [note('ถึงลูก ปลูกไว้ดูเล่น ไม่ต้องตอบก็ได้'), mali('ซองที่ใส่เมล็ดมา หนูเก็บไว้ในลิ้นชักตัวอย่างหิน', 'neutral')] },
      ],
    },
    { id: 'drops', view: 'greenlab', label: 'หยดน้ำลอย', at: [13, 42], looks: [{ lines: [mali('หยดน้ำกลมเหมือนโลกเล็ก ๆ ...แตะแล้วแตกเป็นสิบใบ', 'neutral')] }] },

    {
      id: 'sheet', view: 'comms', label: 'แผ่นคู่มือฉุกเฉิน', at: [85, 79],
      looks: [
        { needs: ['numbers'], lines: [mali('เก้า เจ็ด ห้า', 'neutral')] },
        { gives: ['numbers'], lines: [note('สายนำทาง 9 อากาศ 7 คอมพิวเตอร์ 5 ห้ามขาด ห้ามเกิน')] },
      ],
    },
    {
      id: 'screens', view: 'comms', label: 'จอนำทาง', at: [45, 58],
      looks: [{ lines: [
        ...when('5-2:maryland', mali('เส้นทางจากแมริแลนด์มาครบ ไม่ขาดสักจุด', 'neutral')),
        ...when('5-2:home', mali('เส้นทางมาไม่ครบ มีช่องว่างอยู่สามช่วง ต้องเติมเองด้วยมือ', 'worried')),
      ] }],
    },
    { id: 'radio', view: 'comms', label: 'วิทยุ', at: [60, 43], looks: [{ lines: [mali('เงียบแล้ว ผ่านพ้นกรุงเทพฯ มาแล้ว', 'worried')] }] },
  ],

  hints: [
    { not: ['numbers'], text: 'แผ่นคู่มือฉุกเฉินอยู่ในห้องควบคุม' },
    { not: ['gloves'], text: 'ถุงมือกันไฟอยู่ในตู้ในห้องแล็บ' },
    { not: ['bus'], text: 'รางไฟสำรองในห้องไฟยังไม่ได้เปิด' },
    { text: 'ครบแล้ว กลับไปที่ตู้แบตเตอรี่ในห้องไฟ' },
  ],
  puzzle: {
    id: 'power',
    task: 'แบ่งแบตเตอรี่ให้ลงตัว',
    note: 'สายนำทาง 9 อากาศ 7 คอมพิวเตอร์ 5',
    how: 'แตะแบตเตอรี่ แล้วแตะระบบที่จะให้ ถ้าเกินฟิวส์จะตัด',
    slip: 'ฟิวส์ตัด',
    clean: 'แบ่งลงตัวโดยฟิวส์ไม่ตัดเลย',
    slips: 'ฟิวส์ตัด {n} ครั้ง',
  },

  secret: {
    needs: ['label', 'parcel'],
    name: 'ต้นที่ไม่ได้อยู่ในรายการ',
    lines: [mali('พ่อฝากเมล็ดมาให้ หนูไม่ได้ตอบสักคำ', 'worried'), mali('แต่หนูเอามันมาไกลที่สุดเท่าที่ต้นไม้จะไปได้แล้วนะ', 'smile')],
  },

  question: {
    view: 'powerbay', side: 'left',
    lines: [
      mali('ครบสามระบบ แต่เสากับเครื่องทำความร้อนไม่มีไฟเหลือแล้ว', 'worried'),
      ...when('5-1:one', say('mateo', 'เสาสำรองกินไฟเท่ากับเครื่องทำความร้อนพอดี ต้องดับสักอย่าง')),
      ...unless('5-1:one', mali('เสาสำรองกินไฟเท่ากับเครื่องทำความร้อนพอดี ต้องดับสักอย่าง', 'serious')),
      mali('ไม่มีเสาสำรอง สัญญาณอาจสะดุด ไม่มีความร้อน มืออาจแข็งก่อน', 'serious'),
    ],
    ask: 'จะดับอะไร',
  },

  options: [
    {
      id: 'heat', title: 'ดับเครื่องทำความร้อน', detail: 'สัญญาณถึงตะเกียงจะนิ่งที่สุด แต่ห้องนี้จะลงไปลบสิบสององศา',
      act: 'ใส่เสื้อทุกตัวที่มี', art: 'mali5-serious', ambience: 'comms', picture: 'cg-cold', focus: 56,
      lines: [
        story('มะลิใส่เสื้อทุกตัวที่มี สวมหมวกไหมพรมที่อันยาทิ้งไว้ แล้วมัดถุงนอนติดหลังไว้อีกชั้น'),
        ...when('5-1:one', say('mateo', 'คุณเหมือนซาลาเปา'), mali('อุ่นเหมือนด้วยค่ะ', 'smile')),
        ...unless('5-1:one', mali('เหมือนซาลาเปาเลย ...เสียดายไม่มีใครเห็น', 'smile')),
        mali('สัญญาณนิ่งแล้ว เส้นตรงสวยมาก', 'serious'),
      ],
      ripples: [{ to: '5-4', when: '11:40 น. ในวงโคจร', text: 'เสาทั้งสองต้นจับตะเกียงไว้แน่น แม้มือคนคุมจะเริ่มชา' }],
    },
    {
      id: 'spare', title: 'ดับเสาสำรอง', detail: 'จะยังอุ่นพอให้มือขยับได้ดี แต่ถ้าเสาหลักสะดุด จะไม่มีอะไรมารับแทน', known: 'ต้นมะลิก็จะยังอุ่นอยู่ด้วย',
      act: 'พับเสาสำรอง', art: 'mali5-worried', ambience: 'truss', picture: 'cg-spare', focus: 26,
      lines: [
        story('ข้างนอก เสาสีขาวค่อย ๆ พับตัวลงแนบโครง ไฟเขียวดวงเล็กดับ'),
        mali('ฝากด้วยนะ เสาหลัก เหลือแค่เราแล้ว', 'serious'),
        ...when('parcel', mali('แล้วก็ฝากเธอด้วยนะ การทดลองที่ 41', 'smile')),
        story('ไฟปลูกต้นไม้ยังติดอยู่ แสงนวลลอดประตูออกมาถึงทางเดิน'),
      ],
      ripples: [{ to: '5-4', when: '11:40 น. ในวงโคจร', text: 'มือของเธอยังอุ่นและไว แต่ภาพบนจอกระตุกเป็นช่วง ๆ' }],
    },
  ],
  summary: { title: '11:35 น.', lead: 'มะลิเลือก' },

  fail: [
    story('ไฟดับวูบทั้งสถานี แล้วติดกลับมาสลัว ๆ'),
    mali('ยังไม่จบ ...ถอดออกมาให้หมด แบ่งใหม่', 'serious'),
  ],
};
