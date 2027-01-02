import type { Stage } from '../engine/types';
import { haruki, note, say, story, unless, when } from './lines';

/** 20:14. A microphone that reaches nobody, and a number that somebody has to say aloud. */
export const stage22: Stage = {
  id: '2-2',
  title: 'เสียงประกาศ',
  place: 'สถานีโคฮารุ โตเกียว',
  tMinus: 46 * 60,
  localStart: 20 * 3600 + 14 * 60,
  seconds: 180,
  timeStar: 60,

  intro: {
    view: 'booth',
    lines: [
      haruki('ผู้โดยสารโปรดทราบ ...ผู้โดยสาร', 'neutral'),
      haruki('ไม่มีเสียงออกเลย ลำโพงเงียบทั้งสถานี', 'worried'),
      ...when('2-1:open', say('kudo', 'ข้างล่างคนยืนกันจนมองไม่เห็นพื้น เขารอให้มีใครบอกอะไรสักอย่าง')),
      ...when('2-1:queue', say('kudo', 'แถวยังเรียบร้อยดี แต่คนท้ายแถวเริ่มถามแล้วว่าจะได้ขึ้นไหม')),
      haruki('ที่นั่งพันสองร้อย ตอนนี้ในสถานีมีพันสี่ร้อยแปดสิบ', 'worried'),
      say('kudo', 'ต้นลงไปดูห้องเครื่องแล้ว ช่างไฟคนเดียวที่ยังมาทำงาน'),
      haruki('ผมลงไปช่วยครับ', 'serious'),
    ],
  },

  task: 'ต่อเสียงประกาศกลับมา',
  ready: 'ครบแล้ว ไปที่แผงสายในห้องเครื่อง',
  goals: [
    { fact: 'diagram', name: 'ผังสายลำโพง', icon: 'note' },
    { fact: 'fuse', name: 'ฟิวส์', icon: 'battery' },
    { fact: 'cable', name: 'สายสำรอง', icon: 'cable' },
  ],
  notes: [
    { fact: 'diagram', title: 'ผังที่ต้นวาดเอง', text: 'ไฟออกจากเครื่องเสียง ต้องไปให้ถึง ต้นทาง ปลายทาง บันได', by: 'ต้น' },
    { fact: 'record', title: 'บันทึกเหตุการณ์ เก้าปีก่อน', text: '20:58:00 ปิดประตูตรงเวลา ผู้โดยสารขึ้นไม่ทัน 1 คน หญิงสูงอายุ', by: 'ฮารุกิ เดือนแรกที่ทำงาน' },
    { fact: 'tape', title: 'เทปเสียงประกาศเก่า', text: '"ประตูกำลังจะปิด" แล้วมีเสียงผู้หญิงแทรกเข้ามาว่า "รอด้วยค่ะ"', by: 'วันเดียวกัน' },
  ],

  views: [
    { id: 'booth', name: 'ห้องประกาศ', picture: 'booth', start: 50 },
    { id: 'rack', name: 'ห้องเครื่อง', picture: 'rack', start: 54, props: [{ art: 'ton-rail', at: [57, 92], height: 62 }] },
    { id: 'platform', name: 'ชานชาลา 3', picture: 'platform', star: [57, 22], start: 34, clocks: [{ at: [31.9, 20], size: 17.6, off: -60 }], props: [{ art: 'mio-rail', at: [41, 91], height: 54 }] },
  ],

  spots: [
    { id: 'mic', view: 'booth', label: 'ไมโครโฟน', at: [50, 50], looks: [{ lines: [haruki('ไฟติด แต่เสียงไปไม่ถึงไหน สายขาดอยู่ข้างล่าง', 'neutral')] }] },
    { id: 'window', view: 'booth', label: 'หน้าต่าง', at: [59, 22], looks: [{ lines: [haruki('ทุกคนเงยหน้ามองมาที่หน้าต่างนี้ เหมือนรอให้ผมรู้อะไรมากกว่าเขา', 'worried')] }] },
    {
      id: 'drawer', view: 'booth', label: 'ลิ้นชักล่างสุด', at: [29, 83], hidden: true,
      looks: [
        { needs: ['record'], lines: [haruki('ลายมือผมตอนเพิ่งเข้าทำงาน ตัวหนังสือตรงทุกตัว', 'neutral')] },
        { gives: ['record'], lines: [haruki('สมุดบันทึกเหตุการณ์เล่มแรกของผมเอง', 'neutral'), note('20:58:00 ปิดประตูตรงเวลา ผู้โดยสารขึ้นไม่ทัน 1 คน หญิงสูงอายุ'), haruki('ตอนนั้นหัวหน้าเซ็นให้โดยไม่พูดอะไรเลย', 'worried')] },
      ],
    },
    { id: 'tea', view: 'booth', label: 'ถ้วยชา', at: [57, 71], looks: [{ lines: [haruki('ชาของหัวหน้ายังอุ่นอยู่ ชงไว้สองถ้วยเหมือนทุกคืน', 'smile')] }] },

    {
      id: 'ton', view: 'rack', label: 'ต้น', at: [57, 46], person: true,
      looks: [
        { needs: ['diagram'], lines: [say('ton', 'ต่อให้ไฟเดินได้ก่อนครับ สวยไม่สวยค่อยว่ากันพรุ่งนี้')] },
        {
          gives: ['diagram'],
          lines: [
            ...when('1-1:elders', say('ton', 'พี่ฮารุกิ! ยายผมโทรมาเมื่อกี้ ยายขึ้นรถแล้ว แมวก็ขึ้นด้วย'), haruki('...ดีใจด้วยนะ', 'smile')),
            ...unless('1-1:elders', say('ton', 'ผมโทรหายายที่กรุงเทพฯ สิบสี่ครั้งแล้ว สายไม่ติดเลยครับ'), haruki('ลองครั้งที่สิบห้านะ', 'worried')),
            say('ton', 'สายตรงนี้ใครต่อไว้ก็ไม่รู้ มั่วหมด ผมวาดผังให้ใหม่แล้ว'),
          ],
        },
      ],
    },
    {
      id: 'cabinet', view: 'rack', label: 'ตู้ฟิวส์', at: [72, 44],
      looks: [
        { needs: ['fuse'], lines: [haruki('เหลือช่องว่างหนึ่งช่องกับรอยไหม้', 'neutral')] },
        { gives: ['fuse'], lines: [haruki('ฟิวส์ขาดไปตัวหนึ่ง แต่ข้างฝาตู้มีสำรองติดเทปไว้', 'surprised'), haruki('คนที่ติดไว้ คงคิดว่าสักวันจะมีใครรีบ', 'smile')] },
      ],
    },
    {
      id: 'coil', view: 'rack', label: 'ม้วนสาย', at: [31.5, 82],
      looks: [
        { needs: ['cable'], lines: [haruki('ตัดมาพอใช้แล้ว', 'neutral')] },
        { gives: ['cable'], lines: [haruki('สายสำรองยังไม่ได้แกะห่อเลย', 'neutral')] },
      ],
    },
    {
      id: 'board', view: 'rack', label: 'แผงสาย', at: [40, 50],
      looks: [
        { needs: ['diagram', 'fuse', 'cable'], opens: true, lines: [say('ton', 'ผมจับสาย พี่หมุนข้อต่อนะครับ'), haruki('ต้นทาง ปลายทาง บันได ต้องได้ยินพร้อมกัน', 'serious')] },
        { needs: ['diagram'], lines: [haruki('มีผังแล้ว ยังขาดของอยู่', 'neutral')] },
        { lines: [haruki('สายพันกันเป็นก้อน ไม่รู้ว่าเส้นไหนไปไหน', 'worried')] },
      ],
    },
    {
      id: 'tape', view: 'rack', label: 'เทปเก่าบนตู้', at: [17, 21], hidden: true,
      looks: [
        { needs: ['tape'], lines: [haruki('ฟังครั้งเดียวก็พอแล้ว', 'worried')] },
        { gives: ['tape'], lines: [haruki('เทปอัดเสียงประกาศ วันที่เก้าปีก่อน', 'neutral'), story('"ประตูกำลังจะปิด โปรดระวัง" แล้วมีเสียงผู้หญิงหอบ ๆ ดังแทรกเข้ามา "รอด้วยค่ะ"'), haruki('...ผมได้ยินนะ คืนนั้นผมได้ยิน', 'worried')] },
      ],
    },

    {
      id: 'mio', view: 'platform', label: 'มิโอะ', at: [40, 57], person: true,
      looks: [
        { needs: ['met-mio'], lines: [say('mio', 'หนูเป่าเพลงเดียวได้ตั้งสิบสองรอบแล้วค่ะ')] },
        { gives: ['met-mio'], lines: [say('mio', 'ลำโพงไม่ดัง หนูเลยเป่าทรัมเป็ตแทนไปพลาง ๆ'), haruki('มีคนบ่นไหมครับ', 'neutral'), say('mio', 'มีคนขอเพลงค่ะ')] },
      ],
    },
    { id: 'speaker', view: 'platform', label: 'ลำโพงบนเสา', at: [51, 41], looks: [{ lines: [haruki('เงียบสนิท ปกติบ่นทั้งวันว่ามันดังเกินไป', 'neutral')] }] },
    { id: 'pot', view: 'platform', label: 'กระถางดอกไม้ขาว', at: [26.5, 65], looks: [{ lines: [haruki('ต้นมะลิที่ต้นหอบมาจากไทย ตั้งชื่อให้ว่า "ลูกพี่"', 'smile')] }] },
  ],

  hints: [
    { not: ['diagram'], text: 'ต้นอยู่ในห้องเครื่อง เขาวาดผังสายไว้แล้ว' },
    { not: ['fuse'], text: 'ในห้องเครื่องมีตู้ฟิวส์เปิดอยู่ทางขวา' },
    { not: ['cable'], text: 'ม้วนสายสำรองวางอยู่บนพื้นห้องเครื่อง' },
    { text: 'ครบแล้ว ไปที่แผงสายในห้องเครื่อง' },
  ],
  puzzle: {
    id: 'tiles', plan: 'wires',
    task: 'ต่อสายให้ถึงลำโพงครบสามจุด',
    note: 'ต้นทาง ปลายทาง บันได ต้องได้ยินพร้อมกัน',
    how: 'แตะข้อต่อเพื่อหมุน เมื่อคิดว่าครบแล้วกดจ่ายไฟ',
    slip: 'ไฟไปไม่ถึง',
    clean: 'จ่ายไฟครั้งเดียวติดทุกจุด',
    slips: 'จ่ายไฟไม่ถึง {n} ครั้ง',
  },

  secret: {
    needs: ['record', 'tape'],
    name: 'คืนที่ประตูปิดตรงเวลา',
    lines: [haruki('คืนนั้นคุณยายฮานะกำลังจะไปโรงพยาบาล สามีท่านรออยู่', 'worried'), haruki('ผมเห็นท่านวิ่งลงบันไดมา แล้วผมก็ปิดประตู ...เพราะมันตรงเวลา', 'worried')],
  },

  question: {
    view: 'booth', side: 'left',
    lines: [
      say('ton', 'ไฟเข้าแล้วครับ! พูดได้เลย ทั้งสถานีได้ยิน'),
      haruki('ที่นั่งขาดไปสองร้อยแปดสิบ', 'worried'),
      say('kudo', 'ถ้าบอกไป อาจวุ่นวาย ถ้าไม่บอก เขาจะรู้เองตอนประตูปิด'),
      say('kudo', 'ผมไม่มีคำตอบให้นะ เรื่องนี้ไม่มีในคู่มือ'),
    ],
    ask: 'จะพูดว่าอะไร',
  },

  options: [
    {
      id: 'truth', title: 'บอกว่าที่ไม่พอ', detail: 'ทุกคนจะรู้ตอนนี้ ว่าต้องมีคนไม่ได้ขึ้น', known: 'คุณยายฮานะก็คงกำลังฟังอยู่',
      act: 'พูดความจริง', art: 'haruki-serious', ambience: 'booth', picture: 'cg-truth', focus: 62,
      lines: [
        haruki('ผู้โดยสารทุกท่าน ขบวนนี้มีที่ไม่พอครับ ขาดไปสองร้อยแปดสิบที่', 'serious'),
        haruki('ผมไม่รู้ว่าควรทำยังไง ...ใครคิดออก ช่วยบอกผมด้วยครับ', 'worried'),
        story('เงียบไปสามวินาที แล้วเบาะทุกตัวก็ถูกยกออกจากตู้รถ ส่งต่อมือกันมาวางเรียงบนชานชาลา'),
        say('mio', 'ยืนกันก็ได้นี่คะ! ถ้ายืน จุได้อีกตั้งเยอะ'),
        haruki('...ขอบคุณครับ', 'smile'),
      ],
      ripples: [{ to: '2-5', when: '20:55 น. ชานชาลาสาม', text: 'ในรถไม่มีเบาะเหลือสักตัว มีแต่คนที่ขยับให้กัน' }],
    },
    {
      id: 'promise', title: 'บอกว่ามีขบวนหน้า', detail: 'ทุกคนจะสบายใจ จนกว่าจะรู้ว่าไม่มี',
      act: 'บอกให้รอ', art: 'kudo', ambience: 'platform', picture: 'cg-promise', focus: 48,
      lines: [
        haruki('ขอให้ทุกท่านรอบนชานชาลา จะมีอีกขบวนตามมาครับ', 'neutral'),
        story('เด็กผู้ชายคนหนึ่งเงยหน้ายิ้มให้ลำโพง'),
        say('ton', 'พี่ ...มีจริงเหรอครับ'),
        haruki('ตอนนี้ยังไม่มี', 'worried'),
        haruki('เพราะงั้นเราต้องไปหามาให้ได้', 'serious'),
      ],
      ripples: [{ to: '2-5', when: '20:55 น. ชานชาลาสาม', text: 'ยังมีคนรอขบวนถัดไปอยู่ ทั้งที่นาฬิกาเหลือห้านาที' }],
    },
  ],
  summary: { title: '20:17 น.', lead: 'ฮารุกิเลือก' },

  fail: [
    say('kudo', 'ฮารุกิ คนเริ่มเดินออกจากสถานีแล้ว เขาคิดว่าไม่มีใครอยู่ในนี้'),
    haruki('ผมยังอยู่ครับ ...แค่ไม่มีใครได้ยิน', 'worried'),
    say('ton', 'อีกรอบครับพี่ คราวนี้ทัน'),
  ],
};
