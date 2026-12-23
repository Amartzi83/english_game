// =====================================================
// כניסה לאזור ההורים: 1) קוד במילים באנגלית  2) Find the rabbit
// =====================================================
(function () {
  const U = MG.util;
  const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

  // קוד מתחלף: 3–4 ספרות, חדש בכל כניסה
  MG.gateCode = function () {
    const len = U.rand(3, 4);
    let digits = '';
    for (let i = 0; i < len; i++) digits += i === 0 ? U.rand(1, 9) : U.rand(0, 9);
    return { digits, words: digits.split('').map(d => WORDS[+d]).join(' ') };
  };

  // ---------- דמויות מצוירות (SVG) ----------
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 5}" fill="#2d3436"/><circle cx="${x + 1.6}" cy="${y - 1.8}" r="${(r || 5) / 2.8}" fill="#fff"/>`;
  const whiskers = (y) => `<g stroke="#636e72" stroke-width="1.5" stroke-linecap="round">
    <path d="M38 ${y} L18 ${y - 4}"/><path d="M38 ${y + 4} L18 ${y + 6}"/><path d="M62 ${y} L82 ${y - 4}"/><path d="M62 ${y + 4} L82 ${y + 6}"/></g>`;
  const DRAW = {
    rabbit: c => `
      <ellipse cx="36" cy="24" rx="9" ry="24" fill="${c}" stroke="#555" stroke-width="2" transform="rotate(-10 36 24)"/>
      <ellipse cx="36" cy="25" rx="4.5" ry="17" fill="#fab1c4" transform="rotate(-10 36 25)"/>
      <ellipse cx="64" cy="24" rx="9" ry="24" fill="${c}" stroke="#555" stroke-width="2" transform="rotate(10 64 24)"/>
      <ellipse cx="64" cy="25" rx="4.5" ry="17" fill="#fab1c4" transform="rotate(10 64 25)"/>
      <circle cx="50" cy="62" r="27" fill="${c}" stroke="#555" stroke-width="2"/>
      ${eye(40, 56)}${eye(60, 56)}
      <ellipse cx="50" cy="67" rx="4" ry="3" fill="#e84393"/>
      <path d="M50 70 v5 M44 76 q6 5 12 0" stroke="#555" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="46" y="77" width="8" height="7" rx="1.5" fill="#fff" stroke="#555" stroke-width="1.2"/>
      ${whiskers(69)}
      <circle cx="33" cy="70" r="4" fill="#fab1c4" opacity=".7"/><circle cx="67" cy="70" r="4" fill="#fab1c4" opacity=".7"/>`,
    cat: c => `
      <path d="M26 46 L30 14 L48 36 Z" fill="${c}" stroke="#555" stroke-width="2" stroke-linejoin="round"/>
      <path d="M74 46 L70 14 L52 36 Z" fill="${c}" stroke="#555" stroke-width="2" stroke-linejoin="round"/>
      <path d="M31 38 L33 22 L42 34 Z M69 38 L67 22 L58 34 Z" fill="#fab1c4"/>
      <circle cx="50" cy="58" r="28" fill="${c}" stroke="#555" stroke-width="2"/>
      <ellipse cx="40" cy="54" rx="4" ry="6" fill="#2d3436"/><ellipse cx="60" cy="54" rx="4" ry="6" fill="#2d3436"/>
      <path d="M46 64 L54 64 L50 69 Z" fill="#e84393"/>
      <path d="M50 69 q-5 6 -10 2 M50 69 q5 6 10 2" stroke="#555" stroke-width="2" fill="none"/>${whiskers(66)}`,
    bear: c => `
      <circle cx="27" cy="32" r="12" fill="${c}" stroke="#555" stroke-width="2"/><circle cx="27" cy="32" r="6" fill="#e1b382"/>
      <circle cx="73" cy="32" r="12" fill="${c}" stroke="#555" stroke-width="2"/><circle cx="73" cy="32" r="6" fill="#e1b382"/>
      <circle cx="50" cy="58" r="30" fill="${c}" stroke="#555" stroke-width="2"/>
      ${eye(39, 50)}${eye(61, 50)}
      <ellipse cx="50" cy="68" rx="14" ry="11" fill="#f5deb3"/><ellipse cx="50" cy="63" rx="6" ry="4" fill="#2d3436"/>
      <path d="M50 67 v4 M44 72 q6 4 12 0" stroke="#555" stroke-width="2" fill="none"/>`,
    mouse: c => `
      <circle cx="24" cy="34" r="17" fill="${c}" stroke="#555" stroke-width="2"/><circle cx="24" cy="34" r="10" fill="#fab1c4"/>
      <circle cx="76" cy="34" r="17" fill="${c}" stroke="#555" stroke-width="2"/><circle cx="76" cy="34" r="10" fill="#fab1c4"/>
      <ellipse cx="50" cy="62" rx="24" ry="25" fill="${c}" stroke="#555" stroke-width="2"/>
      ${eye(41, 56, 4)}${eye(59, 56, 4)}<circle cx="50" cy="70" r="4.5" fill="#e84393"/>${whiskers(70)}`,
    fox: c => `
      <path d="M22 48 L24 12 L46 34 Z" fill="${c}" stroke="#555" stroke-width="2" stroke-linejoin="round"/>
      <path d="M78 48 L76 12 L54 34 Z" fill="${c}" stroke="#555" stroke-width="2" stroke-linejoin="round"/>
      <path d="M50 92 L18 50 Q20 30 50 30 Q80 30 82 50 Z" fill="${c}" stroke="#555" stroke-width="2" stroke-linejoin="round"/>
      <path d="M50 92 L30 62 Q50 70 70 62 Z" fill="#fff"/>
      ${eye(38, 52)}${eye(62, 52)}<circle cx="50" cy="86" r="4.5" fill="#2d3436"/>`,
    owl: c => `
      <path d="M22 30 L30 12 L40 28 M78 30 L70 12 L60 28" fill="${c}" stroke="#555" stroke-width="2"/>
      <ellipse cx="50" cy="56" rx="30" ry="34" fill="${c}" stroke="#555" stroke-width="2"/>
      <circle cx="38" cy="46" r="12" fill="#fff" stroke="#555" stroke-width="2"/><circle cx="62" cy="46" r="12" fill="#fff" stroke="#555" stroke-width="2"/>
      ${eye(38, 46, 6)}${eye(62, 46, 6)}<path d="M45 58 L55 58 L50 67 Z" fill="#f9a825"/>
      <path d="M36 74 q4 4 8 0 q4 4 8 0 q4 4 8 0" stroke="#555" stroke-width="1.5" fill="none"/>`,
    frog: c => `
      <circle cx="32" cy="30" r="13" fill="${c}" stroke="#555" stroke-width="2"/><circle cx="68" cy="30" r="13" fill="${c}" stroke="#555" stroke-width="2"/>
      ${eye(32, 30, 6)}${eye(68, 30, 6)}
      <ellipse cx="50" cy="62" rx="34" ry="26" fill="${c}" stroke="#555" stroke-width="2"/>
      <path d="M28 64 q22 18 44 0" stroke="#555" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <circle cx="30" cy="56" r="4" fill="#fab1c4" opacity=".7"/><circle cx="70" cy="56" r="4" fill="#fab1c4" opacity=".7"/>`,
    pig: c => `
      <path d="M24 40 L22 18 L42 30 Z M76 40 L78 18 L58 30 Z" fill="${c}" stroke="#555" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="50" cy="58" r="30" fill="${c}" stroke="#555" stroke-width="2"/>
      ${eye(38, 48)}${eye(62, 48)}
      <ellipse cx="50" cy="66" rx="14" ry="10" fill="#f8a5c2" stroke="#555" stroke-width="2"/>
      <ellipse cx="45" cy="66" rx="2.5" ry="4" fill="#555"/><ellipse cx="55" cy="66" rx="2.5" ry="4" fill="#555"/>`,
    dog: c => `
      <ellipse cx="22" cy="48" rx="10" ry="22" fill="#8d6e63" stroke="#555" stroke-width="2" transform="rotate(15 22 48)"/>
      <ellipse cx="78" cy="48" rx="10" ry="22" fill="#8d6e63" stroke="#555" stroke-width="2" transform="rotate(-15 78 48)"/>
      <circle cx="50" cy="54" r="28" fill="${c}" stroke="#555" stroke-width="2"/>
      ${eye(40, 48)}${eye(60, 48)}<ellipse cx="50" cy="62" rx="7" ry="5" fill="#2d3436"/>
      <path d="M50 67 v4 M43 72 q7 5 14 0" stroke="#555" stroke-width="2" fill="none"/>
      <path d="M50 75 q0 9 5 9 q5 0 4-8" fill="#e84393"/>`
  };
  const COLORS = {
    rabbit: ['#ffffff', '#dfe6e9', '#e1c699', '#f5f0e8'], cat: ['#ffb26b', '#b2bec3', '#ffeaa7', '#ffffff'],
    bear: ['#a1887f', '#8d6e63'], mouse: ['#b2bec3', '#dfe6e9'], fox: ['#ff8c42'], owl: ['#a1887f', '#bcaaa4'],
    frog: ['#7bed9f', '#55efc4'], pig: ['#fab1c4'], dog: ['#f5deb3', '#ffffff']
  };
  MG.animalSVG = function (kind) {
    return `<svg viewBox="-6 -8 112 112" class="animal">${DRAW[kind](U.pick(COLORS[kind]))}</svg>`;
  };

  // מסך "Find the rabbit": onPass() כשמסמנים את הארנב
  MG.findRabbit = function (root, onPass, onFail) {
    const others = U.shuffle(Object.keys(DRAW).filter(k => k !== 'rabbit')).slice(0, 7);
    const kinds = U.shuffle(others.concat('rabbit'));
    const field = root.querySelector('.rabbit-field');
    // מיקומים בתאים של רשת 4×2 עם תזוזה אקראית, כדי שלא יחפפו
    field.innerHTML = kinds.map((k, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const x = col * 25 + U.rand(0, 3), y = row * 50 + U.rand(2, 8);
      const size = U.rand(80, 100), rot = U.rand(-15, 15);
      return `<button class="critter" data-k="${k}" style="left:${x}%;top:${y}%;--s:${size}%;transform:rotate(${rot}deg)" aria-label="דמות">${MG.animalSVG(k)}</button>`;
    }).join('');
    field.querySelectorAll('.critter').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.k === 'rabbit') {
        b.classList.add('found');
        b.querySelector('svg').insertAdjacentHTML('beforeend', '<ellipse class="mark" cx="50" cy="44" rx="52" ry="56" fill="none" stroke="#e84393" stroke-width="6" stroke-dasharray="360" stroke-dashoffset="360"/>');
        field.querySelectorAll('.critter').forEach(x => (x.disabled = true));
        setTimeout(onPass, 900);
      } else {
        b.classList.add('nope');
        setTimeout(() => b.classList.remove('nope'), 500);
        onFail();
      }
    }));
  };
})();
