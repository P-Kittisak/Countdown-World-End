import type { Stage } from '../engine/types';
import { elias, note, say, story } from './lines';

/** 12:03 in the Alps. A door nobody ever hoped to need, and three empty axles. */
export const stage41: Stage = {
  id: '4-1',
  title: 'ประตูสิบสองตัน',
  place: 'หลุมหลบภัยไอเซนทาล เทือกเขาแอลป์',
  tMinus: 57 * 60,
  localStart: 12 * 3600 + 3 * 60,
  seconds: 180,
  timeStar: 60,

  prologue: [
    'เทือกเขาแอลป์ เที่ยงวัน ในชั่วโมงเดียวกัน',
    'เอเลียสเฝ้าประตูบานหนึ่งมายี่สิบปี',
    'และหวังมาตลอดว่า จะไม่มีใครต้องใช้มัน',
  ],

  intro: {
    view: 'great-door',
    lines: [
      elias('หิมะตกตั้งแต่เช้า ดูไม่ออกเลยว่าวันนี้ต่างจากเมื่อวานยังไง', 'neutral'),
      say('jonas', 'คุณเอเลียส! รถขึ้นมาอีกแล้วครับ นับไม่ถ้วนเลย'),
      elias('ทะเบียนมีสามร้อยชื่อ เตียงก็สามร้อยเตียง', 'neutral'),
      say('jonas', 'ที่เดินขึ้นมามันเกินแล้วครับ'),
      elias('ก่อนคิดเรื่องคน ต้องคิดเรื่องประตูก่อน', 'serious'),
      elias('ชุดเฟืองถอดไปล้างตั้งแต่ฤดูใบไม้ร่วง ถ้าไม่ใส่กลับ มันจะปิดไม่ได้เลย', 'worried'),
      say('jonas', 'ใส่ยากไหมครับ'),
      elias('สามนาที ถ้าใส่ถูก', 'serious'),
    ],
  },

  task: 'ใส่เฟืองให้ประตูปิดได้',
  ready: 'ครบแล้ว ไปที่ชุดเฟืองในห้องกลไก',
  goals: [
    { fact: 'chart', name: 'ผังเฟือง', icon: 'note' },
    { fact: 'grease', name: 'จาระบี', icon: 'drop' },
    { fact: 'crank', name: 'มือหมุน', icon: 'crank' },
  ],
  notes: [
    { fact: 'chart', title: 'รอยสลักบนโครงเหล็ก', text: 'แกน 1 สิบฟัน แกน 3 สิบสองฟัน ตัวกลางลองเอง', by: 'คนเฝ้าคนก่อน' },
    { fact: 'registry', title: 'สมุดทะเบียน หน้าสุดท้าย', text: 'เตียง 300: จองไว้ ยังไม่ระบุชื่อ', by: 'เอเลียส ทุกปี' },
    { fact: 'tag', title: 'ป้ายไม้ในกล่องเครื่องมือ', text: 'อันนา', by: 'แกะด้วยมีดพก' },
  ],

  views: [
    { id: 'great-door', name: 'หน้าประตู', picture: 'great-door', star: [69, 17], start: 44, props: [{ art: 'jonas-snow', at: [46, 94], height: 54 }, { art: 'lina-snow', at: [64, 94], height: 37 }] },
    { id: 'mechanism', name: 'ห้องกลไก', picture: 'mechanism', start: 52 },
    { id: 'tunnel', name: 'อุโมงค์', picture: 'tunnel', start: 54, props: [{ art: 'urs-rock', at: [36, 94], height: 56 }] },
  ],

  spots: [
    {
      id: 'jonas', view: 'great-door', label: 'โยนาส', at: [46, 54], person: true,
      looks: [
        { needs: ['crank'], lines: [say('jonas', 'ผมเรียนปรัชญามาครับ งานนี้ตรงสายมาก')] },
        {
          gives: ['crank'],
          lines: [
            say('jonas', 'อ้อ นี่ครับ มือหมุน ผมเอามาตอกหมุดเต็นท์ เอ่อ ...ขอโทษครับ'),
            elias('อายุห้าสิบปีแล้ว ทนกว่าผมอีก', 'smile'),
            say('jonas', 'มือหมุนเหรอครับ'),
            elias('ก็ใช่สิ', 'neutral'),
          ],
        },
      ],
    },
    {
      id: 'lina', view: 'great-door', label: 'ลีนา', at: [64, 66], person: true,
      looks: [
        { needs: ['met-lina'], lines: [say('lina', 'กระต่ายหนูชื่อฮันส์ เขาไม่กลัวอะไรเลย')] },
        { gives: ['met-lina'], lines: [say('lina', 'คุณลุงเป็นคนเฝ้าภูเขาเหรอคะ'), elias('เฝ้าแค่ประตูน่ะ ภูเขามันเฝ้าตัวเอง', 'smile'), say('lina', 'แล้วใครเฝ้าคุณลุงล่ะ')] },
      ],
    },
    { id: 'road', view: 'great-door', label: 'ถนนขึ้นเขา', at: [73, 74], looks: [{ lines: [elias('รถจอดทิ้งไว้ตลอดทาง รอยเท้ายังใหม่อยู่ทุกรอย', 'worried')] }] },
    { id: 'star', view: 'great-door', label: 'ดาวดวงนั้น', at: [69, 17], looks: [{ lines: [elias('เที่ยงวันแท้ ๆ ยังเห็นมันทะลุเมฆออกมา', 'worried')] }] },

    {
      id: 'gears', view: 'mechanism', label: 'ชุดเฟือง', at: [50, 44],
      looks: [
        { needs: ['chart', 'grease', 'crank'], opens: true, lines: [elias('ฟันต้องสบกันพอดี ไม่ชิดไป ไม่ห่างไป', 'serious')] },
        { needs: ['chart'], lines: [elias('รู้ขนาดแล้ว ยังขาดของอีก', 'neutral')] },
        { lines: [elias('แกนว่างสามแกน เฟืองวางรออยู่บนโต๊ะ', 'neutral')] },
      ],
    },
    {
      id: 'chart', view: 'mechanism', label: 'รอยสลักบนโครง', at: [68, 30],
      looks: [
        { needs: ['chart'], lines: [elias('แกนหนึ่งสิบฟัน แกนสามสิบสองฟัน', 'neutral')] },
        { gives: ['chart'], lines: [note('แกน 1 สิบฟัน แกน 3 สิบสองฟัน ตัวกลางลองเอง'), elias('คนเฝ้าคนก่อนสลักไว้ เขาเชื่อว่าคนเราต้องได้ลองเองบ้าง', 'smile')] },
      ],
    },
    {
      id: 'can', view: 'mechanism', label: 'กระป๋องจาระบี', at: [13, 57],
      looks: [
        { needs: ['grease'], lines: [elias('ทาแล้ว ลื่นดี', 'neutral')] },
        { gives: ['grease'], lines: [elias('จาระบียังไม่แข็ง ดีจริง', 'neutral')] },
      ],
    },
    {
      id: 'toolbox', view: 'mechanism', label: 'ก้นกล่องเครื่องมือ', at: [18, 85], hidden: true,
      looks: [
        { needs: ['tag'], lines: [elias('ยังไม่เคยเอาไปแขวนเลย', 'worried')] },
        { gives: ['tag'], lines: [story('ใต้ประแจมีป้ายไม้ชิ้นเล็ก แกะชื่อไว้เรียบร้อย'), note('อันนา'), elias('...แกะไว้ตั้งแต่ปีแรก', 'worried')] },
      ],
    },

    {
      id: 'urs', view: 'tunnel', label: 'ลุงอูร์ส', at: [36, 50], person: true,
      looks: [
        { needs: ['met-urs'], lines: [say('urs', 'ชื่อบาร์บารา แพะน่ะ ไม่ใช่ฉัน')] },
        { gives: ['met-urs'], lines: [say('urs', 'แพะเข้าได้ไหม'), elias('ในกติกาไม่ได้เขียนไว้', 'neutral'), say('urs', 'แปลว่าเข้าได้'), elias('...แปลว่าเข้าได้', 'smile')] },
      ],
    },
    { id: 'desk', view: 'tunnel', label: 'โต๊ะลงทะเบียน', at: [77, 84], looks: [{ lines: [elias('สามร้อยชื่อ ลงไว้ครบตั้งแต่สิบปีก่อน ครึ่งหนึ่งในนี้ผมไม่เคยเจอหน้า', 'neutral')] }] },
    {
      id: 'registry', view: 'tunnel', label: 'หน้าสุดท้ายของทะเบียน', at: [79, 60], hidden: true,
      looks: [
        { needs: ['registry'], lines: [elias('ต่ออายุทุกปี ไม่เคยลืม', 'neutral')] },
        { gives: ['registry'], lines: [note('เตียง 300: จองไว้ ยังไม่ระบุชื่อ'), elias('ลายมือผมเอง ยี่สิบบรรทัด ปีละบรรทัด', 'worried')] },
      ],
    },
    { id: 'sledge', view: 'tunnel', label: 'กองสัมภาระ', at: [12, 74], looks: [{ lines: [elias('กรอบรูป ไวโอลิน นาฬิกาแขวน ไม่มีใครเอาเสบียงมาสักคน', 'worried')] }] },
  ],

  hints: [
    { not: ['crank'], text: 'มือหมุนหายไปจากที่ ลองถามโยนาสหน้าประตู' },
    { not: ['chart'], text: 'ในห้องกลไก บนโครงเหล็กมีรอยสลักบอกขนาดเฟือง' },
    { not: ['grease'], text: 'จาระบีอยู่บนโต๊ะช่างในห้องกลไก' },
    { text: 'ครบแล้ว ไปที่ชุดเฟืองในห้องกลไก' },
  ],
  puzzle: {
    id: 'gears',
    task: 'ต่อเฟืองจากมือหมุนไปถึงล้อสลัก',
    note: 'แกน 1 สิบฟัน แกน 3 สิบสองฟัน ตัวกลางลองเอง',
    how: 'แตะเฟืองบนโต๊ะ แล้วแตะแกนที่จะใส่ ครบแล้วหมุนมือหมุน',
    slip: 'เฟืองหมุนฟรี',
    clean: 'เฟืองสบกันตั้งแต่ครั้งแรก',
    slips: 'เฟืองหมุนฟรี {n} ครั้ง',
  },

  secret: {
    needs: ['registry', 'tag'],
    name: 'เตียงหมายเลข 300',
    lines: [elias('จองไว้ให้ลูกสาว ยี่สิบปีแล้ว', 'worried'), elias('เธอบอกว่าพ่อรักประตูมากกว่าคน ...แล้วก็เดินลงเขาไป', 'worried')],
  },

  question: {
    view: 'tunnel', side: 'left',
    lines: [
      say('jonas', 'ประตูขยับได้แล้วครับ! แต่คนข้างนอก ...'),
      say('jonas', 'มีชื่อในทะเบียนสักหนึ่งในสาม ที่เหลือแค่เห็นไฟแล้วเดินตามมา'),
      elias('อากาศ น้ำ เตียง คิดไว้สำหรับสามร้อยคน', 'worried'),
      say('jonas', 'แล้วเราจะเอายังไงกับคนที่สามร้อยเอ็ดครับ'),
    ],
    ask: 'จะให้ใครเข้ามา',
  },

  options: [
    {
      id: 'everyone', title: 'เปิดให้ทุกคน', detail: 'อากาศกับเตียงจะไม่พอแน่ ๆ แต่จะไม่มีใครต้องยืนอยู่ในหิมะ',
      act: 'ปิดสมุดทะเบียน', art: 'lina', ambience: 'tunnel', picture: 'cg-everyone', focus: 48,
      lines: [
        story('เอเลียสปิดสมุดทะเบียน แล้วเอาไปหนุนขาโต๊ะที่โยกอยู่'),
        elias('เข้ามาเถอะ ระวังพื้นลื่น', 'smile'),
        say('urs', 'เห็นไหมบาร์บารา บอกแล้วว่าเข้าได้'),
        say('jonas', 'สามร้อยเก้าสิบหกคนครับ ...กับแพะหนึ่งตัว'),
      ],
      ripples: [{ to: '4-2', when: '12:16 น. ห้องอากาศ', text: 'พัดลมตัวเดิมต้องหายใจแทนคนเพิ่มอีกเก้าสิบหกคน' }],
    },
    {
      id: 'listed', title: 'เฉพาะคนในทะเบียน', detail: 'ทุกคนที่เข้ามาจะมีอากาศ มีเตียง และมีอาหารพอ',
      act: 'อ่านรายชื่อ', art: 'jonas', ambience: 'great-door', picture: 'cg-listed', focus: 72,
      lines: [
        story('เอเลียสอ่านชื่อทีละชื่อ เสียงเขาไม่สั่นเลย จนถึงชื่อที่ไม่มีใครขาน'),
        elias('ขึ้นไปอีกสองกิโลเมตรมีอุโมงค์รถไฟเก่า ลึกพอ ...โยนาสจะพาไป', 'worried'),
        say('jonas', 'ผมเหรอครับ'),
        elias('แล้วกลับมาก่อนสิบสองโมงครึ่งนะ', 'serious'),
      ],
      ripples: [{ to: '4-2', when: '12:16 น. ห้องอากาศ', text: 'ในหลุมเงียบกว่าที่คิด พัดลมหมุนสบาย แต่ไม่มีใครคุยกัน' }],
    },
  ],
  summary: { title: '12:06 น.', lead: 'เอเลียสเลือก' },

  fail: [
    say('jonas', 'คุณเอเลียส คนเข้ามาเองแล้วครับ ประตูยังปิดไม่ได้เลย'),
    elias('ใจเย็น ถอดออกมาใหม่ทั้งชุด', 'serious'),
  ],
};
