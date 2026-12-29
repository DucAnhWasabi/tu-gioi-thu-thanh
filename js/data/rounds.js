// 24 vòng của ván chính và chế độ vô tận.

// t: farm (quái rơi tài nguyên), fight, market (đi chợ), boss. m: hệ số máu quái. l: số quái mang tài nguyên, it: trong đó mấy con rơi mảnh trang bị.
// Tên có dấu | thì mỗi ván chọn ngẫu nhiên một trong hai.
// g: [loại quái, số lượng, giãn cách giây]
const ROUNDS = [
  { r: '1-1', w: 'viet', t: 'farm', m: 1, l: 3, it: 1, g: [['tom', 6, 1.4]] },
  {
    r: '1-2',
    w: 'viet',
    t: 'farm',
    m: 1.1,
    l: 4,
    it: 1,
    g: [
      ['tom', 8, 1],
      ['matroi', 4, 0.9],
    ],
  },
  {
    r: '1-3',
    w: 'viet',
    t: 'farm',
    m: 1.1,
    l: 6,
    it: 3,
    g: [
      ['matroi', 6, 0.8],
      ['tom', 8, 0.9],
      ['ruong', 1, 1],
    ],
  },
  { r: '2-1', w: 'trung', t: 'fight', m: 0.95, g: [['goblin', 16, 0.75]] },
  {
    r: '2-2',
    w: 'trung',
    t: 'fight',
    m: 0.9,
    g: [
      ['slime', 9, 1],
      ['goblin', 8, 0.7],
    ],
  },
  {
    r: '2-3',
    w: 'trung',
    t: 'fight',
    m: 1.35,
    g: [
      ['doi', 12, 0.6],
      ['giap', 6, 1.2],
    ],
  },
  { r: '2-4', w: 'trung', t: 'market' },
  {
    r: '2-5',
    w: 'trung',
    t: 'fight',
    m: 1.45,
    g: [
      ['giap', 8, 1.1],
      ['goblin', 8, 0.6],
      ['slime', 6, 0.8],
    ],
  },
  {
    r: '2-6',
    w: 'trung',
    t: 'boss',
    m: 1.5,
    g: [
      ['goblin', 12, 0.6],
      ['giap', 6, 1.1],
      ['rong|kraken', 1, 1],
    ],
  },
  {
    r: '2-7',
    w: 'trung',
    t: 'farm',
    m: 1.8,
    l: 8,
    it: 5,
    g: [
      ['ruong', 7, 1.1],
      ['hotinh', 1, 1],
    ],
  },
  { r: '3-1', w: 'samac', t: 'fight', m: 2.7, g: [['bohung', 26, 0.5]] },
  {
    r: '3-2',
    w: 'samac',
    t: 'fight',
    m: 2.7,
    g: [
      ['xuong', 14, 0.7],
      ['xacuop', 5, 1.4],
    ],
  },
  {
    r: '3-3',
    w: 'samac',
    t: 'fight',
    m: 2.8,
    g: [
      ['xacuop', 6, 1.3],
      ['thay', 3, 1.5],
      ['giap', 9, 1],
    ],
  },
  { r: '3-4', w: 'samac', t: 'market' },
  {
    r: '3-5',
    w: 'samac',
    t: 'fight',
    m: 3.2,
    g: [
      ['bohung', 18, 0.4],
      ['thay', 4, 1],
      ['xuong', 14, 0.6],
      ['doi', 10, 0.4],
    ],
  },
  {
    r: '3-6',
    w: 'samac',
    t: 'boss',
    m: 3,
    g: [
      ['xacuop', 8, 1.2],
      ['bohung', 16, 0.45],
      ['anubis|vuaxuong', 1, 1],
    ],
  },
  {
    r: '3-7',
    w: 'samac',
    t: 'farm',
    m: 3.4,
    l: 11,
    it: 7,
    g: [
      ['ruong', 10, 1],
      ['hotinh', 1, 1],
    ],
  },
  {
    r: '4-1',
    w: 'tuonglai',
    t: 'fight',
    m: 4.8,
    g: [
      ['drone', 22, 0.55],
      ['khach', 6, 0.8],
    ],
  },
  {
    r: '4-2',
    w: 'tuonglai',
    t: 'fight',
    m: 5.8,
    g: [
      ['robot', 11, 1.1],
      ['drone', 10, 0.5],
    ],
  },
  {
    r: '4-3',
    w: 'tuonglai',
    t: 'fight',
    m: 6.2,
    g: [
      ['khach', 14, 0.7],
      ['golem', 4, 1.8],
      ['thay', 3, 1],
    ],
  },
  { r: '4-4', w: 'tuonglai', t: 'market' },
  {
    r: '4-5',
    w: 'tuonglai',
    t: 'fight',
    m: 6.8,
    g: [
      ['golem', 5, 1.5],
      ['robot', 10, 0.8],
      ['drone', 20, 0.4],
    ],
  },
  {
    r: '4-6',
    w: 'tuonglai',
    t: 'boss',
    m: 5.6,
    g: [
      ['robot', 8, 0.9],
      ['rong|kraken', 1, 2],
      ['anubis|vuaxuong', 1, 1],
    ],
  },
  {
    r: '4-7',
    w: 'tuonglai',
    t: 'boss',
    m: 5.8,
    g: [
      ['golem', 4, 1.2],
      ['khach', 10, 0.7],
      ['drone', 18, 0.45],
      ['mecha', 1, 1],
    ],
  },
];

const LAST = ROUNDS.length;

// Vô tận: máu quái cả chế độ, và mỗi giai đoạn tăng bao nhiêu lần
const ENDLESS_HP = 1.05;
const GROW = 1.5;

const MUTS = {
  nhanh: { name: 'Thần tốc', desc: 'quái đi nhanh hơn 20%', f: e => ({ spd: e.spd * 1.2 }) },
  giap: { name: 'Da sắt', desc: 'quái +50 giáp', f: e => ({ armor: e.armor + 50 }) },
  khang: { name: 'Kháng ma', desc: 'quái +50 kháng phép', f: e => ({ mr: e.mr + 50 }) },
  tai: {
    name: 'Tái sinh',
    desc: 'quái tự hồi 1,2% máu mỗi giây, trùm 0,3%',
    f: e => ({ regen: (e.regen || 0) + (e.boss ? 0.003 : 0.012) }),
  },
  khien: {
    name: 'Hào quang',
    desc: 'quái có thêm khiên bằng 25% máu',
    f: e => ({ shield: (e.shield || 0) + 0.25 }),
  },
  cuong: { name: 'Khát máu', desc: 'quái đánh đau hơn 35%', f: e => ({ atk: e.atk * 1.35 }) },
  dong: { name: 'Đàn đông', desc: 'quái thường đông hơn 30%', f: () => ({}) },
  don: { name: 'Dồn dập', desc: 'quái ra sát nhau hơn 40%', f: () => ({}) },
  tinh: { name: 'Tinh nhuệ', desc: 'quái tinh nhuệ nhiều gấp rưỡi', f: () => ({}) },
  vung: { name: 'Vững chãi', desc: 'choáng và làm chậm hết nhanh gấp đôi', f: () => ({ firm: 1 }) },
};

// Mẫu vòng: [loại, độ trâu ở giai đoạn 4, các mẫu quái để bốc]
const ENDLESS = [
  [
    'fight',
    4.6,
    [
      [
        ['drone', 24, 0.5],
        ['khach', 8, 0.8],
      ],
      [
        ['bohung', 34, 0.4],
        ['doi', 14, 0.5],
      ],
      [
        ['slime', 14, 0.8],
        ['goblin', 16, 0.5],
      ],
    ],
  ],
  [
    'fight',
    5.4,
    [
      [
        ['robot', 12, 1],
        ['drone', 12, 0.5],
      ],
      [
        ['xuong', 20, 0.6],
        ['thay', 4, 1.2],
      ],
      [
        ['giap', 16, 0.8],
        ['matroi', 18, 0.5],
      ],
    ],
  ],
  [
    'fight',
    5.8,
    [
      [
        ['khach', 14, 0.7],
        ['golem', 5, 1.6],
      ],
      [
        ['xacuop', 12, 1],
        ['thay', 4, 1],
        ['doi', 14, 0.4],
      ],
      [
        ['golem', 4, 1.6],
        ['slime', 12, 0.8],
      ],
    ],
  ],
  ['market'],
  [
    'fight',
    6.2,
    [
      [
        ['golem', 6, 1.4],
        ['robot', 10, 0.8],
        ['drone', 18, 0.4],
      ],
      [
        ['xuong', 18, 0.5],
        ['khach', 12, 0.6],
        ['thay', 5, 1],
      ],
      [
        ['robot', 10, 0.8],
        ['xacuop', 10, 0.9],
        ['matroi', 20, 0.4],
      ],
    ],
  ],
  ['boss', 5.8], // quái và trùm lấy từ DOOR_BOSSES
  [
    'farm',
    4.6,
    [
      [
        ['ruong', 11, 0.9],
        ['hotinh', 2, 2],
      ],
    ],
  ],
];
