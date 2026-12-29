// Vô tận: đầu mỗi giai đoạn chọn một trong ba cửa, và sáu trùm chỉ có ở vô tận.

// hp: hệ số máu quái cả giai đoạn. muts: số biến dị (từ giai đoạn 8 thêm một).
// gifts: các phần quà để bốc, nhận khi vượt vòng trùm; mỗi phần là danh sách [loại, giá trị] như trong Game.reward().
// Không tặng máu thành: ở vô tận quái mạnh lọt vào là thua, nên quà phải làm đội mạnh lên.
const DOORS = [
  {
    name: 'Cửa Sinh',
    color: '#6fd07a',
    hp: 1,
    muts: 1,
    desc: 'Quái mạnh như thường, quà nhỏ',
    gifts: [
      [['full']],
      [['gold', 18]],
      [
        ['dup', 2],
        ['gold', 4],
      ],
      [['cost', 5]],
      [['part'], ['part'], ['tool', 1]],
    ],
  },
  {
    name: 'Cửa Hiểm',
    color: '#5fa8f0',
    hp: 1.03,
    muts: 1,
    desc: 'Quái mạnh hơn 3%, quà vừa',
    gifts: [
      [['full'], ['full']],
      [['crest'], ['full']],
      [
        ['star3', 3],
        ['gold', 5],
      ],
      [
        ['dup', 2],
        ['dup', 2],
        ['gold', 10],
      ],
      [
        ['cost', 5],
        ['cost', 5],
        ['free', 6],
      ],
      [['gold', 40]],
    ],
  },
  {
    name: 'Cửa Tử',
    color: '#ff5a5f',
    hp: 1,
    muts: 2,
    desc: 'Quái mạnh như thường, quà lớn',
    gifts: [
      [['item', 're'], ['full']],
      [['full'], ['full'], ['full'], ['full']],
      [['star3', 4], ['full']],
      [['crest'], ['crest'], ['full'], ['full']],
      [['dup', 2], ['dup', 2], ['dup', 2], ['full']],
      [
        ['cost', 5],
        ['cost', 5],
        ['cost', 5],
        ['dup', 2],
        ['dup', 2],
      ],
    ],
  },
];

// Trùm của vòng x-6: quái đi cùng, xếp ra trước trùm. Chỉ số trong data/foes.js, cơ chế trong sim/skills.js.
const DOOR_BOSSES = {
  nhenchua: [
    ['doi', 10, 0.5],
    ['xuong', 10, 0.7],
  ],
  ocphale: [
    ['giap', 8, 0.9],
    ['matroi', 14, 0.5],
  ],
  moctinh: [
    ['bohung', 18, 0.45],
    ['thay', 3, 1.2],
  ],
  nhonchua: [
    ['goblin', 14, 0.5],
    ['giap', 4, 1],
  ],
  phuong: [
    ['drone', 12, 0.5],
    ['khach', 8, 0.7],
  ],
  matquy: [
    ['robot', 7, 0.9],
    ['khach', 7, 0.7],
  ],
};
// Từ giai đoạn 8, trùm dẫn theo một trùm cũ, từ giai đoạn 11 là hai
const OLD_BOSSES = ['rong', 'kraken', 'anubis', 'vuaxuong', 'mecha'];
