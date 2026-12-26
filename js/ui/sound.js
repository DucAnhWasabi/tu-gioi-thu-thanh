// Âm thanh 8-bit tạo bằng Web Audio, không dùng tệp âm thanh.

let audio;

// Một tiếng bíp trượt từ tần số from tới to trong `seconds` giây
function beep(from, seconds = 0.08, type = 'square', volume = 0.05, to = from) {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const now = audio.currentTime;
    const end = now + seconds;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.type = type;
    tone.frequency.setValueAtTime(from, now);
    tone.frequency.exponentialRampToValueAtTime(Math.max(30, to), end);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    tone.connect(gain).connect(audio.destination);
    tone.start();
    tone.stop(end);
  } catch {} // trình duyệt không cho phát tiếng thì chơi im lặng
}

const melody = (notes, gap, ...tone) => notes.forEach((note, i) => setTimeout(beep, i * gap, note, ...tone));

const SFX = {
  buy: () => beep(520, 0.08, 'square', 0.05, 780),
  no: () => beep(160, 0.14, 'square', 0.05, 110),
  put: () => beep(300, 0.06, 'triangle', 0.1, 200),
  sell: () => beep(700, 0.1, 'square', 0.04, 350),
  star: () => melody([523, 659, 784, 1047], 70, 0.12, 'square', 0.05),
  hit: () => beep(220, 0.04, 'triangle', 0.05, 120),
  die: () => beep(180, 0.1, 'sawtooth', 0.03, 50),
  cast: () => beep(420, 0.16, 'sawtooth', 0.025, 900),
  leak: () => beep(140, 0.35, 'square', 0.08, 40),
  boss: () => melody([110, 104, 98], 180, 0.2, 'sawtooth', 0.07),
  win: () => melody([523, 659, 784, 1047, 784, 1047], 120, 0.16, 'square', 0.05),
  go: () => beep(330, 0.2, 'square', 0.05, 660),
};

// Phát tiếng `name`, hai lần liền cách nhau ít nhất `gap` mili giây
const lastPlayed = {};
function sfx(name, gap = 0) {
  const now = performance.now();
  if (now - (lastPlayed[name] ?? -Infinity) < gap) return;
  lastPlayed[name] = now;
  SFX[name]();
}
