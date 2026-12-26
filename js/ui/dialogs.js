// Các hộp thoại giữa màn hình: kỳ ngộ, chọn lõi, kết thúc ván.

function openModal(html) {
  $('card').innerHTML = html;
  $('modal').hidden = false;
}

function closeModal() {
  $('modal').hidden = true;
}

const giftList = () => game.got.map(giftText).join(', ');

// ---- kỳ ngộ đầu ván: quay các tên rồi dừng ở kỳ ngộ của ván
const SPINS = 14;
let spinTimer = 0;

function meet() {
  openModal(
    '<h2>Kỳ ngộ</h2><div id="reel"></div><p id="tell" role="status">&nbsp;</p><button class="btn go close" id="close" disabled>Vào ván</button>',
  );
  $('close').onclick = () => {
    closeModal();
    draw();
  };
  clearTimeout(spinTimer);
  spin(calm.matches ? 0 : SPINS);
}

function spin(left) {
  if (!left) return land();
  showEncounter(randomOf(Object.keys(ENCOUNTERS)), false);
  beep(300 + (left - 1) * 12, 0.03, 'square', 0.02);
  spinTimer = setTimeout(spin, 50 + (SPINS - left + 1) * 9, left - 1);
}

function land() {
  const gifts = giftList();
  showEncounter(game.enc, true);
  $('tell').textContent = `${ENCOUNTERS[game.enc].desc}.${gifts && ` Bạn nhận: ${gifts}.`}`;
  $('close').disabled = false;
  sfx('star');
}

function showEncounter(id, chosen) {
  const { ic, name } = ENCOUNTERS[id];
  $('reel').className = chosen ? 'hit' : '';
  $('reel').innerHTML = `${img(ICOURL[ic])}<b>${name}</b>`;
}

// ---- lõi nâng cấp
function offer() {
  const { t, ids, left } = game.offer;
  const tier = TIER[t];
  const cards = ids.map((id, i) => {
    const aug = AUGS[id];
    const again = left[i] ? `còn ${left[i]} lần` : 'hết lượt';
    return `<div style="--c:${tier.color}"><button data-a="${i}">${img(augIcon(aug))}<b>${aug.name}</b><span>${aug.desc}</span></button><button class="btn" data-r="${i}" ${left[i] ? '' : 'disabled'}>Đổi lõi<small>${again}</small></button></div>`;
  });
  openModal(
    `<h2>Lõi nâng cấp ${game.def.r}</h2><p>Chọn 1 trong 3 lõi bậc <span style="color:${tier.color}">${tier.name}</span>. Hiệu lực đến hết ván. Lõi có hình tướng sẽ đổi hẳn kỹ năng của tướng đó.</p><div id="augs">${cards.join('')}</div><button class="btn close" id="close">Xem đội hình trước</button>`,
  );
  $('augs').onclick = e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.r) swapAug(+button.dataset.r);
    else chooseAug(+button.dataset.a);
  };
  $('close').onclick = () => {
    peek = true;
    closeModal();
    draw();
  };
}

function swapAug(i) {
  if (!game.redeal(i)) return;
  sfx('put');
  keep();
  offer();
}

function chooseAug(i) {
  const { name } = AUGS[game.offer.ids[i]];
  game.got = [];
  if (!game.choose(i)) return;
  const gifts = giftList();
  closeModal();
  sfx('star');
  toast(`Lõi ${name}${gifts && '. Nhận ' + gifts}`);
  commit();
}

// ---- kết thúc ván
function endDialog(won) {
  stats();
  openModal(
    `<h2>${endTitle(won)}</h2>${squadHtml(won)}<p>${endSummary(won)}</p>${won ? ENDLESS_INVITE : ''}
    ${won || game.endless ? '' : DEFEAT_TIP}<button class="btn ${won ? '' : 'go'} close" id="again">${won ? 'Về màn hình chính' : 'Chơi lại'}</button>`,
  );
  if (won)
    $('more').onclick = () => {
      closeModal();
      sfx('go');
      begin(saved);
    };
  $('again').onclick = () => {
    closeModal();
    home();
  };
}

const ENDLESS_INVITE =
  '<p>Chơi tiếp vô tận thì giữ nguyên đội hình, thành hồi đầy máu, quái mạnh dần và mỗi giai đoạn có một biến dị.</p><button class="btn go" id="more" style="width:100%">Chơi tiếp vô tận<small>Bắt đầu từ 5-1</small></button>';
const DEFEAT_TIP =
  '<p style="margin-top:10px">Thử giữ vàng để có lợi tức, đặt tướng đỡ đòn ở đoạn đường có nhiều tướng bắn tới, và dùng pháp sư khi gặp quái giáp dày.</p>';

function endTitle(won) {
  if (won) return 'Thành vẫn đứng vững!';
  return game.endless ? 'Vô tận kết thúc' : 'Thành đã vỡ';
}

// Tướng gây nhiều sát thương nhất trận cuối và còn trong đội
function topHero() {
  return Object.entries(game.dealt)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => game.units.find(u => u.id === +id))
    .find(Boolean);
}

function squadHtml(won) {
  const team = game.field.length ? game.field : game.units;
  if (!team.length) return '';
  const mvp = topHero();
  const faces = team.map(
    u =>
      `<span class="${u === mvp ? 'mvp' : ''}">${img(URLS[u.k], HEROES[u.k].name)}<span class="stars">${stars(u.star)}</span></span>`,
  );
  return `<div class="squad ${won ? '' : 'lose'}">${faces.join('')}</div>`;
}

function endSummary(won) {
  const modeName = MODES[game.mode].name;
  const mvp = topHero();
  const parts = [
    won
      ? `Bạn thắng mức ${modeName} với ${game.hp} máu thành còn lại, hạ ${formatNumber(game.kills)} quái.`
      : `Bạn trụ được đến vòng ${game.def.r}, hạ ${formatNumber(game.kills)} quái.`,
  ];
  if (mvp) parts.push(`${HEROES[mvp.k].name} gây nhiều sát thương nhất trận cuối.`);
  if (game.endless) {
    const label = game.newBest ? 'Kỷ lục mới' : `Kỷ lục là ${Game.label(best[game.mode] || LAST)}`;
    parts.push(`${label} ở mức ${modeName}.`);
  }
  return parts.join(' ');
}
