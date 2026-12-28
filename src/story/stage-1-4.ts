import type { Line, Stage } from '../engine/types';
import { khim, note, say, story, when } from './lines';

/** 18:48:00, in every chapter: the last interceptor arrives, and nobody on the ground knows what it did. */
const white = (text: string): Line => ({ ...story(text), flash: true });

/** 18:39. An old lock, a boat full of novices, and a gate that somebody once had to shut. */
export const stage14: Stage = {
  id: '1-4',
  title: 'ประตูน้ำ',
  place: 'ท่าดาว กรุงเทพฯ',
  tMinus: 21 * 60,
  localStart: 18 * 3600 + 39 * 60,
  seconds: 180,
  timeStar: 60,
  extra: [{ needs: ['1-2:go'], seconds: 30, why: 'ขิมไม่ได้แวะที่ซอยโรงน้ำแข็ง จึงมาถึงเร็วขึ้นสามสิบวินาที' }],

  intro: {
    view: 'lock',
    lines: [
      say('radio', 'ขิม ถ้ามีชิ้นไหนตกลงทะเล น้ำจะย้อนขึ้นมาตามแม่น้ำ'),
      say('radio', 'ต้องปิดประตูน้ำท่าดาวให้ได้ก่อนหนึ่งทุ่ม คนเฝ้าไม่อยู่แล้ว'),
      khim('ที่นี่ ...หนูไม่ได้มาตั้งแต่เด็กเลย', 'worried'),
      say('monk', 'โยม! เรืออาตมาติดอยู่ในแม่น้ำ มีเณรมาด้วยสามรูป'),
      khim('หลวงพ่อ! เดี๋ยวหนูเปิดให้เข้ามาก่อนค่ะ', 'surprised'),
      say('radio', 'รับเข้ามาลำเดียวนะ แล้วรีบปิด'),
    ],
  },

  task: 'พาเรือหลวงพ่อเข้าคลอง',
  ready: 'ครบแล้ว กลับไปที่ประตูน้ำ',
  goals: [
    { fact: 'crank', name: 'มือหมุน', icon: 'crank' },
    { fact: 'rule', name: 'วิธีเปิดบาน', icon: 'plate' },
    { fact: 'level', name: 'ระดับน้ำ', icon: 'gauge' },
  ],
  notes: [
    { fact: 'rule', title: 'แผ่นป้ายในห้องควบคุม', text: 'น้ำสองข้างเท่ากัน บานถึงจะขยับ', by: 'ป้ายเตือนคนเฝ้าประตูน้ำ' },
    { fact: 'level', title: 'ไม้วัดน้ำริมตลิ่ง', text: 'ตอนนี้แม่น้ำสูงกว่าคลองเมตรครึ่ง', by: 'ขิมอ่านเอง' },
    { fact: 'log', title: 'สมุดเวร คืนน้ำท่วมใหญ่', text: '02:40 น. ปิดประตูน้ำ ผู้ปิด: ชาติ', by: 'สิบสี่ปีก่อน' },
  ],

  views: [
    { id: 'lock', name: 'ประตูน้ำ', picture: 'lock', star: [72.5, 17], start: 50 },
    { id: 'control', name: 'ห้องควบคุม', picture: 'control', start: 56 },
    { id: 'bank', name: 'ริมตลิ่ง', picture: 'bank', star: [72, 17], start: 32, props: [{ art: 'monk-blue', at: [44, 90], height: 41 }] },
  ],

  spots: [
    {
      id: 'gate', view: 'lock', label: 'บานประตูน้ำ', at: [51.5, 48],
      looks: [
        { needs: ['crank', 'rule', 'level'], opens: true, lines: [khim('ทีละบาน ไม่ต้องรีบ ...น้ำไม่ชอบคนรีบ', 'serious')] },
        { needs: ['crank', 'rule'], lines: [khim('แล้วน้ำฝั่งไหนสูงกว่ากันล่ะ ริมตลิ่งน่าจะมีไม้วัด', 'neutral')] },
        { needs: ['crank'], lines: [khim('ฝืนหมุนตอนนี้น้ำคงดันสวน ต้องมีวิธีของมันสิ', 'worried')] },
        { lines: [khim('ล้อหมุนไม่มีมือจับ คงเก็บไว้ในห้องควบคุม', 'neutral')] },
      ],
    },
    { id: 'boat', view: 'lock', label: 'เรือหลวงพ่อ', at: [15.5, 63], looks: [{ lines: [khim('ไฟดวงเล็ก ๆ นั่นเรือหลวงพ่อ ลอยวนอยู่หน้าประตูน้ำ', 'neutral')] }] },
    { id: 'hut', view: 'lock', label: 'ห้องคนเฝ้า', at: [92, 46], looks: [{ lines: [khim('ไฟยังเปิดทิ้งไว้ คนเฝ้าคงเพิ่งไปเมื่อกี้นี้เอง', 'neutral')] }] },
    { id: 'star', view: 'lock', label: 'ดาวดวงนั้น', at: [72.5, 17], looks: [{ lines: [khim('สว่างจนน้ำในคลองมีเงาแล้ว', 'worried')] }] },

    {
      id: 'handle', view: 'control', label: 'มือหมุนเหล็ก', at: [44.7, 56],
      looks: [
        { needs: ['crank'], lines: [khim('ที่เหลือเป็นคันโยกติดผนัง ถอดไม่ได้', 'neutral')] },
        { gives: ['crank'], lines: [khim('มือหมุนเหล็ก แขวนรวมอยู่กับคันโยก', 'smile'), khim('หนักเท่าหมวกกันน็อกสามใบเลย', 'neutral')] },
      ],
    },
    {
      id: 'plate', view: 'control', label: 'แผ่นป้าย', at: [53.2, 37.5],
      looks: [
        { needs: ['rule'], lines: [khim('น้ำสองข้างเท่ากัน บานถึงจะขยับ', 'neutral')] },
        { gives: ['rule'], lines: [note('น้ำสองข้างเท่ากัน บานถึงจะขยับ'), khim('แปลว่าต้องเปิดวาล์วให้น้ำเท่ากันก่อน แล้วค่อยเปิดบาน', 'neutral')] },
      ],
    },
    { id: 'cabinet', view: 'control', label: 'ตู้เครื่องมือ', at: [31, 45], looks: [{ lines: [khim('ตู้ว่างเปล่า คนเฝ้าเอาเสื้อชูชีพไปหมดแล้ว', 'worried')] }] },
    { id: 'window', view: 'control', label: 'หน้าต่าง', at: [92, 33], looks: [{ lines: [khim('ไฟฝั่งโน้นเหลืออยู่ไม่กี่ดวง', 'worried')] }] },
    {
      id: 'log', view: 'control', label: 'สมุดเวร', at: [77, 80], hidden: true,
      looks: [
        { needs: ['log'], lines: [khim('หลังจากบรรทัดนั้น ไม่มีใครเขียนอะไรอีกเลยทั้งคืน', 'worried')] },
        { gives: ['log'], lines: [khim('สมุดเวรเปิดค้างไว้ที่คืนน้ำท่วมใหญ่ มีคนมาเปิดดูบ่อยจนสันแตก', 'neutral'), note('02:40 น. ปิดประตูน้ำ ผู้ปิด: ชาติ'), khim('...ลายมือลุงชาติ', 'surprised')] },
      ],
    },

    {
      id: 'gauge', view: 'bank', label: 'ไม้วัดน้ำ', at: [20.5, 38],
      looks: [
        { needs: ['level'], lines: [khim('แม่น้ำสูงกว่าคลองเมตรครึ่ง', 'neutral')] },
        { gives: ['level'], lines: [khim('แม่น้ำสูงกว่าคลองตั้งเมตรครึ่ง', 'surprised'), khim('เปิดบานทีเดียวไม่ได้แน่ ต้องให้น้ำค่อย ๆ เท่ากันก่อน', 'neutral')] },
      ],
    },
    {
      id: 'monk', view: 'bank', label: 'หลวงพ่อ', at: [44, 64], person: true,
      looks: [
        { needs: ['met-monk'], lines: [say('monk', 'เณรนั่งนับไฟฝั่งโน้นกันอยู่ นับไปก็หายไปทีละดวง')] },
        { gives: ['met-monk'], lines: [say('monk', 'อาตมาขึ้นมาดูทางให้เณร เดี๋ยวก็กลับลงเรือแล้ว'), khim('หลวงพ่อไม่รีบเหรอคะ', 'neutral'), say('monk', 'น้ำไม่เคยรีบ แต่ก็ถึงทุกที')] },
      ],
    },
    { id: 'garland', view: 'bank', label: 'พวงมาลัย', at: [23, 82], looks: [{ lines: [khim('มีคนเอาพวงมาลัยมาวางทุกปี วันเดียวกับคืนน้ำท่วม', 'neutral')] }] },
    { id: 'across', view: 'bank', label: 'ฝั่งโน้น', at: [84, 53], looks: [{ lines: [khim('บ้านเก่าของหนูอยู่ตรงนั้น ...เคยอยู่', 'worried')] }] },
    {
      id: 'mark', view: 'bank', label: 'เส้นบนกำแพง', at: [35, 46], hidden: true,
      looks: [
        { needs: ['mark'], lines: [khim('ฝั่งนี้แห้งทั้งซอย เพราะมีคนปิดประตูน้ำทัน', 'worried')] },
        { gives: ['mark'], lines: [khim('เส้นระดับน้ำคืนนั้น สูงกว่าหัวหนูอีก', 'surprised'), khim('ฝั่งนี้แห้งทั้งซอย เพราะมีคนปิดประตูน้ำทัน', 'worried')] },
      ],
    },
  ],

  hints: [
    { not: ['crank'], text: 'มือหมุนบานน้ำแขวนอยู่กับคันโยกในห้องควบคุม' },
    { not: ['rule'], text: 'อ่านแผ่นป้ายกลม ๆ บนผนังห้องควบคุม' },
    { not: ['level'], text: 'ที่ริมตลิ่งมีไม้วัดน้ำ ดูว่าฝั่งไหนสูงกว่า' },
    { text: 'ครบแล้ว ไปที่ประตูน้ำ' },
  ],
  puzzle: {
    id: 'lock',
    task: 'พาเรือผ่านสองบาน',
    note: 'น้ำสองข้างเท่ากัน บานถึงจะขยับ',
    how: 'กดเปิดหรือปิดทีละอัน และอย่าเปิดสองฝั่งพร้อมกัน',
    slip: 'เปิดผิดจังหวะ',
    clean: 'เปิดปิดถูกจังหวะทุกครั้ง',
    slips: 'เปิดผิดจังหวะ {n} ครั้ง',
  },

  secret: {
    needs: ['log', 'mark'],
    name: 'คนที่ปิดประตูน้ำคืนนั้น',
    lines: [
      khim('คนที่ปิดประตูน้ำคืนนั้นคือ ...ลุงชาติ', 'surprised'),
      khim('แล้วบ้านหนูอยู่ฝั่งโน้น', 'worried'),
      ...when('1-2:secret', khim('ปิดเสร็จ ลุงก็พายเรือออกไปหาคนฝั่งโน้นทั้งคืน ...เจอหนูคนเดียว', 'worried')),
    ],
  },

  question: {
    view: 'lock', side: 'left',
    lines: [
      story('เรือหลวงพ่อพ้นบานเข้ามาในคลอง เณรองค์เล็กสุดหลับไปแล้ว'),
      say('radio', 'ขิม ...มีอีกลำ อยู่กลางแม่น้ำ'),
      say('boat', 'ท่าดาว! ลูกผมอยู่บนตึก! สามคน อยู่กับครูน้ำ!'),
      khim('พ่อแม่ของเด็ก ๆ', 'surprised'),
      say('radio', 'อีกหกนาทีกว่าจะถึง ถ้ารอ บานจะปิดไม่สนิทก่อนหนึ่งทุ่ม'),
    ],
    ask: 'จะรอเรือลำนั้นไหม',
  },

  options: [
    {
      id: 'wait', title: 'เปิดประตูน้ำรอ', detail: 'พ่อแม่ของเด็กสามคนอยู่บนเรือลำนั้น แต่ถ้าน้ำมา มันจะเข้าคลองก่อนบานปิดสนิท',
      act: 'เปิดรอ', art: 'nam', ambience: 'pier', picture: 'cg-wait', focus: 24, star: [40, 12],
      lines: [
        story('เรือแล่นเข้ามาตอน 18:46 น. ไฟหน้าดับไปข้างหนึ่ง'),
        say('pao', 'แม่!'),
        story('เปาวิ่งจนรองเท้าหลุดข้างหนึ่ง ไม่หันกลับไปเก็บ'),
        khim('บานปิดได้แค่ครึ่ง ...ครึ่งก็ครึ่ง', 'worried'),
        white('18:48 น. ฟ้าขาววาบไปทั้งฟ้า โดยไม่มีเสียงอะไรเลย'),
      ],
      ripples: [
        { to: '1-5', when: '18:54 น. บนดาดฟ้า', text: 'เด็กคนหนึ่งจูงแม่ไปแนะนำให้ทุกคนรู้จัก' },
        { to: '6-1', when: 'สิบปีจากนี้', text: 'ชั้นล่างของตึกยังมีรอยน้ำ แต่ไม่มีใครขาดไปจากโต๊ะกินข้าว' },
      ],
    },
    {
      id: 'shut', title: 'ปิดประตูน้ำตอนนี้', detail: 'คนห้าร้อยคนในตึกอยู่หลังบานนี้ ส่วนเรือลำนั้นยังหันกลับไปหาที่สูงได้', known: 'คืนนั้น ลุงชาติเลือกทางนี้',
      act: 'ปิดประตูน้ำ', art: 'soi', ambience: 'lock', picture: 'cg-shut', focus: 24, star: [44, 12],
      lines: [
        khim('ขอโทษค่ะ ...หันเรือกลับไปหาที่สูงนะคะ', 'worried'),
        say('boat', '...บอกลูกผมด้วยว่า พ่อมาแล้ว'),
        story('บานเหล็กกระทบกันดังสนั่น แล้วคลองก็นิ่งสนิท'),
        ...when('log+mark', khim('ลุงชาติ ...หนูเข้าใจแล้วว่าทำไมลุงไม่เคยเล่า', 'worried')),
        white('18:48 น. ฟ้าขาววาบไปทั้งฟ้า โดยไม่มีเสียงอะไรเลย'),
      ],
      ripples: [
        { to: '1-5', when: '18:54 น. บนดาดฟ้า', text: 'เด็กคนหนึ่งไม่ยอมละสายตาจากฝั่งโน้น' },
        { to: '6-1', when: 'สิบปีจากนี้', text: 'ตึกไม่เคยโดนน้ำ และทุกปีมีคนไปจุดไฟที่ท่าน้ำ ให้ฝั่งโน้นมองเห็น' },
      ],
    },
  ],
  summary: { title: 'หลังแสงวาบ', lead: 'ขิมเลือก' },

  fail: [
    say('radio', 'ขิม ถอยออกมา น้ำขึ้นถึงขอบแล้ว'),
    khim('แต่เรือยังอยู่ข้างนอกนะคะ!', 'worried'),
    story('มือหมุนลื่นหลุดจากมือ ไม่มีแรงเหลือจะหมุนมันกลับ'),
  ],
};
