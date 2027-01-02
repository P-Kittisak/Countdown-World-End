import type { Stage } from '../engine/types';
import { haruki, note, say, story, unless, when } from './lines';

/** 20:55. Twenty-four places left, and one old lady who is not on the platform. */
export const stage25: Stage = {
  id: '2-5',
  title: 'ชานชาลาหมายเลขสาม',
  place: 'สถานีโคฮารุ โตเกียว',
  tMinus: 5 * 60,
  localStart: 20 * 3600 + 55 * 60,
  seconds: 180,
  timeStar: 60,

  intro: {
    view: 'platform',
    lines: [
      story('บนฟ้ามีจุดสว่างหลายสิบดวง ลอยห่างกันช้า ๆ ไม่มีใครรู้ว่าแปลว่าอะไร'),
      ...when('2-2:truth', say('mio', 'ไม่มีใครแย่งกันเลยค่ะ เขาถามกันเองว่าใครมีเด็ก ใครขาเจ็บ')),
      ...when('2-2:promise', say('mio', 'น้องคนเดิมถามอีกแล้วค่ะ ขบวนหน้าล่ะ'), haruki('...บอกเขาว่าขบวนนี้แหละครับ', 'worried')),
      ...when('2-3:send', story('ที่รางตรงข้าม คนสี่ร้อยคนจากสถานีก่อนหน้าโบกมือให้จากหน้าต่าง')),
      ...when('2-3:keep', haruki('สองขบวน เกือบพันห้าร้อยคน ครบทุกคนที่มาถึงเรา', 'neutral')),
      ...when('2-4:self', haruki('ห้องคนขับอยู่ติดกับประตูตู้สุดท้ายพอดี เอื้อมถึงทั้งสองอย่าง ...แต่ทีละอย่าง', 'neutral')),
      say('kudo', 'เต็มเกือบหมดแล้ว เหลือที่ยืนตู้สุดท้ายตู้เดียว'),
      haruki('ออกสองทุ่มห้าสิบแปด อุโมงค์อยู่ห่างไปแค่นาทีครึ่ง', 'serious'),
      haruki('...คุณยายฮานะล่ะครับ', 'worried'),
    ],
  },

  task: 'พาคนขึ้นตู้สุดท้ายให้พอดี',
  ready: 'ครบแล้ว ไปที่ประตูตู้สุดท้ายบนชานชาลา',
  goals: [
    { fact: 'room', name: 'ที่ว่างที่เหลือ', icon: 'people' },
    { fact: 'doors', name: 'ประตูปิดได้', icon: 'door' },
    { fact: 'signal', name: 'สัญญาณออกรถ', icon: 'lamp' },
  ],
  notes: [
    { fact: 'room', title: 'ชอล์กที่ผนังตู้สุดท้าย', text: 'เหลือที่ยืน 24 คน', by: 'มิโอะ' },
    { fact: 'ticket', title: 'ตั๋วในซองผ้า', text: 'เที่ยวเดียว 20:58 น. ไม่ได้ใช้', by: 'ลงวันที่เก้าปีก่อน' },
  ],

  views: [
    { id: 'platform', name: 'ชานชาลา 3', picture: 'platform', star: [57, 22], start: 46, clocks: [{ at: [31.9, 20], size: 17.6, off: -60 }], props: [{ art: 'kudo-rail', at: [43, 91], height: 56 }] },
    { id: 'car', name: 'ตู้สุดท้าย', picture: 'car', start: 52, props: [{ art: 'mio-rail', at: [33, 92], height: 60 }] },
    { id: 'platform-end', name: 'ปลายชานชาลา', picture: 'platform-end', star: [25, 15], start: 46, clocks: [{ at: [38.35, 30.7], size: 9.2, off: -60 }] },
  ],

  spots: [
    {
      id: 'last-door', view: 'platform', label: 'ประตูตู้สุดท้าย', at: [82, 56],
      looks: [
        { needs: ['room', 'doors', 'signal'], opens: true, lines: [haruki('ยี่สิบสี่คน ไม่ขาด ไม่เกิน', 'serious')] },
        { needs: ['room'], lines: [haruki('รู้จำนวนแล้ว แต่ยังออกรถไม่ได้', 'neutral')] },
        { lines: [haruki('คนยังทยอยขึ้นอยู่ ต้องรู้ก่อนว่ารับได้อีกกี่คน', 'neutral')] },
      ],
    },
    {
      id: 'kudo', view: 'platform', label: 'หัวหน้าคุโด', at: [43, 49], person: true,
      looks: [
        { needs: ['met-kudo'], lines: [say('kudo', 'ผมขึ้นคนสุดท้าย ไม่ต้องห่วง')] },
        {
          gives: ['met-kudo'],
          lines: [
            say('kudo', 'คุณฮานะกลับบ้านไปเอาของ บอกว่าเดี๋ยวมา'),
            haruki('ตอนนี้เนี่ยนะครับ', 'surprised'),
            ...when('2-4:secret', haruki('หัวหน้า ...ผมรู้เรื่องนาฬิกาแล้วนะครับ', 'neutral'), say('kudo', 'นาฬิกาอะไร ผมแก่แล้ว จำไม่ได้หรอก')),
            ...unless('2-4:secret', say('kudo', 'คนที่วิ่งมาทุกคน คิดว่าตัวเองยังทันทั้งนั้นแหละ')),
          ],
        },
      ],
    },
    {
      id: 'cushion', view: 'platform', label: 'เบาะถักบนม้านั่ง', at: [19.5, 73], hidden: true,
      looks: [
        { needs: ['cushion'], lines: [haruki('คืนนี้เย็นแล้ว ไม่มีใครนั่งมานานพอสมควร', 'worried')] },
        { gives: ['cushion'], lines: [haruki('เบาะของคุณยาย ข้างใต้เย็บเป็นซองไว้', 'neutral')] },
      ],
    },
    {
      id: 'ticket', view: 'platform', label: 'ซองผ้าใต้เบาะ', at: [11, 88], hidden: true, when: { needs: ['cushion'] },
      looks: [
        { needs: ['ticket'], lines: [haruki('ผมใส่คืนไว้ที่เดิมแล้ว', 'neutral')] },
        { gives: ['ticket'], lines: [note('เที่ยวเดียว 20:58 น. ไม่ได้ใช้'), haruki('ตั๋วใบนั้น ...เก็บไว้เก้าปี', 'worried')] },
      ],
    },

    {
      id: 'mio', view: 'car', label: 'มิโอะ', at: [33, 48], person: true,
      looks: [
        { needs: ['room'], lines: [say('mio', 'ยี่สิบสี่ค่ะ หนูเขียนไว้ข้างฝาแล้วด้วย')] },
        {
          gives: ['room'],
          lines: [
            say('mio', 'ตู้นี้ยืนได้อีกยี่สิบสี่คนค่ะ หนูลองยืนเบียดกับเพื่อนใหม่ดูแล้ว'),
            haruki('เพื่อนใหม่เหรอครับ', 'smile'),
            say('mio', 'เพิ่งรู้จักเมื่อสิบนาทีที่แล้วค่ะ สนิทกันมาก'),
          ],
        },
      ],
    },
    {
      id: 'bag', view: 'car', label: 'ผ้าห่มคาร่องประตู', at: [76, 80],
      looks: [
        { needs: ['doors'], lines: [haruki('ร่องประตูโล่งแล้ว', 'neutral')] },
        { gives: ['doors'], lines: [haruki('ชายผ้าห่มหนีบอยู่ในร่องประตู ถ้าปิดจะเด้งเปิดกลับทันที', 'neutral'), story('ฮารุกิดึงออกแล้วพับให้เรียบร้อย วางไว้บนตักเจ้าของที่หลับอยู่')] },
      ],
    },
    { id: 'window', view: 'car', label: 'หน้าต่าง', at: [56, 40], looks: [{ lines: [haruki('ทุกคนเอาหน้าแนบกระจก ไม่ได้มองฟ้า มองบันไดทางลง', 'worried')] }] },

    {
      id: 'lamp', view: 'platform-end', label: 'ไฟสัญญาณ', at: [60, 58],
      looks: [
        { needs: ['signal'], lines: [haruki('ไฟแดงที่เหลือเป็นของรางข้าง ๆ รางเราว่างแล้ว', 'neutral')] },
        {
          gives: ['signal'],
          lines: [
            ...when('2-4:ton', say('ton', 'ผมอยู่ที่คันเดินแล้วครับพี่! รอสัญญาณอยู่')),
            ...when('2-4:self', haruki('ที่นั่งคนขับรออยู่ ก่อนอื่นต้องเปิดทาง', 'serious')),
            story('ฮารุกิหมุนสวิตช์ที่โคนเสา ไฟแดงของรางเราดับลงหนึ่งดวง'),
          ],
        },
      ],
    },
    { id: 'bigclock', view: 'platform-end', label: 'นาฬิกาปลายชานชาลา', at: [38.35, 30.7], looks: [{ lines: [haruki('เดินช้ากว่าใครเพื่อน ...แต่ไม่เคยมีใครตกรถเพราะมัน', 'smile')] }] },
    { id: 'tunnel', view: 'platform-end', label: 'ทางเข้าอุโมงค์', at: [45.5, 70], looks: [{ lines: [haruki('อุโมงค์มิซากิ ลึกใต้ภูเขาสองร้อยเมตร นาทีครึ่งก็ถึง', 'neutral')] }] },
    { id: 'star', view: 'platform-end', label: 'ดาวดวงนั้น', at: [25, 15], looks: [{ lines: [haruki('แตกเป็นสิบ ๆ ดวง แต่ยังลอยอยู่ที่เดิม', 'worried')] }] },
  ],

  hints: [
    { not: ['room'], text: 'ถามมิโอะในตู้สุดท้าย ว่ารับได้อีกกี่คน' },
    { not: ['doors'], text: 'มีอะไรบางอย่างคาอยู่ในร่องประตูของตู้สุดท้าย' },
    { not: ['signal'], text: 'สัญญาณที่ปลายชานชาลายังปิดทางอยู่' },
    { text: 'ครบแล้ว ไปที่ประตูตู้สุดท้ายบนชานชาลา' },
  ],
  puzzle: {
    id: 'count',
    task: 'ปิดประตูเมื่อครบ 24 คน',
    note: 'มีทั้งคนขึ้นและคนลง',
    how: 'นับคนที่เดินเข้า ลบคนที่เดินออก แล้วปิดประตูตอนครบ 24 พอดี',
    slip: 'ประตูเด้งเปิด',
    clean: 'นับครบพอดีในครั้งเดียว',
    slips: 'ประตูเด้งเปิด {n} ครั้ง',
  },

  secret: {
    needs: ['cushion', 'ticket'],
    name: 'ตั๋วที่ไม่เคยใช้',
    lines: [haruki('คุณยายไม่ได้มานั่งรอรถ', 'worried'), haruki('ท่านมาดูให้แน่ใจ ว่าคืนนี้ไม่มีใครต้องวิ่งตามรถไฟแบบท่านอีก', 'worried')],
  },

  question: {
    view: 'platform', side: 'left',
    lines: [
      say('kudo', 'ยี่สิบนาฬิกาห้าสิบแปดนาที'),
      story('ทั้งขบวนเงียบ ทุกคนมองฮารุกิ'),
      say('mio', 'บันได! ได้ยินเสียงคนวิ่งอยู่บนบันไดค่ะ!'),
      haruki('ไกลแค่ไหน', 'surprised'),
      say('mio', '...ไกลค่ะ'),
    ],
    ask: 'สองทุ่มห้าสิบแปด',
  },

  options: [
    {
      id: 'leave', title: 'ออกตรงเวลา', detail: 'ทั้งขบวนจะถึงอุโมงค์ก่อนสามทุ่มแน่นอน',
      act: 'ปิดประตู', art: 'haruki-serious', ambience: 'ride', picture: 'cg-leave', focus: 12,
      lines: [
        haruki('...ประตูกำลังจะปิด โปรดระวังครับ', 'serious'),
        story('รถออกตรงเวลา ชานชาลาค่อย ๆ เลื่อนถอยไป'),
        story('บนที่นั่งริมหน้าต่างมีห่อผ้าสีขาวกับกระถางมะลิวางอยู่ มีคนเอาขึ้นมาฝากไว้ก่อนประตูปิด แล้วเดินลงไปเอง'),
        say('hana', 'ไปเถอะจ้ะ! ฝากตาแก่ของฉันด้วย คราวนี้ฉันมาส่ง!'),
        ...when('ticket', story('ในห่อผ้ามีรูปถ่ายหนึ่งใบ กับตั๋วใบเก่าที่ไม่เคยใช้')),
      ],
      ripples: [{ to: '6-2', when: 'สิบปีจากนี้', text: 'ที่ชานชาลาสามยังมีม้านั่งตัวหนึ่ง ที่ไม่มีใครยอมให้ย้าย' }],
    },
    {
      id: 'wait', title: 'รออีกหนึ่งนาที', detail: 'อาจมีใครมาทัน หรืออาจเข้าอุโมงค์ไม่ทันกันทั้งขบวน', known: 'หนึ่งนาทีที่คนอื่นให้มาตลอดเก้าปี',
      act: 'เปิดประตูรอไว้', art: 'hana', ambience: 'platform', picture: 'cg-minute', focus: 36, star: [12, 16],
      lines: [
        haruki('ขบวนนี้ออกช้าหนึ่งนาทีครับ', 'serious'),
        story('ห้าสิบสองวินาทีต่อมา คุณยายฮานะโผล่พ้นบันไดขั้นสุดท้าย ข้างหลังมีคนตามมาอีกสิบเอ็ดคน'),
        say('hana', 'รอด้วยจ้ะ!'),
        haruki('รออยู่ครับ', 'smile'),
        ...when('ticket', say('hana', '...ตั๋วใบนี้ยังใช้ได้ไหม'), haruki('ใช้ได้ครับ ไม่มีวันหมดอายุ', 'smile')),
        ...unless('ticket', say('hana', 'รูปตาแก่ที่บ้านน่ะ ลืมไว้ไม่ได้หรอก')),
      ],
      ripples: [{ to: '6-2', when: 'สิบปีจากนี้', text: 'รถไฟสายหนึ่งยังออกช้าหนึ่งนาทีทุกคืน และไม่มีใครเคยบ่น' }],
    },
  ],
  summary: { title: '21:00 น.', lead: 'ขบวนสุดท้าย' },

  epilogue: ['21:00 น.', 'ในอุโมงค์มืดสนิท มีเสียงทรัมเป็ตเบา ๆ', 'ฮารุกิเก็บนาฬิกาใส่กระเป๋าเสื้อ โดยไม่ได้ดูเวลา', 'เป็นครั้งแรกในเก้าปี'],

  fail: [
    say('mio', 'คุณนายสถานี! แรงดันประตูหมดแล้ว มันปิดเองค่ะ!'),
    haruki('ยังมีคนอยู่ข้างนอก!', 'worried'),
    say('kudo', 'เปิดใหม่ ฮารุกิ ยังมีเวลา'),
  ],
};
