// Dữ liệu game: chỉnh cân bằng ở đây.
const COLS = 11, ROWS = 7;

// Màu của từng giới (dùng cho thẻ tướng và quái).
const WORLDS = { viet: { color: '#63c25c' }, trung: { color: '#6f9cf0' }, samac: { color: '#f5a93f' }, tuonglai: { color: '#ee62ae' }, thuy: { color: '#3fb8e0' }, ulinh: { color: '#8f7fd0' } };

// Bối cảnh: chỉ khác nhau về hình. Mỗi giai đoạn bốc ngẫu nhiên một bối cảnh và một đường đi.
const THEMES = {
  viet: { land: 'Đồng lúa Văn Lang', color: '#7fd06a' }, trung: { land: 'Rừng vương quốc', color: '#7fa8f5' }, samac: { land: 'Biển cát Pharaoh', color: '#f5b04f' },
  tuonglai: { land: 'Trạm không gian Omega', color: '#f06cb8' }, halong: { land: 'Vịnh đảo đá', color: '#4fd0c0' }, tuyet: { land: 'Đỉnh băng tuyết', color: '#a8dcff' },
  lua: { land: 'Miệng núi lửa', color: '#ff7a45' }, nam: { land: 'Rừng nấm đêm', color: '#b48cff' }, may: { land: 'Thiên đình trên mây', color: '#ffd678' },
};
// Đường đi: các điểm gấp khúc, castle là ô đặt thành (chiếm thêm ô phía trên).
const LAYOUTS = {
  ruong:  { name: 'Khúc ruộng', castle: [10, 5], paths: [[[-1,1],[8,1],[8,3],[2,3],[2,5],[10,5]]] },
  thap:   { name: 'Hai đỉnh', castle: [10, 2], paths: [[[-1,5],[2,5],[2,1],[5,1],[5,5],[8,5],[8,2],[10,2]]] },
  xoan:   { name: 'Vòng xoáy', castle: [6, 3], paths: [[[-1,3],[1,3],[1,1],[9,1],[9,5],[3,5],[3,3],[6,3]]] },
  haicua: { name: 'Hai cửa', castle: [10, 3], paths: [[[-1,1],[2,1],[2,3],[5,3],[5,1],[8,1],[8,3],[10,3]], [[-1,5],[2,5],[2,3],[5,3],[5,5],[8,5],[8,3],[10,3]]] },
  thac:   { name: 'Thác đổ', castle: [10, 5], paths: [[[1,-1],[1,5],[4,5],[4,1],[7,1],[7,5],[10,5]]] },
  nguoc:  { name: 'Đường ngược', castle: [1, 5], paths: [[[11,1],[1,1],[1,3],[9,3],[9,5],[1,5]]] },
  gongkim:{ name: 'Gọng kìm', castle: [5, 5], paths: [[[-1,1],[1,1],[1,5],[3,5],[3,1],[5,1],[5,5]], [[11,1],[9,1],[9,5],[7,5],[7,1],[5,1],[5,5]]] },
  bacthang:{ name: 'Bậc thang', castle: [10, 6], paths: [[[-1,0],[9,0],[9,3],[3,3],[3,6],[10,6]]] },
  deo:    { name: 'Qua đèo', castle: [8, 5], paths: [[[3,-1],[3,1],[9,1],[9,3],[1,3],[1,5],[8,5]]] },
};

// Hệ: steps là số tướng khác nhau cần có, buff là mô tả từng mốc.
const TRAITS = {
  viet:    { name: 'Việt', color: '#63c25c', steps: [2, 3, 4, 6], buff: ['Toàn đội +15% sát thương', 'Toàn đội +25% sát thương', 'Toàn đội +45% sát thương', 'Toàn đội +75% sát thương'] },
  trung:   { name: 'Trung cổ', color: '#6f9cf0', steps: [2, 4], buff: ['Đòn đánh của toàn đội có 10% làm choáng 0,6 giây', 'Đòn đánh của toàn đội có 22% làm choáng 0,6 giây'] },
  samac:   { name: 'Sa mạc', color: '#f5a93f', steps: [2, 3, 4], buff: ['Cứ hạ 14 quái được thêm 1 vàng', 'Cứ hạ 9 quái được thêm 1 vàng', 'Cứ hạ 5 quái được thêm 1 vàng'] },
  tuonglai:{ name: 'Viễn tưởng', color: '#ee62ae', steps: [2, 3, 5], buff: ['Toàn đội tích năng lượng nhanh hơn 20%', 'Toàn đội tích năng lượng nhanh hơn 35%', 'Toàn đội tích năng lượng nhanh hơn 75%'] },
  thuy:    { name: 'Thủy tộc', color: '#4fc4ea', steps: [2, 3, 4, 6], buff: ['Cứ 5 giây sóng làm chậm mọi quái 25% trong 1,5 giây và gây 2% máu tối đa', 'Sóng làm chậm 35% và gây 3,5% máu tối đa', 'Sóng làm chậm 50% và gây 7% máu tối đa', 'Sóng làm chậm 60% và gây 12% máu tối đa'] },
  ulinh:   { name: 'U linh', color: '#a08fe8', steps: [2, 3, 5], buff: ['Quái chết nổ hồn, gây 8% máu của nó lên quái trong 1 ô', 'Nổ hồn gây 14% máu', 'Nổ hồn gây 30% máu'] },
  dodon:   { name: 'Đỡ đòn', color: '#c3cbdd', steps: [2, 4, 6], buff: ['Tướng có máu +30% máu', 'Tướng có máu +65% máu', 'Tướng có máu +130% máu'] },
  dausi:   { name: 'Đấu sĩ', color: '#e8875a', steps: [2, 3, 4], buff: ['Đấu sĩ +35% sát thương', 'Đấu sĩ +65% sát thương', 'Đấu sĩ +120% sát thương'] },
  xathu:   { name: 'Xạ thủ', color: '#f0dc84', steps: [2, 3, 4], buff: ['Xạ thủ +25% tốc độ đánh', 'Xạ thủ +50% tốc độ đánh', 'Xạ thủ +90% tốc độ đánh'] },
  phapsu:  { name: 'Pháp sư', color: '#b59cff', steps: [2, 4, 6], buff: ['Pháp sư +25% sát thương kỹ năng', 'Pháp sư +65% sát thương kỹ năng', 'Pháp sư +140% sát thương kỹ năng'] },
  satthu:  { name: 'Sát thủ', color: '#ff7088', steps: [2, 3, 4], buff: ['Sát thủ có 25% gây sát thương gấp đôi', 'Sát thủ có 40% gây sát thương gấp đôi', 'Sát thủ có 65% gây sát thương gấp đôi'] },
  troluc:  { name: 'Trợ lực', color: '#8fe0a0', steps: [2, 3], buff: ['Toàn đội +12% tốc độ đánh', 'Toàn đội +25% tốc độ đánh'] },
  thansu:  { name: 'Thần sứ', color: '#ffe9a8', steps: [2, 3], buff: ['Tướng có máu hồi 3% máu mỗi giây', 'Tướng có máu hồi 5% máu mỗi giây'] },
  cogioi:  { name: 'Cơ giới', color: '#7ff6ff', steps: [2, 3, 4], buff: ['Đòn đánh của tướng Cơ giới có 20% đánh thêm một lần', 'Có 40% đánh thêm một lần', 'Có 70% đánh thêm một lần'] },
  phudong: { name: 'Phù Đổng', color: '#ff8a4a', steps: [1], solo: 1, buff: ['Hệ riêng của Thánh Gióng: cứ 4 giây trong trận, Gióng lớn thêm và +6% sát thương, tối đa +60%'] },
  longtoc: { name: 'Long tộc', color: '#5fe0c0', steps: [1], solo: 1, buff: ['Hệ riêng của Rồng Con: đòn đánh đốt mục tiêu, gây thêm 80% sát thương trong 3 giây'] },
  nhatthan:{ name: 'Nhật thần', color: '#ffd24a', steps: [1], solo: 1, buff: ['Hệ riêng của Thần Ra: mỗi giây thiêu mọi quái trong 3 ô, gây 25% sát thương đòn đánh'] },
};
// Sức mạnh từng mốc của hệ, vị trí 0 là chưa kích hoạt
const TV = { viet: [1, 1.15, 1.25, 1.45, 1.75], trung: [0, .1, .22], samac: [0, 14, 9, 5], tuonglai: [1, 1.2, 1.35, 1.75], thuy: [[0, 0], [.25, .02], [.35, .035], [.5, .07], [.6, .12]], ulinh: [0, .08, .14, .3],
  dodon: [1, 1.3, 1.65, 2.3], dausi: [1, 1.35, 1.65, 2.2], xathu: [1, 1.25, 1.5, 1.9], phapsu: [1, 1.25, 1.65, 2.4], satthu: [0, .25, .4, .65], troluc: [0, .12, .25], thansu: [0, .03, .05], cogioi: [0, .2, .4, .7] };

// dmg sát thương, cd giây mỗi đòn, range tầm (ô), mana số đòn để tung kỹ năng
// Tướng có hp là tướng đỡ đòn: đứng trên đường, block là số quái chặn được.
const HEROES = {
  // 1 vàng
  nothan: { name: 'Nỏ Thần', world: 'viet', tr: ['viet','xathu','cogioi'], cost: 1, dmg: 12, cd: .75, range: 2.8, type: 'phys', mana: 8,
            skill: 'Mưa tên', desc: 'Bắn cùng lúc 5 quái gần thành nhất, mỗi mũi 200% sát thương.' },
  hiepsi: { name: 'Hiệp Sĩ', world: 'trung', tr: ['trung','dodon','dausi'], cost: 1, dmg: 14, cd: 1, range: 1.3, type: 'phys', mana: 7, hp: 420, block: 3,
            skill: 'Dộng khiên', desc: 'Gây 180% và làm choáng 1,2 giây mọi quái trong tầm.' },
  tute:   { name: 'Nữ Tư Tế', world: 'samac', tr: ['samac','phapsu','thansu'], cost: 1, dmg: 15, cd: 1.1, range: 2.4, type: 'magic', mana: 5,
            skill: 'Lửa mặt trời', desc: 'Gọi nắng xuống mục tiêu, gây 210% sát thương trong một vùng.' },
  tuongda:{ name: 'Nhân Sư Đá', world: 'samac', tr: ['samac','dodon','thansu'], cost: 1, dmg: 10, cd: 1.2, range: 1.3, type: 'phys', mana: 7, hp: 520, block: 3,
            skill: 'Hóa đá', desc: 'Giảm 75% sát thương phải chịu trong 3 giây.' },
  cuagiap:{ name: 'Cua Giáp Sắt', world: 'thuy', tr: ['thuy','dodon'], cost: 1, dmg: 13, cd: 1.1, range: 1.3, type: 'phys', mana: 6, hp: 470, block: 3,
            skill: 'Kẹp càng', desc: 'Kẹp mục tiêu, gây 260% sát thương và làm choáng 1,5 giây.' },
  bongma: { name: 'Bóng Ma Nhỏ', world: 'ulinh', tr: ['ulinh','phapsu'], cost: 1, dmg: 14, cd: 1, range: 2.6, type: 'magic', mana: 6,
            skill: 'Hú hồn', desc: 'Gây 190% sát thương lên 3 quái gần thành nhất trong tầm.' },
  daotac: { name: 'Đạo Tặc', world: 'trung', tr: ['trung','satthu'], cost: 1, dmg: 16, cd: .8, range: 1.7, type: 'phys', mana: 6,
            skill: 'Đâm lén', desc: 'Đâm quái ít máu nhất trong tầm, gây 300% sát thương chuẩn. Hạ được thì cướp 1 vàng, tối đa 2 mỗi trận.' },
  thomo: { name: 'Thợ Mỏ Lùn', world: 'trung', tr: ['trung','cogioi'], cost: 1, dmg: 14, cd: 1, range: 2.3, type: 'phys', mana: 6, sk: 'phys',
            skill: 'Ném thuốc nổ', desc: 'Gây 190% sát thương vật lý trong 1,2 ô quanh mục tiêu.' },
  thaylang: { name: 'Thầy Lang', world: 'viet', tr: ['viet','troluc'], cost: 1, dmg: 12, cd: 1, range: 2.5, type: 'magic', mana: 5, sk: 'magic',
            skill: 'Bát thuốc nam', desc: 'Hồi 16% máu cho tướng đỡ đòn yếu nhất và gây 150% sát thương phép lên mục tiêu.' },
  // 2 vàng
  bang:   { name: 'Phù Thủy Băng', world: 'trung', tr: ['trung','phapsu'], cost: 2, dmg: 20, cd: 1.2, range: 2.5, type: 'magic', mana: 6,
            skill: 'Bão tuyết', desc: 'Đòn thường làm chậm. Kỹ năng gây 180% và làm chậm một nửa mọi quái trong tầm.' },
  thosan: { name: 'Thợ Săn Cát', world: 'samac', tr: ['samac','xathu'], cost: 2, dmg: 25, cd: .85, range: 2.8, type: 'phys', mana: 7,
            skill: 'Tên bọ cạp', desc: 'Độc gây 450% sát thương chuẩn trong 3 giây, mục tiêu chịu thêm 25% sát thương. Mạnh khi đánh trùm.' },
  tesla:  { name: 'Kỹ Sư Tesla', world: 'tuonglai', tr: ['tuonglai','phapsu','cogioi'], cost: 2, dmg: 20, cd: 1, range: 2.5, type: 'magic', mana: 6,
            skill: 'Sét chuỗi', desc: 'Tia sét nhảy qua tối đa 6 quái, mỗi con chịu 190% sát thương.' },
  nutuong:{ name: 'Nữ Tướng Mê Linh', world: 'viet', tr: ['viet','dausi'], cost: 2, dmg: 31, cd: 1, range: 1.8, type: 'phys', mana: 6,
            skill: 'Trống trận', desc: 'Gây 200% lên quái trong tầm. Đồng đội trong 2,5 ô đánh nhanh hơn 35% trong 4 giây.' },
  tienca: { name: 'Nàng Tiên Cá', world: 'thuy', tr: ['thuy','troluc'], cost: 2, dmg: 19, cd: 1, range: 2.6, type: 'magic', mana: 5,
            skill: 'Khúc hát biển', desc: 'Đồng đội trong 2,5 ô được 2 lượt năng lượng, tướng đỡ đòn hồi 12% máu.' },
  cuongthi:{ name: 'Cương Thi', world: 'ulinh', tr: ['ulinh','dodon'], cost: 2, dmg: 22, cd: 1.2, range: 1.4, type: 'phys', mana: 6, hp: 700, block: 3,
            skill: 'Hút sinh khí', desc: 'Gây 200% lên mọi quái trong tầm và hồi 25% máu.' },
  ech: { name: 'Ếch Phi Tiêu', world: 'thuy', tr: ['thuy','satthu'], cost: 2, dmg: 23, cd: 0.8, range: 2.4, type: 'phys', mana: 6, sk: 'true',
            skill: 'Lưỡi tẩm độc', desc: 'Gây 320% sát thương chuẩn lên quái nhiều máu nhất trong tầm.' },
  yta: { name: 'Y Tá Nano', world: 'tuonglai', tr: ['tuonglai','troluc'], cost: 2, dmg: 17, cd: 1, range: 2.5, type: 'magic', mana: 6, sk: '',
            skill: 'Bầy nano', desc: 'Tướng đỡ đòn trong 3 ô hồi 14% máu và được khiên 8% máu.' },
  cungxuong: { name: 'Cung Thủ Xương', world: 'ulinh', tr: ['ulinh','xathu'], cost: 2, dmg: 24, cd: 0.9, range: 3, type: 'phys', mana: 6, sk: 'phys',
            skill: 'Loạt tên xương', desc: 'Bắn 3 quái gần thành nhất, mỗi mũi 210% sát thương vật lý.' },
  // 3 vàng
  thachsanh:{ name: 'Thạch Sanh', world: 'viet', tr: ['viet','dodon','dausi'], cost: 3, dmg: 34, cd: 1.1, range: 1.4, type: 'phys', mana: 6, hp: 900, block: 4,
            skill: 'Rìu thần', desc: 'Chém mọi quái trong tầm 240% sát thương và hồi 20% máu.' },
  x9:     { name: 'Xạ Thủ X-9', world: 'tuonglai', tr: ['tuonglai','xathu'], cost: 3, dmg: 78, cd: 1.6, range: 4.5, type: 'phys', mana: 5,
            skill: 'Tia xuyên phá', desc: 'Bỏ qua nửa giáp. Kỹ năng bắn tia xuyên cả bản đồ, gây 280%.' },
  ninja:  { name: 'Ninja Neon', world: 'tuonglai', tr: ['tuonglai','satthu'], cost: 3, dmg: 30, cd: .6, range: 1.8, type: 'phys', mana: 8,
            skill: 'Phi tiêu quang tử', desc: 'Phóng phi tiêu vào 6 quái trong 3,2 ô, mỗi con chịu 160% sát thương chuẩn.' },
  nguphu: { name: 'Ngư Phủ Săn Mập', world: 'thuy', tr: ['thuy','xathu'], cost: 3, dmg: 46, cd: 1.05, range: 3, type: 'phys', mana: 6,
            skill: 'Lao móc', desc: 'Gây 380% sát thương và kéo mục tiêu lùi lại 1,5 ô (trùm lùi ít hơn).' },
  phuthuy:{ name: 'Phù Thủy Bóng Tối', world: 'ulinh', tr: ['ulinh','phapsu','troluc'], cost: 3, dmg: 34, cd: 1.1, range: 2.7, type: 'magic', mana: 6,
            skill: 'Lời nguyền', desc: 'Gây 220% quanh mục tiêu, quái dính nguyền chịu thêm 25% sát thương trong 4 giây.' },
  bastet: { name: 'Thần Mèo Bastet', world: 'samac', tr: ['samac','satthu','thansu'], cost: 3, dmg: 36, cd: 0.7, range: 1.8, type: 'phys', mana: 7, sk: 'true',
            skill: 'Vuốt thần', desc: 'Cào mục tiêu 3 nhát, mỗi nhát 130% sát thương chuẩn.' },
  kimquy: { name: 'Thần Kim Quy', world: 'viet', tr: ['viet','thuy','dodon'], cost: 3, dmg: 26, cd: 1.2, range: 1.4, type: 'phys', mana: 6, hp: 1050, block: 4, sk: '',
            skill: 'Mai thần', desc: 'Hồi 18% máu cho mình, tạo khiên bằng 12% máu tối đa của mình cho mọi tướng đỡ đòn.' },
  kiemsi: { name: 'Kiếm Sĩ Laser', world: 'tuonglai', tr: ['tuonglai','dausi','cogioi'], cost: 3, dmg: 42, cd: 1, range: 1.8, type: 'phys', mana: 6, sk: 'true',
            skill: 'Vòng kiếm quang', desc: 'Chém mọi quái trong tầm, gây 220% sát thương chuẩn.' },
  // 4 vàng
  khien:  { name: 'Robot Khiên T-1', world: 'tuonglai', tr: ['tuonglai','dodon','cogioi'], cost: 4, dmg: 38, cd: 1.2, range: 1.4, type: 'magic', mana: 6, hp: 1400, block: 5,
            skill: 'Lá chắn từ trường', desc: 'Tạo khiên bằng 25% máu tối đa của mình cho mọi tướng đỡ đòn trên bàn.' },
  rongcon:{ name: 'Rồng Con', world: 'trung', tr: ['longtoc'], cost: 4, dmg: 64, cd: 1, range: 2.6, type: 'magic', mana: 6,
            skill: 'Hơi thở rồng', desc: 'Gây 260% sát thương phép trong một vùng rộng quanh mục tiêu.' },
  kysi:   { name: 'Kỵ Sĩ Không Đầu', world: 'ulinh', tr: ['ulinh','trung','dausi'], cost: 4, dmg: 70, cd: 1, range: 1.9, type: 'phys', mana: 6,
            skill: 'Phi nước đại', desc: 'Lướt chém mọi quái trong 2,7 ô, gây 300% sát thương.' },
  bocap:  { name: 'Nữ Hoàng Bọ Cạp', world: 'samac', tr: ['samac','satthu'], cost: 4, dmg: 58, cd: .8, range: 2, type: 'phys', mana: 7,
            skill: 'Nọc chúa', desc: 'Tiêm độc mục tiêu và 2 quái gần đó, gây 700% sát thương chuẩn trong 3 giây và khiến chúng chịu thêm 25% sát thương.' },
  auco:   { name: 'Âu Cơ', world: 'viet', tr: ['viet','troluc','thansu'], cost: 4, dmg: 50, cd: 1.1, range: 2.8, type: 'magic', mana: 6,
            skill: 'Trăm trứng', desc: 'Gây 220% lên 5 quái, tướng đỡ đòn được khiên 20% máu, đồng đội trong 3 ô được 1 lượt năng lượng.' },
  thiensu: { name: 'Thiên Sứ Thánh Quang', world: 'trung', tr: ['trung','thansu','troluc'], cost: 4, dmg: 52, cd: 1.1, range: 2.8, type: 'magic', mana: 6, sk: 'magic',
            skill: 'Phước lành', desc: 'Gây 220% sát thương phép trong 1,4 ô quanh mục tiêu, mọi tướng đỡ đòn hồi 20% máu.' },
  camap: { name: 'Võ Sĩ Cá Mập', world: 'thuy', tr: ['thuy','dausi','satthu'], cost: 4, dmg: 74, cd: 1, range: 1.8, type: 'phys', mana: 6, sk: 'phys',
            skill: 'Cú đớp', desc: 'Gây 480% sát thương vật lý lên mục tiêu. Hạ được thì hoàn nửa năng lượng.' },
  // 5 vàng
  giong:  { name: 'Thánh Gióng', world: 'viet', tr: ['phudong'], cost: 5, dmg: 125, cd: 1.05, range: 1.9, type: 'phys', mana: 5,
            skill: 'Ngựa sắt phun lửa', desc: 'Đòn thường lan nhẹ. Phun lửa gây 260% phép lên mọi quái quanh mình.' },
  thuytinh:{ name: 'Thủy Tinh', world: 'thuy', tr: ['thuy','phapsu'], cost: 5, dmg: 80, cd: 1.1, range: 3, type: 'magic', mana: 8,
            skill: 'Dâng nước', desc: 'Gây 200% lên mọi quái trên bản đồ, đẩy lùi nửa ô và làm chậm 40% trong 2 giây.' },
  tuthan: { name: 'Tử Thần', world: 'ulinh', tr: ['ulinh','satthu'], cost: 5, dmg: 115, cd: 1, range: 2.2, type: 'magic', mana: 5,
            skill: 'Gặt hồn', desc: 'Gây 240% sát thương chuẩn lên mọi quái trong tầm. Quái thường còn dưới 15% máu bị gặt luôn.' },
  ra:     { name: 'Thần Ra', world: 'samac', tr: ['nhatthan'], cost: 5, dmg: 95, cd: 1, range: 3.2, type: 'magic', mana: 6,
            skill: 'Ba mặt trời', desc: 'Giáng ba cột nắng xuống ba quái gần thành nhất, mỗi cột gây 260% trong một vùng.' },
  titan:  { name: 'Titan Omega', world: 'tuonglai', tr: ['tuonglai','dodon','cogioi'], cost: 5, dmg: 85, cd: 1.3, range: 1.6, type: 'phys', mana: 5, hp: 2600, block: 7,
            skill: 'Nắm đấm sao băng', desc: 'Gây 300% và làm choáng 1,5 giây mọi quái trong tầm.' },
  laclong: { name: 'Lạc Long Quân', world: 'viet', tr: ['viet','thuy','thansu'], cost: 5, dmg: 110, cd: 1.05, range: 2.4, type: 'phys', mana: 6, sk: 'true',
            skill: 'Rồng nước', desc: 'Phóng rồng nước xuyên cả bản đồ, gây 240% sát thương chuẩn.' },
  hientri: { name: 'Đại Hiền Triết', world: 'trung', tr: ['trung','phapsu','troluc'], cost: 5, dmg: 82, cd: 1.1, range: 3, type: 'magic', mana: 7, sk: 'magic',
            skill: 'Thiên thạch', desc: 'Thả thiên thạch vào chỗ đông quái nhất, gây 340% sát thương phép trong 1,7 ô và làm choáng 1 giây.' },
};
// Loại sát thương của kỹ năng khi khác đòn thường; '' là kỹ năng không gây sát thương
for (const [k, t] of Object.entries({ giong: 'magic', rongcon: 'magic', thosan: 'true', bocap: 'true', ninja: 'true', daotac: 'true', tuthan: 'true', khien: '', tuongda: '' })) HEROES[k].sk = t;
for (const h of Object.values(HEROES)) h.sk ??= h.type;
// Giáp cản đòn vật lý, kháng phép cản đòn phép: chỉ số 100 thì chịu một nửa
for (const [k, [ar, mr]] of Object.entries({ hiepsi: [40, 15], tuongda: [20, 40], cuagiap: [50, 10], cuongthi: [15, 45], thachsanh: [50, 25], kimquy: [40, 50], khien: [30, 75], titan: [70, 45] })) Object.assign(HEROES[k], { ar, mr });
// Bốn kiểu chọn mục tiêu, áp dụng cho đòn đánh và kỹ năng nhắm một mục tiêu
const AIMS = { first: ['Con đầu', 'gần thành nhất'], last: ['Con cuối', 'xa thành nhất'], strong: ['Trâu nhất', 'nhiều máu nhất'], weak: ['Yếu nhất', 'ít máu nhất'] };
const DMG = { phys: { name: 'vật lý', color: '#ff9a3c' }, magic: { name: 'phép', color: '#b57bff' }, true: { name: 'chuẩn', color: '#ffffff' } };
const STAR = [0, 1, 2.2, 5], STARHP = [0, 1, 2, 4];

// atk: sát thương mỗi giây lên tướng đỡ đòn. fly: bay qua đầu tướng đỡ đòn.
const FOES = {
  tom:    { w: 'viet', name: 'Tôm Binh', hp: 62, spd: .95, armor: 10, mr: 0, leak: 1, atk: 12 },
  matroi: { w: 'viet', name: 'Ma Trơi', hp: 44, spd: 1.65, armor: 0, mr: 30, leak: 1, atk: 0, fly: 1, note: 'bay nhanh qua đầu tướng đỡ đòn' },
  ruong:  { w: 'viet', name: 'Rương Quái', hp: 260, spd: 1.05, armor: 25, mr: 10, leak: 1, atk: 14, note: 'giữ nhiều tài nguyên' },
  hotinh: { w: 'viet', name: 'Hồ Tinh Chín Đuôi', hp: 560, spd: .62, armor: 15, mr: 20, leak: 5, atk: 45, boss: 1, note: 'thỉnh thoảng lao vút đi' },
  goblin: { w: 'trung', name: 'Goblin', hp: 115, spd: 1.2, armor: 10, mr: 0, leak: 1, atk: 13 },
  giap:   { w: 'trung', name: 'Giáp Rỗng', hp: 210, spd: .7, armor: 110, mr: 0, leak: 2, atk: 24, note: 'giáp dày, nên dùng phép' },
  rong:   { w: 'trung', name: 'Rồng Đỏ', hp: 1600, spd: .5, armor: 40, mr: 30, leak: 10, atk: 85, boss: 1, note: 'phun lửa làm choáng tướng' },
  bohung: { w: 'samac', name: 'Bọ Hung', hp: 110, spd: 1.4, armor: 25, mr: 10, leak: 1, atk: 13, note: 'đi thành đàn' },
  xacuop: { w: 'samac', name: 'Xác Ướp', hp: 400, spd: .6, armor: 10, mr: 40, leak: 2, atk: 38, regen: .02, note: 'tự hồi máu' },
  anubis: { w: 'samac', name: 'Vệ Thần Anubis', hp: 3000, spd: .48, armor: 45, mr: 45, leak: 10, atk: 130, boss: 1, note: 'triệu hồi bọ hung' },
  drone:  { w: 'tuonglai', name: 'Drone', hp: 170, spd: 1.35, armor: 0, mr: 0, leak: 1, atk: 0, fly: 1, shield: .4, note: 'có khiên và bay qua đầu tướng đỡ đòn' },
  robot:  { w: 'tuonglai', name: 'Robot Hộ Vệ', hp: 420, spd: .65, armor: 90, mr: 20, leak: 2, atk: 45, note: 'giáp dày' },
  slime:  { w: 'trung', name: 'Chất Nhờn', hp: 200, spd: .9, armor: 0, mr: 20, leak: 1, atk: 14, note: 'chết thì tách làm hai' },
  nhon:   { w: 'trung', name: 'Nhờn Con', hp: 70, spd: 1.3, armor: 0, mr: 0, leak: 1, atk: 8 },
  doi:    { w: 'trung', name: 'Dơi Quỷ', hp: 100, spd: 1.9, armor: 0, mr: 0, leak: 1, atk: 0, fly: 1, note: 'bay rất nhanh qua đầu tướng đỡ đòn' },
  xuong:  { w: 'samac', name: 'Lính Xương', hp: 190, spd: 1, armor: 20, mr: 0, leak: 1, atk: 24, note: 'sống lại một lần với nửa máu' },
  thay:   { w: 'samac', name: 'Thầy Mo', hp: 260, spd: .8, armor: 0, mr: 50, leak: 2, atk: 12, note: 'hồi máu cho quái xung quanh' },
  khach:  { w: 'tuonglai', name: 'Thích Khách Ảnh', hp: 300, spd: 1.35, armor: 20, mr: 20, leak: 2, atk: 40, note: 'lướt qua tướng đỡ đòn đầu tiên' },
  golem:  { w: 'tuonglai', name: 'Người Đá', hp: 1100, spd: .5, armor: 140, mr: 0, leak: 4, atk: 90, note: 'rất trâu, giáp cực dày' },
  kraken: { w: 'viet', name: 'Bạch Tuộc Khổng Lồ', hp: 1750, spd: .48, armor: 20, mr: 60, leak: 10, atk: 75, boss: 1, note: 'phun mực làm tướng quanh đó đánh chậm' },
  vuaxuong:{ w: 'samac', name: 'Vua Xương', hp: 3000, spd: .48, armor: 70, mr: 20, leak: 10, atk: 120, boss: 1, note: 'triệu hồi Lính Xương' },
  mecha:  { w: 'tuonglai', name: 'Mecha Omega', hp: 5400, spd: .36, armor: 70, mr: 50, leak: 20, atk: 190, boss: 1, note: 'phát xung điện làm choáng tướng' },
};

// Mảnh trang bị: k kiếm, c cung, g gậy, a giáp, d đai, b bình. Hai mảnh ghép thành một món, mã là hai chữ theo thứ tự này.
const PARTS = 'kcgadbnmre', BASIC = 'kcgadbnm';
const ITEMS = {
  k: { name: 'Lưỡi Kiếm', stat: '+15% sát thương' }, c: { name: 'Dây Cung', stat: '+15% tốc độ đánh' }, g: { name: 'Gậy Phép', stat: '+20% sát thương kỹ năng' },
  a: { name: 'Mảnh Giáp', stat: '+30 giáp' }, n: { name: 'Găng Tay', stat: '+12% chí mạng (gây gấp đôi)' }, m: { name: 'Áo Choàng', stat: '+30 kháng phép' }, d: { name: 'Đai Máu', stat: '+20% máu' }, b: { name: 'Bình Năng Lượng', stat: 'tích năng lượng nhanh hơn 15%' },
  r: { name: 'Ngọc Đỏ', stat: 'ghép với mảnh khác ra ấn của một hệ' }, e: { name: 'Ngọc Đen', stat: 'ghép với mảnh khác ra ấn của một hệ' },
  re: { name: 'Vương Miện Song Ngọc', fx: 'Chỉ cần nằm trong túi là thêm 1 chỗ đặt tướng, không phải đeo' }, rr: { name: 'Vương Miện Huyết Ngọc', fx: 'Chỉ cần nằm trong túi là thêm 1 chỗ đặt tướng, không phải đeo' }, ee: { name: 'Vương Miện Hắc Ngọc', fx: 'Chỉ cần nằm trong túi là thêm 1 chỗ đặt tướng, không phải đeo' },
  kn: { name: 'Lưỡi Hái Máu', fx: 'Chí mạng gây gấp 3 thay vì gấp đôi' }, km: { name: 'Kiếm Hút Máu', fx: '12% sát thương gây ra thành máu cho mình, hoặc cho tướng đỡ đòn yếu nhất nếu mình không có máu' },
  cn: { name: 'Cung Xuyên Tim', fx: 'Đòn đánh chí mạng nảy sang 2 quái gần đó, mỗi con 60% sát thương' }, cm: { name: 'Cung Phá Phép', fx: 'Đòn đánh làm quái mất 40% giáp và kháng phép trong 3 giây' },
  gn: { name: 'Găng Ngọc', fx: 'Kỹ năng có 35% gây gấp đôi sát thương, kể cả sát thương chuẩn' }, gm: { name: 'Gậy Tĩnh Điện', fx: 'Quái trong 2,5 ô mất 50% kháng phép' },
  an: { name: 'Áo Lẩn Tránh', fx: 'Né 25% đòn đánh của quái' }, am: { name: 'Giáp Tượng Đá', fx: 'Mỗi quái đang bị chặn cho thêm 12 giáp và 12 kháng phép' },
  dn: { name: 'Găng Khổng Lồ', fx: 'Đòn đánh gây thêm sát thương chuẩn bằng 3% máu hiện tại của quái, trùm 0,6%' }, dm: { name: 'Áo Choàng Sương', fx: 'Quái trong 2 ô đánh chậm hơn 30%' },
  bn: { name: 'Bình Thợ Săn', fx: 'Hạ một quái thì hồi 20% năng lượng' }, bm: { name: 'Chén Thánh', fx: 'Mình và đồng đội trong 2 ô +20% sát thương kỹ năng' },
  nn: { name: 'Găng Quyền Vương', fx: 'Thêm 30% chí mạng' }, nm: { name: 'Bàn Tay Ánh Sáng', fx: '+20% sát thương, 8% sát thương gây ra thành máu như Kiếm Hút Máu' }, mm: { name: 'Vuốt Rồng', fx: 'Hồi 2,5% máu mỗi giây' },
  kk: { name: 'Thần Kiếm', fx: 'Thêm 35% sát thương' }, kc: { name: 'Nỏ Liên Châu', fx: '25% đánh thêm một lần' }, kg: { name: 'Kiếm Phép', fx: 'Đòn đánh gây thêm 30% sát thương phép' },
  ka: { name: 'Rìu Phá Giáp', fx: 'Bỏ qua 60% giáp và kháng phép' }, kd: { name: 'Đao Diệt Khổng Lồ', fx: '+40% sát thương lên trùm và quái tinh nhuệ' }, kb: { name: 'Gươm Chí Mạng', fx: '25% gây sát thương gấp đôi, tính cả kỹ năng' },
  cc: { name: 'Cung Cuồng Phong', fx: 'Mỗi đòn trong trận +3% tốc độ đánh, tối đa 45%' }, cg: { name: 'Roi Sấm', fx: 'Cứ 3 đòn phóng sét vào 3 quái, mỗi con 80% sát thương' }, ca: { name: 'Ống Ngắm Xa', fx: 'Tầm đánh xa thêm 0,8 ô' },
  cd: { name: 'Búa Lan', fx: 'Đòn đánh lan 35% sát thương ra xung quanh' }, cb: { name: 'Ngọc Thời Gian', fx: 'Mỗi đòn tích gấp rưỡi năng lượng' }, gg: { name: 'Mũ Đại Pháp Sư', fx: 'Thêm 50% sát thương kỹ năng' },
  ga: { name: 'Gương Nguyền', fx: 'Quái trúng kỹ năng chịu thêm 25% sát thương trong 3 giây' }, gd: { name: 'Sách Lửa', fx: 'Kỹ năng đốt thêm 40% sát thương trong 3 giây' }, gb: { name: 'Bình Vô Tận', fx: 'Vào trận đầy năng lượng, tung kỹ năng xong giữ lại một phần tư' },
  aa: { name: 'Áo Gai', fx: 'Phản lại 60% sát thương phải chịu' }, ad: { name: 'Khiên Thành Trì', fx: 'Chặn thêm 2 quái' }, ab: { name: 'Trống Hộ Vệ', fx: 'Đồng đội trong 2 ô đánh nhanh hơn 15%' },
  dd: { name: 'Tim Rồng', fx: 'Hồi 4% máu mỗi giây' }, db: { name: 'Bùa Hồi Sinh', fx: 'Không bị choáng. Tướng đỡ đòn hồi sinh một lần mỗi trận' }, bb: { name: 'Đồng Hồ Cát', fx: 'Khi tung kỹ năng, đồng đội trong 2,5 ô được 2 lượt năng lượng' },
};
const mix = (x, y) => PARTS.indexOf(x) <= PARTS.indexOf(y) ? x + y : y + x;

// Mức khó: hp là hệ số máu, atk là sức đánh của quái, elite là cứ mấy quái có một con tinh nhuệ.
for (const k of ['hotinh', 'slime', 'nhon', 'rong', 'xacuop', 'anubis', 'robot', 'thay', 'kraken', 'mecha']) FOES[k].at = 'magic';
for (const f of Object.values(FOES)) f.at ??= 'phys';
const FOEATK = 1.32; // bù phần giáp và kháng phép của tướng đỡ đòn
const MODES = {
  thuong: { name: 'Thường', hp: 1.27, atk: 1.3, elite: 7 },
  kho:    { name: 'Khó', hp: 1.63, atk: 1.6, elite: 5 },
  acmong: { name: 'Ác mộng', hp: 2.08, atk: 2, elite: 4 },
};
const ELITE = { hp: 2.4, atk: 1.6 };

// t: farm (quái rơi tài nguyên), fight, market (đi chợ), boss. m: hệ số máu quái. l: số quái mang tài nguyên, it: trong đó mấy con rơi mảnh trang bị.
// Tên có dấu | thì mỗi ván chọn ngẫu nhiên một trong hai.
// g: [loại quái, số lượng, giãn cách giây]
const ROUNDS = [
  { r: '1-1', w: 'viet', t: 'farm', m: 1, l: 2, it: 1, g: [['tom', 6, 1.4]] },
  { r: '1-2', w: 'viet', t: 'farm', m: 1.1, l: 3, it: 1, g: [['tom', 8, 1], ['matroi', 4, .9]] },
  { r: '1-3', w: 'viet', t: 'farm', m: 1.1, l: 4, it: 2, g: [['matroi', 6, .8], ['tom', 8, .9], ['ruong', 1, 1]] },
  { r: '2-1', w: 'trung', t: 'fight', m: 0.95, g: [['goblin', 16, .75]] },
  { r: '2-2', w: 'trung', t: 'fight', m: .9, g: [['slime', 9, 1], ['goblin', 8, .7]] },
  { r: '2-3', w: 'trung', t: 'fight', m: 1.35, g: [['doi', 12, .6], ['giap', 6, 1.2]] },
  { r: '2-4', w: 'trung', t: 'market' },
  { r: '2-5', w: 'trung', t: 'fight', m: 1.45, g: [['giap', 8, 1.1], ['goblin', 8, .6], ['slime', 6, .8]] },
  { r: '2-6', w: 'trung', t: 'boss', m: 1.5, g: [['goblin', 12, .6], ['giap', 6, 1.1], ['rong|kraken', 1, 1]] },
  { r: '2-7', w: 'trung', t: 'farm', m: 1.8, l: 5, it: 3, g: [['ruong', 4, 1.3], ['hotinh', 1, 1]] },
  { r: '3-1', w: 'samac', t: 'fight', m: 2.7, g: [['bohung', 26, .5]] },
  { r: '3-2', w: 'samac', t: 'fight', m: 2.7, g: [['xuong', 14, .7], ['xacuop', 5, 1.4]] },
  { r: '3-3', w: 'samac', t: 'fight', m: 2.8, g: [['xacuop', 6, 1.3], ['thay', 3, 1.5], ['giap', 9, 1]] },
  { r: '3-4', w: 'samac', t: 'market' },
  { r: '3-5', w: 'samac', t: 'fight', m: 3.2, g: [['bohung', 18, .4], ['thay', 4, 1], ['xuong', 14, .6], ['doi', 10, .4]] },
  { r: '3-6', w: 'samac', t: 'boss', m: 3, g: [['xacuop', 8, 1.2], ['bohung', 16, .45], ['anubis|vuaxuong', 1, 1]] },
  { r: '3-7', w: 'samac', t: 'farm', m: 3.4, l: 7, it: 4, g: [['ruong', 6, 1.2], ['hotinh', 1, 1]] },
  { r: '4-1', w: 'tuonglai', t: 'fight', m: 4.8, g: [['drone', 22, .55], ['khach', 6, .8]] },
  { r: '4-2', w: 'tuonglai', t: 'fight', m: 5.8, g: [['robot', 11, 1.1], ['drone', 10, .5]] },
  { r: '4-3', w: 'tuonglai', t: 'fight', m: 6.2, g: [['khach', 14, .7], ['golem', 4, 1.8], ['thay', 3, 1]] },
  { r: '4-4', w: 'tuonglai', t: 'market' },
  { r: '4-5', w: 'tuonglai', t: 'fight', m: 6.8, g: [['golem', 5, 1.5], ['robot', 10, .8], ['drone', 20, .4]] },
  { r: '4-6', w: 'tuonglai', t: 'boss', m: 5.6, g: [['robot', 8, .9], ['rong|kraken', 1, 2], ['anubis|vuaxuong', 1, 1]] },
  { r: '4-7', w: 'tuonglai', t: 'boss', m: 5.8, g: [['golem', 4, 1.2], ['khach', 10, .7], ['drone', 18, .45], ['mecha', 1, 1]] },
];

// Bảng tỉ lệ ra tướng 1 đến 5 vàng theo cấp do Wasabi đưa. Hàng 9 cộng được 95, hàng 10 được 84, nên dùng làm trọng số rồi chia cho tổng hàng.
const ODDS = { 2: [100,0,0,0,0], 3: [75,25,0,0,0], 4: [55,30,15,0,0], 5: [45,33,20,2,0], 6: [30,40,25,5,0], 7: [16,30,43,10,1], 8: [15,20,32,30,3], 9: [10,17,20,33,15], 10: [5,2,12,40,25] };
const COST_COLOR = ['', '#a9b0bd', '#5fc46a', '#4aa3e8', '#c06cf0', '#ffc83a'];
const RULES = { hp: 20, gold: 8, lvl: 2, income: 5, interestMax: 5, reroll: 2, xpCost: 4, xpGain: 4, bench: 9, items: 3, tools: 3, bossGold: 4, block: [0, 0, 1, 2],
  xpNeed: { 2: 2, 3: 6, 4: 10, 5: 20, 6: 34, 7: 48, 8: 66, 9: 80 }, maxLvl: 10 };

// ---- Ngọc đỏ (r) và ngọc đen (e): ghép với mảnh thường ra ấn của một hệ
const EMBLEM = { r: { k: 'dausi', c: 'xathu', g: 'phapsu', a: 'dodon', d: 'viet', b: 'tuonglai', n: 'cogioi', m: 'thansu' }, e: { k: 'satthu', c: 'samac', g: 'ulinh', a: 'trung', d: 'thuy', b: 'troluc', n: 'longtoc', m: 'phudong' } };
const EMB = {}; // mã món -> hệ
for (const q in EMBLEM) for (const c in EMBLEM[q]) { const t = EMBLEM[q][c]; EMB[c + q] = t; ITEMS[c + q] = { name: 'Ấn ' + TRAITS[t].name, fx: `Người mang được tính thêm hệ ${TRAITS[t].name}` }; }
ITEMS.ne.fx = 'Người mang được hệ Long tộc: đòn đánh đốt quái, gây thêm 80% sát thương chuẩn trong 3 giây'; ITEMS.me.fx = 'Người mang được hệ Phù Đổng: cứ 4 giây trong trận +6% sát thương, tối đa +60%';
// Mã ấn cũ, giữ lại để bản lưu trước còn dùng được
const EMBS = Object.keys(EMB); EMB.xt = 'thansu'; EMB.xc = 'cogioi'; for (const k of ['xt', 'xc']) ITEMS[k] = { name: 'Ấn ' + TRAITS[EMB[k]].name, fx: `Người mang được tính thêm hệ ${TRAITS[EMB[k]].name}`, rare: 1 };
const SLOT = ['re', 'rr', 'ee'];

// ---- Lõi nâng cấp: t bậc (1 bạc, 2 vàng, 3 đa sắc), eco lõi kinh tế, now nhận ngay, fx hiệu ứng cả ván
const AUG_ROUNDS = ['2-2', '3-2', '4-2'], TIER = ['', { name: 'Bạc', color: '#c3cbdd' }, { name: 'Vàng', color: '#f2c14e' }, { name: 'Đa sắc', color: '#d58cff' }];
const AUGS = {
  tuivang:  { t: 1, eco: 1, name: 'Túi vàng', desc: 'Nhận ngay 12 vàng', ic: 'gold', now: [['gold', 12]] },
  sachvo:   { t: 1, eco: 1, name: 'Sách vỡ lòng', desc: 'Nhận ngay 12 kinh nghiệm', ic: 'xp', now: [['xp', 12]] },
  haimanh:  { t: 1, name: 'Hòm mảnh', desc: 'Nhận 2 mảnh trang bị', ic: 'a', now: [['part'], ['part']] },
  nhe:      { t: 1, name: 'Nhịp tay nhanh', desc: 'Toàn đội +10% tốc độ đánh', ic: 'c', fx: { as: .1 } },
  mai:      { t: 1, name: 'Đá mài', desc: 'Toàn đội +10% sát thương', ic: 'k', fx: { dmg: .1 } },
  dayda:    { t: 1, name: 'Da dày', desc: 'Tướng đỡ đòn +25% máu', ic: 'd', fx: { hp: .25 } },
  somem:    { t: 1, name: 'Phép sơ cấp', desc: 'Toàn đội +15% sát thương kỹ năng', ic: 'g', fx: { ap: .15 } },
  vaxay:    { t: 1, name: 'Thợ xây', desc: 'Thành hồi 5 máu', ic: 'trung', now: [['heal', 5]] },
  vebac:    { t: 1, eco: 1, name: 'Vé bạc', desc: 'Mỗi vòng được 1 lượt đổi tướng miễn phí', ic: 'free', fx: { roll: 1 } },
  vienbinh: { t: 1, name: 'Viện binh', desc: 'Nhận 1 tướng 2 vàng và 1 tướng 3 vàng', ic: 'dausi', now: [['cost', 2], ['cost', 3]] },
  ruongvang:{ t: 2, eco: 1, name: 'Rương vàng', desc: 'Nhận ngay 22 vàng', ic: 'gold', now: [['gold', 22]] },
  rensan:   { t: 2, name: 'Hàng rèn sẵn', desc: 'Nhận 1 trang bị hoàn chỉnh và 1 mảnh', ic: 'ka', now: [['full'], ['part']] },
  ngocquy:  { t: 2, name: 'Ngọc thô', desc: 'Nhận 1 viên ngọc đỏ hoặc đen và 1 mảnh', ic: 'r', now: [['gem'], ['part']] },
  huyhieu:  { t: 2, name: 'Huy hiệu', desc: 'Nhận 1 ấn của hệ bạn đang dùng và 1 tướng của hệ đó', ic: 'longtoc', now: [['crest']] },
  cuong:    { t: 2, name: 'Cuồng chiến', desc: 'Toàn đội +20% tốc độ đánh', ic: 'cc', fx: { as: .2 } },
  daidao:   { t: 2, name: 'Đại đao', desc: 'Toàn đội +20% sát thương', ic: 'kk', fx: { dmg: .2 } },
  thanhdong:{ t: 2, name: 'Thành đồng', desc: 'Tướng đỡ đòn +40% máu và hồi 2% máu mỗi giây', ic: 'ad', fx: { hp: .4, regen: .02 } },
  tinhthuc: { t: 2, name: 'Tỉnh thức', desc: 'Sau 15 giây trong trận, toàn đội +40% sát thương', ic: 'cb', fx: { late: .4 } },
  thuongmai:{ t: 2, eco: 1, name: 'Khu buôn bán', desc: 'Mỗi vòng được 2 lượt đổi tướng miễn phí', ic: 'free', fx: { roll: 2 } },
  quy:      { t: 2, eco: 1, name: 'Quỹ đầu tư', desc: 'Nhận 8 vàng, lợi tức tối đa tăng lên 7', ic: 'gold', now: [['gold', 8]], fx: { interest: 2 } },
  chienloi: { t: 2, eco: 1, name: 'Chiến lợi phẩm', desc: 'Hạ quái tinh nhuệ được 1 vàng, hạ trùm được thêm 1 mảnh', ic: 'samac', fx: { loot: 1 } },
  phepdoi:  { t: 2, name: 'Phép dội', desc: 'Kỹ năng có 25% được tung lại lần nữa', ic: 'bb', fx: { echo: .25 } },
  bayBang:  { t: 2, name: 'Bẫy băng', desc: 'Mọi quái đi chậm hơn 12%', ic: 'thuy', fx: { slow: .12 } },
  doihinh:  { t: 3, name: 'Đội hình mở rộng', desc: 'Thêm 1 chỗ đặt tướng và 8 vàng', ic: 're', now: [['gold', 8]], fx: { slot: 1 } },
  khobau:   { t: 3, name: 'Kho báu', desc: 'Nhận 3 trang bị hoàn chỉnh', ic: 'kd', now: [['full'], ['full'], ['full']] },
  quyphong: { t: 3, eco: 1, name: 'Quỹ phòng hộ', desc: 'Nhận 30 vàng, lợi tức tối đa tăng lên 10', ic: 'gold', now: [['gold', 30]], fx: { interest: 5 } },
  hocgia:   { t: 3, eco: 1, name: 'Học giả', desc: 'Nhận 16 kinh nghiệm và thêm 4 mỗi vòng', ic: 'xp', now: [['xp', 16]], fx: { xp: 4 } },
  huyenthoai:{ t: 3, name: 'Cặp đôi huyền thoại', desc: 'Nhận 1 tướng 5 vàng, 1 tướng 4 vàng và 6 vàng', ic: 'phudong', now: [['cost', 5], ['cost', 4], ['gold', 6]] },
  thanluc:  { t: 3, name: 'Thần lực', desc: 'Toàn đội +38% sát thương', ic: 'kk', fx: { dmg: .38 } },
  baophep:  { t: 3, name: 'Bão kỹ năng', desc: 'Toàn đội +45% sát thương kỹ năng, tích năng lượng nhanh hơn 25%', ic: 'gg', fx: { ap: .45, mana: .25 } },
  tinhnhue: { t: 3, name: 'Quân tinh nhuệ', desc: 'Nhận 1 tướng 3 vàng đã lên 2 sao', ic: 'nhatthan', now: [['up', 3], ['gold', 8]] },
  vuongtoc: { t: 3, name: 'Song ngọc', desc: 'Nhận 1 ngọc đỏ và 1 ngọc đen', ic: 'e', now: [['item', 'r'], ['item', 'e']] },
  battu:    { t: 3, name: 'Tường bất tử', desc: 'Tướng đỡ đòn +75% máu và hồi 3% máu mỗi giây', ic: 'aa', fx: { hp: .75, regen: .03 } },
  vedasac:  { t: 3, eco: 1, name: 'Vé đa sắc', desc: 'Mỗi lần đổi tướng có 40% không tốn vàng', ic: 'free', fx: { luck: .4 } },
  thoigian: { t: 3, name: 'Ngưng thời gian', desc: 'Mọi quái đi chậm hơn 20%', ic: 'cb', fx: { slow: .2 } },
};
AUGS.tinhnhue.desc += ' và 8 vàng';
// Lõi tướng: tặng bản sao và đổi hẳn kỹ năng của một tướng. [tướng, bậc, số bản sao, tên lõi, kỹ năng mới, loại sát thương, mô tả]
for (const [hero, t, n, name, skill, sk, d] of [
  ['hiepsi', 1, 3, 'Lời thề hộ vệ', 'Thề bảo hộ', 'phys', 'Mọi tướng đỡ đòn trong 3 ô được khiên bằng 35% máu tối đa của Hiệp Sĩ, quái trong tầm chịu 150% sát thương vật lý'],
  ['nothan', 1, 3, 'Nỏ mười mũi', 'Mười mũi liên hoàn', 'phys', 'Trút 10 mũi tên vào một mục tiêu, mỗi mũi 130% sát thương vật lý'],
  ['bongma', 1, 3, 'Tiếng hú đêm khuya', 'Dọa vỡ mật', 'magic', 'Quái trong tầm chịu 160% sát thương phép và chạy lùi 1 ô, trùm lùi ít hơn'],
  ['daotac', 1, 3, 'Trộm chuyên nghiệp', 'Khoắng túi', 'true', 'Gây 260% sát thương chuẩn lên mục tiêu và luôn cướp 1 vàng, tối đa 4 mỗi trận'],
  ['cuagiap', 1, 3, 'Mai cua khổng lồ', 'Thu mình', 'phys', 'Hồi 30% máu và gây 200% sát thương vật lý lên mọi quái trong tầm'],
  ['tesla', 2, 2, 'Nhà máy bão', 'Bão từ', 'magic', 'Mọi quái trong 1,8 ô quanh mục tiêu chịu 260% sát thương phép và bị choáng 0,8 giây'],
  ['nutuong', 2, 2, 'Song kiếm Mê Linh', 'Song kiếm', 'phys', 'Chém một mục tiêu 750% sát thương vật lý. Hạ được thì cả đội đánh nhanh hơn 35% trong 4 giây'],
  ['cuongthi', 2, 2, 'Dịch cương thi', 'Lây nhiễm', 'true', 'Mọi quái trong tầm chịu 170% sát thương chuẩn, Cương Thi hồi 40% máu'],
  ['x9', 2, 2, 'Đạn nổ X-9', 'Đạn nổ', 'phys', 'Bắn đạn nổ vào mục tiêu, gây 360% sát thương vật lý trong 1,6 ô'],
  ['thachsanh', 2, 2, 'Cung vàng', 'Tên vàng', 'phys', 'Bắn tên vàng xuyên cả bản đồ, gây 380% sát thương vật lý và hồi 15% máu'],
  ['ninja', 2, 2, 'Ảnh phân thân', 'Ám sát', 'true', 'Lướt tới chém 3 quái nhiều máu nhất bản đồ, mỗi con 330% sát thương chuẩn'],
  ['rongcon', 3, 1, 'Thần long thức tỉnh', 'Lửa trời', 'magic', 'Phun lửa khắp bản đồ, mọi quái chịu 280% sát thương phép'],
  ['khien', 3, 1, 'Pháo đài di động', 'Đại pháo', 'magic', 'Mọi tướng đỡ đòn được khiên 25% máu của T-1, quái trong 2,5 ô chịu 420% sát thương phép'],
  ['bocap', 3, 1, 'Vũ điệu độc', 'Mưa nọc', 'true', 'Mọi quái trong 3 ô trúng độc 600% sát thương chuẩn trong 3 giây và chịu thêm 25% sát thương'],
  ['giong', 3, 1, 'Roi sắt Phù Đổng', 'Quật roi sắt', 'true', 'Quật một mục tiêu 900% sát thương chuẩn, quái trong 1,2 ô quanh đó chịu 300%'],
]) AUGS['h_' + hero] = { t, hero, name, skill, sk, d, desc: `Nhận ${n} ${HEROES[hero].name}. Kỹ năng đổi thành ${skill}: ${d}`, now: Array(n).fill(['hero', hero]) };
const STREAK = [0, 0, 1, 1, 2, 3]; // vàng thưởng theo số vòng liền không mất máu, từ 5 vòng trở lên là 3

// Bậc của ba lần chọn lõi, theo trọng số
const TIER_SEQ = [[[1,1,2],25],[[1,2,2],15],[[2,1,2],12],[[2,2,2],10],[[1,1,3],6],[[2,1,1],5],[[3,1,2],5],[[1,2,3],4],[[3,2,2],4],[[2,2,3],3],[[1,3,1],3],[[2,3,2],3],[[2,1,3],2],[[3,3,3],2],[[3,1,3],1],[[1,3,3],1]];

// ---- Kỳ ngộ: bốc ngẫu nhiên một cái trước khi vào ván
const ENCOUNTERS = {
  hai:     { name: 'Bạn đồng hành', desc: 'Bắt đầu với 1 tướng 2 vàng', ic: 'dausi', now: [['cost', 2]] },
  ba:      { name: 'Cao thủ ghé qua', desc: 'Bắt đầu với 1 tướng 3 vàng', ic: 'xathu', now: [['cost', 3]] },
  namlinh: { name: 'Tân binh nhập ngũ', desc: 'Bắt đầu với 5 tướng 1 vàng ngẫu nhiên', ic: 'dodon', now: [['cost', 1], ['cost', 1], ['cost', 1], ['cost', 1], ['cost', 1]] },
  saosang: { name: 'Sao sáng', desc: 'Bắt đầu với 1 tướng 1 vàng đã lên 2 sao', ic: 'nhatthan', now: [['up', 1]] },
  rensan:  { name: 'Lò rèn mở cửa', desc: 'Bắt đầu với 2 trang bị hoàn chỉnh', ic: 'ka', now: [['full'], ['full']] },
  hommanh: { name: 'Hòm đồ cũ', desc: 'Bắt đầu với 3 mảnh trang bị', ic: 'a', now: [['part'], ['part'], ['part']] },
  hoian:   { name: 'Hội ấn', desc: 'Bắt đầu với 3 ấn ngẫu nhiên', ic: 'thansu', now: [['emblem'], ['emblem'], ['emblem']] },
  ngoc:    { name: 'Ngọc rơi', desc: 'Bắt đầu với 1 viên ngọc đỏ hoặc đen', ic: 'r', now: [['gem']] },
  phucap:  { name: 'Phụ cấp vàng', desc: 'Đầu mỗi giai đoạn nhận 5 đến 10 vàng', ic: 'gold' },
  vedoi:   { name: 'Vé đổi tướng', desc: 'Đầu mỗi giai đoạn nhận 5 lượt đổi miễn phí', ic: 'free' },
  recap:   { name: 'Học phí giảm', desc: 'Mỗi cấp cần ít hơn 2 kinh nghiệm', ic: 'xp' },
  modau:   { name: 'Mở màn đa sắc', desc: 'Lõi nâng cấp đầu tiên là bậc Đa sắc', ic: 'phapsu', tiers: [3, 0, 0] },
  ketthuc: { name: 'Kết màn đa sắc', desc: 'Lõi nâng cấp cuối cùng là bậc Đa sắc', ic: 'phapsu', tiers: [0, 0, 3] },
  tiecvang:{ name: 'Tiệc vàng', desc: 'Cả ba lõi nâng cấp đều là bậc Vàng', ic: 'viet', tiers: [2, 2, 2] },
  dasac:   { name: 'Đại tiệc đa sắc', desc: 'Cả ba lõi nâng cấp đều là bậc Đa sắc', ic: 'gg', tiers: [3, 3, 3] },
  trinhsat:{ name: 'Trinh sát', desc: 'Mỗi lõi được đổi thêm 1 lần', ic: 'ca' },
};

// ---- Trang bị đề xuất cho từng tướng, chọn theo kết quả đo từng món bằng mô phỏng
const REC = Object.fromEntries(Object.entries({ hiepsi: 'ad am dd', tuongda: 'aa ad mm', cuagiap: 'aa mm am', cuongthi: 'ad am dd', thachsanh: 'cb km dd', kimquy: 'ad dd mm', khien: 'dd am dm', titan: 'dd mm am', nothan: 'cg cc kk', tute: 'cb gg cg', bongma: 'cg cc kk', thomo: 'cc kk cd', daotac: 'cg cd kk', tesla: 'gn gg gb', thaylang: 'cb gb bb', thosan: 'cg cc gb', bang: 'cb gb gg', ech: 'cg cc dn', nutuong: 'cc gb cb', tienca: 'cb bb gb', yta: 'cb gb cc', x9: 'gg kk gn', cungxuong: 'cg kk dn', ninja: 'cb kk gg', bastet: 'cd cg cc', phuthuy: 'gn gg gb', nguphu: 'cd cg kk', rongcon: 'dn gn gg', kysi: 'gn gg kk', kiemsi: 'cb cc gg', auco: 'cg dn cb', thiensu: 'gb cg dn', camap: 'dn kk gn', bocap: 'gb cc gg', thuytinh: 'cb gb gg', tuthan: 'gg cb kk', giong: 'gg kk cb', hientri: 'gg gn kk', ra: 'gg gn kk', laclong: 'gb gg cc' }).map(([k, v]) => [k, v.split(' ')]));

// ---- Chế độ vô tận sau 4-7: mỗi giai đoạn 7 vòng như cũ, quái mạnh dần và có biến dị
const LAST = ROUNDS.length, GROW = 1.5;
const MUTS = {
  nhanh: { name: 'Thần tốc', desc: 'quái đi nhanh hơn 20%', f: e => ({ spd: e.spd*1.2 }) },
  giap:  { name: 'Da sắt', desc: 'quái +50 giáp', f: e => ({ armor: e.armor + 50 }) },
  khang: { name: 'Kháng ma', desc: 'quái +50 kháng phép', f: e => ({ mr: e.mr + 50 }) },
  tai:   { name: 'Tái sinh', desc: 'quái tự hồi 1,2% máu mỗi giây, trùm 0,3%', f: e => ({ regen: (e.regen||0) + (e.boss ? .003 : .012) }) },
  khien: { name: 'Hào quang', desc: 'quái có thêm khiên bằng 25% máu', f: e => ({ shield: (e.shield||0) + .25 }) },
  cuong: { name: 'Khát máu', desc: 'quái đánh đau hơn 35%', f: e => ({ atk: e.atk*1.35 }) },
  dong:  { name: 'Đàn đông', desc: 'quái thường đông hơn 30%', f: () => ({}) },
};
// Mẫu vòng: [loại, độ trâu ở giai đoạn 4, các mẫu quái để bốc]
const ENDLESS = [
  ['fight', 4.6, [[['drone', 24, .5], ['khach', 8, .8]], [['bohung', 34, .4], ['doi', 14, .5]], [['slime', 14, .8], ['goblin', 16, .5]]]],
  ['fight', 5.4, [[['robot', 12, 1], ['drone', 12, .5]], [['xuong', 20, .6], ['thay', 4, 1.2]], [['giap', 16, .8], ['matroi', 18, .5]]]],
  ['fight', 5.8, [[['khach', 14, .7], ['golem', 5, 1.6]], [['xacuop', 12, 1], ['thay', 4, 1], ['doi', 14, .4]], [['golem', 4, 1.6], ['slime', 12, .8]]]],
  ['market'],
  ['fight', 6.2, [[['golem', 6, 1.4], ['robot', 10, .8], ['drone', 18, .4]], [['xuong', 18, .5], ['khach', 12, .6], ['thay', 5, 1]], [['robot', 10, .8], ['xacuop', 10, .9], ['matroi', 20, .4]]]],
  ['boss', 5.2, [[['robot', 8, .9], ['rong', 1, 2], ['anubis', 1, 1]], [['xuong', 12, .6], ['kraken', 1, 2], ['vuaxuong', 1, 1]], [['golem', 4, 1.2], ['khach', 8, .7], ['mecha', 1, 1]]]],
  ['farm', 4.6, [[['ruong', 8, 1], ['hotinh', 2, 2]]]],
];
