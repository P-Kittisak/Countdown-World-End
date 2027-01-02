import type { Stage } from '../engine/types';
import { elias, note, say, story, unless, when } from './lines';

/** 12:56. The last bolt can only be set from one side. */
export const stage45: Stage = {
  id: '4-5',
  title: 'ปิดประตู',
  place: 'หลุมหลบภัยไอเซนทาล เทือกเขาแอลป์',
  tMinus: 4 * 60,
  localStart: 12 * 3600 + 56 * 60,
  seconds: 150,
  timeStar: 50,

  intro: {
    view: 'mechanism',
    lines: [
      story('หลังแสงวาบนั้น ฟ้าตอนเที่ยงก็มืดลงเหมือนหกโมงเย็น'),
      say('jonas', 'ประตูปิดแล้ว แต่สลักไม่ลงครับ! แสงเมื่อกี้ทำเหล็กขยายตัว'),
      ...when('4-4:open', elias('แรงดันในถังเป็นศูนย์ ต้องหมุนสลักสามวงด้วยมือ', 'serious')),
      ...when('4-4:shut', elias('แรงดันดันไม่ไหว ต้องหมุนสลักสามวงด้วยมือ', 'serious')),
      ...when('4-4:open', say('anna', 'ให้หนูช่วยไหมพ่อ'), elias('จับมือลีนาไว้ให้พ่อก็พอ', 'smile')),
      ...when('4-4:shut', elias('(เธอไปถึงอุโมงค์หรือยังนะ)', 'worried')),
      ...when('1-5:all', say('far', '"...ใครอยู่ด้วยกัน จับมือกันไว้ ...รถเที่ยวพรุ่งนี้ ออกหกโมงเช้าเหมือนเดิมค่ะ"'), story('วิทยุคลื่นสั้นจับเสียงภาษาที่ไม่มีใครฟังออก แต่ทุกคนในโถงเงียบฟัง')),
      elias('สองนาทีครึ่ง พอ', 'serious'),
    ],
  },

  task: 'ล็อกสลักสามวงด้วยมือ',
  ready: 'ครบแล้ว กลับไปที่สลักในห้องกลไก',
  goals: [
    { fact: 'handle', name: 'ด้ามหมุนสลัก', icon: 'crank' },
    { fact: 'order', name: 'วิธีหมุน', icon: 'note' },
    { fact: 'clear', name: 'ร่องประตูโล่ง', icon: 'door' },
  ],
  notes: [
    { fact: 'order', title: 'คู่มือหน้าสุดท้าย', text: 'วงนอกลากวงกลาง วงกลางลากวงใน วงในไม่ลากใคร เริ่มจากวงนอก', by: 'ผู้สร้างประตู' },
    { fact: 'second', title: 'กุญแจดอกที่สอง', text: 'ล็อกได้จากข้างนอกเท่านั้น', by: 'ห้อยคอเอเลียสมาตลอด' },
    { fact: 'bench', title: 'ใต้ม้านั่งหน้าประตู', text: 'ผ้าห่ม กระติกน้ำร้อน หนังสือหนึ่งเล่ม เปลี่ยนใหม่ทุกปี', by: 'เอเลียส' },
  ],

  views: [
    { id: 'mechanism', name: 'ห้องกลไก', picture: 'mechanism', start: 50, props: [{ art: 'jonas-rock', at: [32, 96], height: 58 }] },
    { id: 'bunks', name: 'โถงนอน', picture: 'bunks', start: 50, props: [{ art: 'marta-rock', at: [80, 95], height: 60 }, { art: 'lina-rock', at: [27, 94], height: 40 }] },
    { id: 'great-door', name: 'หน้าประตู', picture: 'door-shut', star: [64, 21], start: 40 },
  ],

  spots: [
    {
      id: 'bolts', view: 'mechanism', label: 'สลักสามวง', at: [50, 44],
      looks: [
        { needs: ['handle', 'order', 'clear'], opens: true, lines: [elias('ทีละวง จากข้างนอกเข้ามา', 'serious')] },
        { lines: [elias('ร่องไม่ตรงกันสักวง ยังขาดของอยู่', 'worried')] },
      ],
    },
    {
      id: 'handle', view: 'mechanism', label: 'ด้ามหมุน', at: [13, 57],
      looks: [
        { needs: ['handle'], lines: [elias('พอดีมือแล้ว', 'neutral')] },
        { gives: ['handle'], lines: [elias('ด้ามนี้ไม่เคยใช้เลย สียังใหม่อยู่', 'neutral')] },
      ],
    },
    {
      id: 'jonas', view: 'mechanism', label: 'โยนาส', at: [32, 50], person: true,
      looks: [
        { needs: ['order'], lines: [say('jonas', 'วงนอกก่อนครับ ผมอ่านสามรอบแล้ว')] },
        {
          gives: ['order'],
          lines: [
            say('jonas', 'คู่มือครับ หน้าสุดท้าย ผมอ่านให้ฟังนะ'),
            note('วงนอกลากวงกลาง วงกลางลากวงใน วงในไม่ลากใคร เริ่มจากวงนอก'),
            say('jonas', 'ฟังดูเหมือนครอบครัวเลยนะครับ'),
            elias('...โยนาส นี่ไม่ใช่เวลาปรัชญา', 'smile'),
          ],
        },
      ],
    },
    {
      id: 'second', view: 'mechanism', label: 'กุญแจที่ห้อยคอ', at: [79, 46], hidden: true,
      looks: [
        { needs: ['second'], lines: [elias('หนักกว่าที่จำได้', 'neutral')] },
        { gives: ['second'], lines: [note('ล็อกได้จากข้างนอกเท่านั้น'), elias('กุญแจดอกที่สอง ผมไม่เคยบอกใครว่ามันมีอยู่', 'neutral')] },
      ],
    },

    {
      id: 'marta', view: 'bunks', label: 'หมอมาร์ตา', at: [80, 50], person: true,
      looks: [
        { needs: ['met-marta5'], lines: [say('marta', 'ไปทำงานเถอะ ทางนี้มีคนร้องเพลงแล้ว')] },
        {
          gives: ['met-marta5'],
          lines: [
            say('marta', 'นับครบทุกคนแล้ว ขาดคนเดียว'),
            elias('ใคร', 'surprised'),
            say('marta', 'เธอไง เอเลียส เธอไม่เคยใส่ชื่อตัวเองในทะเบียนเลย'),
          ],
        },
      ],
    },
    {
      id: 'lina', view: 'bunks', label: 'ลีนา', at: [27, 66], person: true,
      looks: [
        { needs: ['met-lina5'], lines: [say('lina', 'ฮันส์หลับแล้วค่ะ เบา ๆ นะ')] },
        {
          gives: ['met-lina5'],
          lines: [
            ...when('4-4:open', say('lina', 'แม่หลับแล้วค่ะ หนูเฝ้าให้')),
            ...unless('4-4:open', say('lina', 'ถ้าแม่มา คุณลุงจะได้ยินใช่ไหมคะ'), elias('ได้ยินสิ ลุงหูดีมาก', 'worried')),
            say('lina', 'คุณลุงเฝ้าประตู หนูเฝ้าคุณลุง ตกลงไหมคะ'),
          ],
        },
      ],
    },
    { id: 'kettle', view: 'bunks', label: 'กาซุป', at: [49, 78], looks: [{ lines: [elias('มีคนตักเผื่อไว้หนึ่งชาม วางช้อนไว้ให้แล้วด้วย', 'neutral')] }] },

    {
      id: 'rim', view: 'great-door', label: 'ขอบประตู', at: [36, 48],
      looks: [
        { needs: ['clear'], lines: [elias('โล่งแล้ว', 'neutral')] },
        { gives: ['clear'], lines: [story('ประตูแง้มอยู่เท่าฝ่ามือ มีน้ำแข็งก้อนหนึ่งขัดในร่อง เอเลียสเอาค้อนเคาะจนหลุด'), elias('ไปได้แล้ว', 'neutral')] },
      ],
    },
    {
      id: 'bench', view: 'great-door', label: 'ม้านั่งหน้าประตู', at: [53, 63], hidden: true,
      looks: [
        { needs: ['bench'], lines: [elias('น้ำชายังร้อนอยู่', 'neutral')] },
        { gives: ['bench'], lines: [note('ผ้าห่ม กระติกน้ำร้อน หนังสือหนึ่งเล่ม เปลี่ยนใหม่ทุกปี'), elias('เผื่อคนที่ต้องอยู่ข้างนอก', 'neutral')] },
      ],
    },
    { id: 'snow', view: 'great-door', label: 'หิมะบนถนน', at: [80, 82], looks: [{ lines: [...when('4-4:open', elias('รอยเท้าสามคู่ หิมะกลบไปเกือบหมดแล้ว', 'neutral')), ...when('4-4:shut', elias('รอยเท้าสามคู่ เลี้ยวขวาไปทางอุโมงค์ ...เดินตรงดีมาก', 'worried'))] }] },
    { id: 'star', view: 'great-door', label: 'ดาวดวงนั้น', at: [64, 21], looks: [{ lines: [elias('หลังเมฆมีแสงหลายสิบจุด ลอยอยู่เงียบ ๆ', 'worried')] }] },
  ],

  hints: [
    { not: ['handle'], text: 'ด้ามหมุนสลักอยู่บนโต๊ะช่างในห้องกลไก' },
    { not: ['order'], text: 'โยนาสถือคู่มืออยู่ในห้องกลไก' },
    { not: ['clear'], text: 'มีอะไรขัดอยู่ที่ขอบประตูด้านหน้า' },
    { text: 'ครบแล้ว กลับไปที่สลักในห้องกลไก' },
  ],
  puzzle: {
    id: 'rings',
    task: 'หมุนให้ร่องทั้งสามวงตรงกับหมุด',
    note: 'วงนอกลากวงกลาง วงกลางลากวงใน วงในไม่ลากใคร',
    how: 'เริ่มจากวงนอก จัดให้ร่องขึ้นไปอยู่ด้านบนทีละวง',
    slip: 'สลักเด้งกลับ',
    clean: 'สลักลงล็อกโดยไม่ฝืด',
    slips: 'สลักเด้งกลับ {n} ครั้ง',
  },

  secret: {
    needs: ['second', 'bench'],
    name: 'ที่นั่งข้างนอก',
    lines: [elias('ผมเตรียมที่นั่งข้างนอกไว้ตั้งแต่ปีแรก', 'neutral'), elias('คนเฝ้าประตู ต้องรู้ว่าตัวเองจะอยู่ฝั่งไหน', 'worried')],
  },

  question: {
    view: 'mechanism', side: 'right',
    lines: [
      say('jonas', 'ลงล็อกสองวงแล้ว วงสุดท้าย ...คู่มือบอกว่าแน่นที่สุดถ้าล็อกจากข้างนอก'),
      elias('จากข้างในก็ล็อกได้ แต่จะมีรอยรั่วเท่าเส้นผม', 'serious'),
      say('jonas', 'เท่าเส้นผมนี่ ...เยอะไหมครับ'),
      elias('ไม่มีใครรู้ ไม่เคยมีใครได้ลอง', 'neutral'),
    ],
    ask: 'จะปิดจากฝั่งไหน',
  },

  options: [
    {
      id: 'inside', title: 'ปิดจากข้างใน', detail: 'จะมีรอยรั่วเล็กนิดเดียว และจะมีคนเฝ้าประตูอยู่กับทุกคน', known: 'ม้านั่งข้างนอกจะว่างอยู่อย่างนั้น',
      act: 'ล็อกแล้วเดินเข้าไป', art: 'lina', ambience: 'bunks', picture: 'cg-inside', focus: 74,
      lines: [
        story('สลักวงสุดท้ายลงล็อก เสียงดังก้องไปถึงโถงนอน'),
        say('marta', 'มานั่งนี่ ซุปจะเย็นหมดแล้ว'),
        ...when('4-4:open', say('anna', 'เตียงสามร้อย ใครจองไว้ให้เหรอ'), elias('คนแก่ขี้ลืมคนหนึ่ง', 'smile')),
        ...unless('4-4:open', story('เอเลียสนั่งลงข้างลีนา เธอหลับซบแขนเขาก่อนจะนับถึงสิบ')),
        elias('ยี่สิบปี เพิ่งรู้ว่าเตียงพวกนี้นุ่มดี', 'smile'),
      ],
      ripples: [{ to: '6-4', when: 'สิบปีจากนี้', text: 'พวงกุญแจเก่าแขวนอยู่ในโถง ต่ำพอให้เด็กเอื้อมถึง' }],
    },
    {
      id: 'outside', title: 'ปิดจากข้างนอก', detail: 'จะไม่มีรอยรั่วเลย และจะมีคนหนึ่งได้ดูฟ้าจนนาทีสุดท้าย', known: 'เขาเตรียมผ้าห่มกับหนังสือไว้แล้ว',
      act: 'ออกไปนั่งข้างนอก', art: 'elias-smile', ambience: 'snow', picture: 'cg-outside', focus: 26, star: [62, 16],
      lines: [
        elias('โยนาส ฝากพวงกุญแจด้วย ดอกใหญ่สุดคือห้องเก็บแยม', 'smile'),
        say('jonas', 'คุณเอเลียส ...คุณเอเลียสครับ!'),
        story('เสียงสลักดังจากอีกฝั่ง แน่นสนิท ไม่มีแม้แต่ลม'),
        story('ข้างนอกหิมะหยุดตกพอดี เขารินชา แล้วเปิดหนังสือหน้าแรก'),
      ],
      ripples: [{ to: '6-4', when: 'สิบปีจากนี้', text: 'ม้านั่งตัวเล็กยังอยู่หน้าประตู มีคนเอาหนังสือเล่มใหม่มาวางทุกปี' }],
    },
  ],
  summary: { title: '13:00 น.', lead: 'เอเลียสเลือก' },

  epilogue: ['13:00 น.', 'ภูเขาเงียบ', 'ใครคนหนึ่งเคาะท่อสองชุด สาม ...ห้า', 'แปลว่า สบายดี'],

  fail: [
    say('jonas', 'พื้นเริ่มสั่นแล้วครับ!'),
    elias('คลายออกมาใหม่ เริ่มจากวงนอก', 'serious'),
  ],
};
