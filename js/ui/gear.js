// Cột bên trái bản đồ: những tướng đang mang trang bị và các món của từng tướng.

let lastGear = '';

function drawGear() {
  const units = game.units
    .filter(u => u.it.length)
    .sort((a, b) => (a.b >= 0) - (b.b >= 0) || b.it.length - a.it.length || a.id - b.id);
  const html = units.map(gearCard).join('');
  if (html === lastGear) return;
  lastGear = html;
  $('gear').innerHTML = html;
}

function gearCard(u) {
  const { name } = HEROES[u.k];
  const items = u.it.map(x => ITEMS[x].name).join(', ');
  const mark = `${u === selected ? 'sel' : ''} ${u.b >= 0 ? 'wait' : ''}`;
  const where = u.b >= 0 ? ' (hàng chờ)' : '';
  return `<button data-u="${u.id}" class="${mark}" title="${name}${where}: ${items}" aria-label="${name}${where} đang mang ${items}">${pic(URLS[u.k])}<span class="stars">${stars(u.star)}</span><i>${u.it.map(x => pic(ICOURL[x])).join('')}</i></button>`;
}

// Tướng ở ô dưới con trỏ trong cột này
function gearUnit(el) {
  const id = el?.closest?.('[data-u]')?.dataset.u;
  return id && game.units.find(u => u.id === +id);
}

// Chạm một tướng trong cột: đeo món đang chọn, hoặc chọn tướng đó
function pickGear(el) {
  const u = gearUnit(el);
  if (!u) return;
  if (selectedItem !== -1) {
    useItem(selectedItem, u);
    selectedItem = -1;
    selected = u;
  } else selected = selected === u ? null : u;
  hover = null;
  draw();
}
