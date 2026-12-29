// Sổ tay trong game: luật chơi và danh sách tướng, hệ, trang bị, lõi, quái. Số liệu đọc thẳng từ data/.

const HANDBOOK = {
  'Cách chơi': rulesPage,
  Tướng: heroesPage,
  Hệ: traitsPage,
  'Trang bị': itemsPage,
  Lõi: augsPage,
  Quái: foesPage,
};

function openHandbook() {
  const tabs = Object.keys(HANDBOOK).map(k => `<button class="tab" data-page="${k}">${k}</button>`);
  openModal(
    `<h2>Sổ tay</h2><div class="tabs">${tabs.join('')}</div><div id="page"></div><button class="btn go close" id="close">Đóng</button>`,
  );
  const tabBar = $('card').querySelector('.tabs');
  const open = name => {
    $('page').innerHTML = HANDBOOK[name]();
    $('card').scrollTop = 0;
    for (const b of tabBar.children) b.setAttribute('aria-pressed', b.dataset.page === name);
  };
  tabBar.onclick = e => {
    const b = e.target.closest('[data-page]');
    if (b) open(b.dataset.page);
  };
  open('Cách chơi');
  $('close').onclick = closeModal;
}

// ---- khung chung
const entry = (color, image, name, text) =>
  `<div style="--c:${color}">${image}<span><b>${name}</b><small>${text}</small></span></div>`;
const list = entries => `<div class="list">${entries.join('')}</div>`;
const table = rows =>
  `<div class="scroll"><table>${rows.map(cells => `<tr>${cells.join('')}</tr>`).join('')}</table></div>`;

// ---- từng trang
function rulesPage() {
  const levels = Object.keys(ODDS).map(level => [
    `<th>${level}</th>`,
    ...oddsAt(level).map(v => `<td>${v}%</td>`),
  ]);
  const costs = COST_COLOR.slice(1).map((c, i) => `<th style="color:${c}">${i + 1} vàng</th>`);
  const mutants = Object.values(MUTS).map(m => `<p>${m.name}: ${m.desc}.</p>`);
  return `<h3>Cơ bản</h3><p>Mua tướng trong cửa hàng, kéo lên ô trống cạnh đường rồi bấm Đánh. Tướng đỡ đòn (có máu) thì đặt ngay trên đường để chặn quái, gục thì vòng sau hồi lại. Quái bay đi qua đầu tướng đỡ đòn. Tướng tự đánh, đầy thanh xanh thì tung kỹ năng. Quái chạm thành thì thành mất máu.</p>
  <p>Ba tướng giống nhau cùng sao tự ghép thành một tướng mạnh hơn. Cuối mỗi vòng đánh, cứ 10 vàng đang giữ được 1 vàng lợi tức, tối đa 5. Lên cấp để đặt thêm tướng, cao nhất là cấp 10.</p>
  <h3>Ba loại sát thương</h3><p>Sát thương ${damageLabel('phys')} bị giáp cản, sát thương ${damageLabel('magic')} bị kháng phép cản, còn sát thương ${damageLabel('true')} không gì cản được nhưng không gây gấp đôi. Mỗi tướng ghi rõ đòn đánh và kỹ năng thuộc loại nào. Quái cũng có con đánh vật lý, con đánh phép, nên chọn tướng đỡ đòn có giáp hoặc kháng phép hợp với vòng sắp tới.</p>
  <h3>Chọn mục tiêu</h3><p>Chạm một tướng rồi chọn đánh con đầu, con cuối, con trâu nhất hoặc con yếu nhất trong tầm. Đổi được cả khi đang đánh.</p>
  <h3>Chuỗi thắng</h3><p>Các vòng đánh và vòng trùm liền nhau mà thành không mất máu tạo thành chuỗi: 2 hoặc 3 vòng thêm 1 vàng mỗi vòng, 4 vòng thêm 2, từ 5 vòng thêm 3. Mất máu là chuỗi về 0. Vòng farm không cộng chuỗi nhưng mất máu ở đó vẫn đứt.</p>
  <p>Nút biểu đồ ở thanh trên (phím T) mở bảng thống kê sát thương, chống chịu và hồi phục của từng tướng. Số liệu tính lại từ đầu mỗi khi bấm Đánh.</p>
  <h3>Giá tướng</h3><p>Tướng giá từ 1 đến 5 vàng, càng đắt càng mạnh. Cấp càng cao càng dễ gặp tướng đắt.</p>
  ${table([['<th>Cấp</th>', ...costs], ...levels])}
  <h3>Bể tướng</h3><p>Mỗi tướng chỉ có một số bản nhất định trong bể. Mua hoặc nhận tướng thì bể vơi đi nên tướng đó khó ra hơn, bán thì trả lại bể. Tướng đã lên 3 sao thì không ra nữa. Chạm vào một tướng để xem trong bể còn mấy bản.</p>
  ${table([
    ['<th>Giá</th>', ...costs],
    ['<th>Số bản mỗi tướng</th>', ...RULES.pool.slice(1).map(n => `<td>${n}</td>`)],
  ])}
  <h3>Các vòng</h3><p>1-1 đến 1-3 là quái farm. Giai đoạn 2, 3, 4 có bảy vòng: đánh ở vòng 1, 2, 3, 5, 6, đi chợ ở vòng 4, vòng thưởng ở vòng 7. Ở 1-1 đến 1-3 và vòng 7, quái mang túi sáng gục xuống sẽ rơi quả cầu: vàng là tiền, xanh là tướng, tím là trang bị, lục là máy sao chép. Rê chuột (hoặc chạm) tới quả cầu để nhặt. Hết quái mà còn quả cầu thì có 15 giây để nhặt, quá giờ thì tự nhặt. Trùm ở vòng 6. Riêng 4-7 là trùm cuối. Mỗi giai đoạn bốc ngẫu nhiên một bản đồ, mũi tên chạy trên đường cho biết quái đi hướng nào. Có bản đồ quái ra từ hai phía, đi vòng qua ngã tư hai lần hoặc chui ra từ cổng dịch chuyển. Quái viền đỏ đội vương miện là quái tinh nhuệ, trâu hơn và lọt vào mất gấp đôi máu.</p>
  <h3>Chế độ vô tận</h3><p>Thắng 4-7 thì được chơi tiếp với đội hình đang có, thành hồi đầy máu. Mỗi giai đoạn vẫn có bảy vòng. Trước vòng đầu tiên bạn chọn một trong ba cửa, mỗi cửa cho xem trước bản đồ, biến dị, trùm và phần quà. ${DOORS.map(d => `${d.name}: ${d.desc.toLowerCase()}, ${d.muts} biến dị`).join('. ')}. Từ giai đoạn 8 mỗi cửa thêm một biến dị. Quà càng lớn khi cửa càng khó, nhận khi vượt vòng trùm.</p><p>Vòng 6 gặp một trong sáu trùm chỉ có ở vô tận, mỗi con phải đánh một cách, xem mục Quái. Từ giai đoạn 8 trùm dẫn theo trùm cũ. Mỗi vòng thứ 2 của giai đoạn được chọn thêm một lõi. Trận nào quá 90 giây thì quái nổi điên: hết bị làm chậm, choáng, đẩy lùi và đánh càng lúc càng đau. Kỷ lục lưu riêng cho từng mức khó.</p>${mutants.join('')}`;
}

function heroesPage() {
  const heroes = Object.entries(HEROES).map(([k, h]) => {
    const traits = h.tr.map(t => TRAITS[t].name).join(' · ');
    const text = `${traits}. ${h.skill}: ${h.desc}`;
    return entry(WORLDS[h.world].color, img(URLS[k]), `${h.name}, ${h.cost} vàng`, text);
  });
  return `<h3>Tướng</h3>${list(heroes)}`;
}

function traitsPage() {
  const traits = Object.values(TRAITS).map(({ name, color, solo, buff, steps }) => {
    const text = solo ? buff[0] : buff.map((b, i) => `(${steps[i]}) ${b}`).join('. ');
    return `<p><span style="color:${color}">${name}:</span> ${text}.</p>`;
  });
  return `<h3>Hệ</h3><p>Chỉ tính tướng khác nhau đang ở trên bàn.</p>${traits.join('')}`;
}

function itemsPage() {
  const cell = (tag, id) => `<${tag}>${img(ICOURL[id], ITEMS[id].name)}</${tag}>`;
  const parts = [...PARTS];
  const recipes = [
    ['<th></th>', ...parts.map(c => cell('th', c))],
    ...parts.map(a => [cell('th', a), ...parts.map(b => cell('td', mix(a, b)))]),
  ];
  const items = Object.entries(ITEMS).map(([id, item]) =>
    entry(id.length > 1 ? '#f2c14e' : '#a9b0bd', bigIcon(ICOURL[id]), item.name, itemNote(id, item)),
  );
  return `<h3>Trang bị</h3><p>Mảnh trang bị chỉ có ở vòng thưởng, phiên chợ, lõi nâng cấp và kỳ ngộ. Vòng đánh thường và vòng trùm không rơi trang bị. Hai mảnh ghép thành một món hoàn chỉnh, ghép trong túi hoặc ngay trên người tướng. Mỗi tướng mang tối đa 3 món. Muốn tháo phải dùng kìm, còn bán tướng thì đồ tự về túi.</p><p>Chạm một tướng để xem ba món đề xuất. Viền vàng là món có sẵn trong túi, viền xanh là ghép được ngay. Chọn một món trong túi thì tướng hợp với món đó có mũi tên xanh.</p><p>Ngọc đỏ và ngọc đen hiếm hơn: mỗi mảnh ở vòng thưởng và phiên chợ có 10% là ngọc, ngoài ra không nơi nào có. Ghép ngọc với mảnh thường ra ấn, người mang ấn được tính thêm hệ đó. Ghép hai viên ngọc với nhau ra vương miện. Vương miện chỉ cần nằm trong túi là thêm 1 chỗ đặt tướng, không phải đeo.</p><p>Máy sao chép nằm trong túi, dùng lên một tướng thì nhận thêm một bản 1 sao của tướng đó. Máy nhỏ chép được tướng 1 đến 3 vàng, máy lớn chép được mọi tướng. Hồ Tinh Chín Đuôi ở vòng thưởng luôn mang một máy, phiên chợ luôn có một tướng kèm máy, máy lớn chỉ có từ giai đoạn 3.</p>
  ${table(recipes)}
  ${list(items)}`;
}

function itemNote(id, { rare, fx, stat }) {
  if (rare) return `Chỉ có từ lõi và kỳ ngộ. ${fx}.`;
  if (id.length > 1) return `${ITEMS[id[0]].name} + ${ITEMS[id[1]].name}. ${fx}.`;
  return `${capital(stat)}.`;
}

function augsPage() {
  const augs = Object.values(AUGS).map(a =>
    entry(TIER[a.t].color, bigIcon(augIcon(a)), a.name, `${a.desc}.`),
  );
  const encounters = Object.values(ENCOUNTERS).map(e =>
    entry('#f2c14e', bigIcon(ICOURL[e.ic]), e.name, `${e.desc}.`),
  );
  return `<h3>Lõi nâng cấp</h3><p>Trước vòng 2-2, 3-2 và 4-2 (vài kỳ ngộ đổi lịch này) bạn được chọn 1 trong 3 lõi. Mỗi lõi đổi được một lần. Lõi tướng tặng thêm tướng và đổi hẳn kỹ năng của tướng đó, mỗi ván chỉ chọn được một lõi tướng. Bậc Bạc, Vàng hay Đa sắc do ván đấu quyết định.</p>
  ${list(augs)}
  <h3>Kỳ ngộ</h3><p>Mỗi ván mới bốc ngẫu nhiên một kỳ ngộ trước khi bắt đầu.</p>
  ${list(encounters)}`;
}

function foesPage() {
  const foes = Object.entries(FOES).map(([k, f]) => {
    const text = [
      f.boss ? (k in DOOR_BOSSES ? 'Trùm vô tận' : 'Trùm') : 'Quái',
      f.atk && `đòn ${damageLabel(f.at)}`,
      `giáp ${f.armor}`,
      `kháng phép ${f.mr}`,
      f.leak && `lọt vào mất ${f.leak} máu`,
    ].filter(Boolean);
    const note = (f.note ? `. ${capital(f.note)}` : '') + (f.tip ? `. Mẹo: ${f.tip}` : '');
    return entry(WORLDS[f.w].color, img(URLS[k]), f.name, `${text.join(', ')}${note}.`);
  });
  return `<h3>Quái</h3>${list(foes)}`;
}
