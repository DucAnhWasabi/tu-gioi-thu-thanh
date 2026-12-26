// Hệ của tướng.

// Hệ: steps là số tướng khác nhau cần có, buff là mô tả từng mốc.
const TRAITS = {
  viet: {
    name: 'Việt',
    color: '#63c25c',
    steps: [2, 3, 4, 6],
    buff: [
      'Toàn đội +15% sát thương',
      'Toàn đội +25% sát thương',
      'Toàn đội +45% sát thương',
      'Toàn đội +75% sát thương',
    ],
  },
  trung: {
    name: 'Trung cổ',
    color: '#6f9cf0',
    steps: [2, 4],
    buff: [
      'Đòn đánh của toàn đội có 10% làm choáng 0,6 giây',
      'Đòn đánh của toàn đội có 22% làm choáng 0,6 giây',
    ],
  },
  samac: {
    name: 'Sa mạc',
    color: '#f5a93f',
    steps: [2, 3, 4],
    buff: [
      'Cứ hạ 14 quái được thêm 1 vàng',
      'Cứ hạ 9 quái được thêm 1 vàng',
      'Cứ hạ 5 quái được thêm 1 vàng',
    ],
  },
  tuonglai: {
    name: 'Viễn tưởng',
    color: '#ee62ae',
    steps: [2, 3, 5],
    buff: [
      'Toàn đội tích năng lượng nhanh hơn 20%',
      'Toàn đội tích năng lượng nhanh hơn 35%',
      'Toàn đội tích năng lượng nhanh hơn 75%',
    ],
  },
  thuy: {
    name: 'Thủy tộc',
    color: '#4fc4ea',
    steps: [2, 3, 4, 6],
    buff: [
      'Cứ 5 giây sóng làm chậm mọi quái 25% trong 1,5 giây và gây 2% máu tối đa',
      'Sóng làm chậm 35% và gây 3,5% máu tối đa',
      'Sóng làm chậm 50% và gây 7% máu tối đa',
      'Sóng làm chậm 60% và gây 12% máu tối đa',
    ],
  },
  ulinh: {
    name: 'U linh',
    color: '#a08fe8',
    steps: [2, 3, 5],
    buff: [
      'Quái chết nổ hồn, gây 8% máu của nó lên quái trong 1 ô',
      'Nổ hồn gây 14% máu',
      'Nổ hồn gây 30% máu',
    ],
  },
  dodon: {
    name: 'Đỡ đòn',
    color: '#c3cbdd',
    steps: [2, 4, 6],
    buff: ['Tướng có máu +30% máu', 'Tướng có máu +65% máu', 'Tướng có máu +130% máu'],
  },
  dausi: {
    name: 'Đấu sĩ',
    color: '#e8875a',
    steps: [2, 3, 4],
    buff: ['Đấu sĩ +35% sát thương', 'Đấu sĩ +65% sát thương', 'Đấu sĩ +120% sát thương'],
  },
  xathu: {
    name: 'Xạ thủ',
    color: '#f0dc84',
    steps: [2, 3, 4],
    buff: ['Xạ thủ +25% tốc độ đánh', 'Xạ thủ +50% tốc độ đánh', 'Xạ thủ +90% tốc độ đánh'],
  },
  phapsu: {
    name: 'Pháp sư',
    color: '#b59cff',
    steps: [2, 4, 6],
    buff: [
      'Pháp sư +25% sát thương kỹ năng',
      'Pháp sư +65% sát thương kỹ năng',
      'Pháp sư +140% sát thương kỹ năng',
    ],
  },
  satthu: {
    name: 'Sát thủ',
    color: '#ff7088',
    steps: [2, 3, 4],
    buff: [
      'Sát thủ có 25% gây sát thương gấp đôi',
      'Sát thủ có 40% gây sát thương gấp đôi',
      'Sát thủ có 65% gây sát thương gấp đôi',
    ],
  },
  troluc: {
    name: 'Trợ lực',
    color: '#8fe0a0',
    steps: [2, 3],
    buff: ['Toàn đội +12% tốc độ đánh', 'Toàn đội +25% tốc độ đánh'],
  },
  thansu: {
    name: 'Thần sứ',
    color: '#ffe9a8',
    steps: [2, 3],
    buff: ['Tướng có máu hồi 3% máu mỗi giây', 'Tướng có máu hồi 5% máu mỗi giây'],
  },
  cogioi: {
    name: 'Cơ giới',
    color: '#7ff6ff',
    steps: [2, 3, 4],
    buff: [
      'Đòn đánh của tướng Cơ giới có 20% đánh thêm một lần',
      'Có 40% đánh thêm một lần',
      'Có 70% đánh thêm một lần',
    ],
  },
  phudong: {
    name: 'Phù Đổng',
    color: '#ff8a4a',
    steps: [1],
    solo: 1,
    buff: ['Hệ riêng của Thánh Gióng: cứ 4 giây trong trận, Gióng lớn thêm và +6% sát thương, tối đa +60%'],
  },
  longtoc: {
    name: 'Long tộc',
    color: '#5fe0c0',
    steps: [1],
    solo: 1,
    buff: ['Hệ riêng của Rồng Con: đòn đánh đốt mục tiêu, gây thêm 80% sát thương trong 3 giây'],
  },
  nhatthan: {
    name: 'Nhật thần',
    color: '#ffd24a',
    steps: [1],
    solo: 1,
    buff: ['Hệ riêng của Thần Ra: mỗi giây thiêu mọi quái trong 3 ô, gây 25% sát thương đòn đánh'],
  },
};

// Sức mạnh từng mốc của hệ, vị trí 0 là chưa kích hoạt
const TV = {
  viet: [1, 1.15, 1.25, 1.45, 1.75],
  trung: [0, 0.1, 0.22],
  samac: [0, 14, 9, 5],
  tuonglai: [1, 1.2, 1.35, 1.75],
  thuy: [
    [0, 0],
    [0.25, 0.02],
    [0.35, 0.035],
    [0.5, 0.07],
    [0.6, 0.12],
  ],
  ulinh: [0, 0.08, 0.14, 0.3],
  dodon: [1, 1.3, 1.65, 2.3],
  dausi: [1, 1.35, 1.65, 2.2],
  xathu: [1, 1.25, 1.5, 1.9],
  phapsu: [1, 1.25, 1.65, 2.4],
  satthu: [0, 0.25, 0.4, 0.65],
  troluc: [0, 0.12, 0.25],
  thansu: [0, 0.03, 0.05],
  cogioi: [0, 0.2, 0.4, 0.7],
};
