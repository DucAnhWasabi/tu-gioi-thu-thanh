// Tạo docs/nhan-vat.md: mỗi nhân vật một dòng, nối tệp hình với dữ liệu và code kỹ năng.
//   node tools/build-docs.js
// Báo lỗi nếu có tướng, quái thiếu hình hoặc hình thừa không ai dùng.
const fs = require('fs'), path = require('path');
const { ROOT, read, load } = require('./lib');
const { HEROES, FOES, TRAITS, AUGS, DMG } = load(['js/data.js'], ['HEROES', 'FOES', 'TRAITS', 'AUGS', 'DMG']);

const lines = { data: read('js/data.js').split('\n'), sim: read('js/sim.js').split('\n') };
const lineOf = (file, re, from = 0) => {
  const i = lines[file].findIndex((l, n) => n >= from && re.test(l));
  if (i < 0) throw new Error(`Không tìm thấy ${re} trong js/${file}.js`);
  return i + 1;
};
const link = (text, file, line) => `[${text}](../js/${file}.js#L${line})`;
const num = n => String(n).replace('.', ',');

for (const [dir, table] of [['heroes', HEROES], ['monsters', FOES]]) {
  const files = fs.readdirSync(path.join(ROOT, 'assets', dir)).map(f => f.replace('.png', ''));
  const missing = Object.keys(table).filter(k => !files.includes(k)), extra = files.filter(k => !(k in table));
  if (missing.length || extra.length) throw new Error(`assets/${dir}: thiếu [${missing}], thừa [${extra}]`);
}

const castAt = lineOf('sim', /^  cast\(/), cast2At = lineOf('sim', /^  cast2\(/), foesAt = lineOf('data', /^const FOES/);
const heroRow = ([id, h]) => {
  const skill = link(h.skill, 'sim', lineOf('sim', new RegExp(`u\\.k === '${id}'`), castAt));
  const up = AUGS['h_' + id];
  const core = up ? '<br>Khi có lõi: ' + link(up.skill, 'sim', lineOf('sim', new RegExp(`\\bk === '${id}'`), cast2At)) : '';
  const stats = [`${h.dmg} ${DMG[h.type].name}`, `${num(h.cd)} giây mỗi đòn`, `tầm ${num(h.range)}`, h.hp && `${h.hp} máu`].filter(Boolean).join(', ');
  return `| <img src="../assets/heroes/${id}.png" width="72"> | **${h.name}**<br>\`${id}\` | ${h.tr.map(t => TRAITS[t].name).join(', ')} | ` +
    `${link(stats, 'data', lineOf('data', new RegExp(`^  ${id}\\s*:`)))} | ${skill}: ${h.desc}${core} |`;
};
const foeRow = ([id, f]) =>
  `| <img src="../assets/monsters/${id}.png" width="72"> | **${f.name}**${f.boss ? ' (trùm)' : ''}<br>\`${id}\` | ` +
  `${link(`${f.hp} máu, tốc độ ${num(f.spd)}, giáp ${f.armor}, kháng phép ${f.mr}`, 'data', lineOf('data', new RegExp(`^  ${id}\\s*:`), foesAt))} | ${f.note || ''} |`;

const out = ['# Nhân vật: từ hình tới code', '',
  'Tên tệp hình trùng với id trong `js/data.js`. Bấm vào chỉ số để mở dữ liệu, bấm vào tên kỹ năng để mở đoạn code xử lý kỹ năng đó.', '',
  '_Trang này do `node tools/build-docs.js` tạo ra, đừng sửa tay._', '', '## Tướng'];
for (let cost = 1; cost <= 5; cost++) out.push('', `### ${cost} vàng`, '', '| Hình | Tướng | Hệ | Chỉ số | Kỹ năng |', '| --- | --- | --- | --- | --- |', ...Object.entries(HEROES).filter(([, h]) => h.cost === cost).map(heroRow));
out.push('', '## Quái', '', '| Hình | Quái | Chỉ số | Đặc điểm |', '| --- | --- | --- | --- |', ...Object.entries(FOES).map(foeRow), '');
fs.writeFileSync(path.join(ROOT, 'docs/nhan-vat.md'), out.join('\n'));
console.log(`Đã tạo docs/nhan-vat.md: ${Object.keys(HEROES).length} tướng, ${Object.keys(FOES).length} quái`);
