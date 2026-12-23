// כלים משותפים לכל המשחק ולכל הנושאים
window.MG = window.MG || {};
MG.topics = [];
MG.registerTopic = function (topic) { MG.topics.push(topic); };

MG.util = {
  rand(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; },
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  // ביטוי מתמטי – תמיד משמאל לימין כדי שלא יתהפך בעברית
  m(s) { return `<span class="m" dir="ltr">${s}</span>`; },
  esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },
  // שורה של "פס" (מודל פסים): label, מספר חלקים, ערך כל חלק
  bar(label, parts, value, color) {
    let boxes = '';
    for (let i = 0; i < parts; i++) {
      boxes += `<div class="bar-box ${color || 'c1'}">${value === undefined || value === null ? '' : value}</div>`;
    }
    return `<div class="bar-row"><span class="bar-label">${label}</span><div class="bar">${boxes}</div></div>`;
  },
  // קבוצות של אימוג'י – להמחשה
  groups(count, size, emoji) {
    let html = '<div class="groups">';
    for (let g = 0; g < count; g++) {
      html += '<div class="group">' + emoji.repeat(size) + '</div>';
    }
    return html + '</div>';
  },
  // מסיחים ייחודיים, חיוביים ושונים מהתשובה
  cleanDistractors(answer, list, n) {
    const out = [];
    for (const d of list) {
      if (Number.isInteger(d) && d > 0 && d !== answer && !out.includes(d)) out.push(d);
    }
    let k = 1;
    while (out.length < n) {
      const c = answer + (k % 2 ? k : -k) * (answer > 20 ? 2 : 1);
      if (c > 0 && c !== answer && !out.includes(c)) out.push(c);
      k++;
    }
    return MG.util.shuffle(out).slice(0, n);
  }
};

// ---------- שברים ----------
Object.assign(MG.util, {
  gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; },
  lcm(a, b) { return a / MG.util.gcd(a, b) * b; },
  // שבר מוצג: frac(n, d) או frac(n, d, w) למספר מעורב, או frac({w,n,d})
  frac(n, d, w) {
    if (typeof n === 'object') { w = n.w; d = n.d; n = n.n; }
    const whole = w ? `<span class="fw">${w}</span>` : '';
    if (!n) return `<span class="fr" dir="ltr">${w || 0}</span>`;
    return `<span class="fr" dir="ltr">${whole}<span class="fs"><span class="fn">${n}</span><span class="fd">${d}</span></span></span>`;
  },
  // ערך שבר כזוג שלם {top, d} (שבר לא מעורב)
  improper(f) { return { n: (f.w || 0) * f.d + f.n, d: f.d }; },
  fracEq(a, b) { const x = MG.util.improper(a), y = MG.util.improper(b); return x.d > 0 && y.d > 0 && x.n * y.d === y.n * x.d; },
  // מצמצם ומחזיר מספר מעורב {w,n,d}
  toMixed(n, d) {
    const g = MG.util.gcd(n, d); n /= g; d /= g;
    return { w: Math.floor(n / d), n: n % d, d };
  },
  fracKey(f) { return `${f.w || 0}|${f.n}|${f.d}`; },
  // רצועת שבר: d משבצות, n צבועות
  fbar(n, d, color, label) {
    let cells = '';
    for (let i = 0; i < d; i++) cells += `<i class="${i < n ? (color || 'c1') : ''}"></i>`;
    return `<div class="fbar-row">${label ? `<span class="bar-label">${label}</span>` : ''}<div class="fbar" dir="ltr">${cells}</div></div>`;
  },
  // ---------- עשרוניים ----------
  dec(x) { return String(parseFloat(Number(x).toFixed(6))); },
  // ---------- תרגיל במאונך (תצוגה) ----------
  vertical(top, bottom, opts) {
    opts = opts || {};
    const rows = opts.rows || [];
    const res = opts.result !== undefined ? String(opts.result) : '';
    const W = Math.max(String(top).length, String(bottom).length + 1, String(top * bottom).length, ...rows.map(r => String(r).length), res.length) + 0;
    const row = (s, cls, prefix) => {
      s = String(s);
      let cells = '';
      for (let i = 0; i < W; i++) {
        const ch = s[s.length - W + i];
        const isPrefix = prefix && i === W - s.length - 1;
        cells += `<span class="vc">${isPrefix ? prefix : (ch === undefined ? '' : ch)}</span>`;
      }
      return `<div class="vrow ${cls || ''}">${cells}</div>`;
    };
    let carry = '';
    if (opts.carryInputs) {
      carry = '<div class="vrow carry">';
      for (let i = 0; i < W; i++) carry += `<span class="vc"><button class="cbtn" tabindex="-1"></button></span>`;
      carry += '</div>';
    } else if (opts.carries) carry = row(opts.carries, 'carry static');
    return `<div class="vert" dir="ltr" style="--w:${W}">${carry}${row(top)}${row(bottom, '', '×')}<div class="vline"></div>
      ${rows.map((r, k) => row(r, 'partial') + (k === rows.length - 1 ? '<div class="vline thin"></div>' : '')).join('')}
      ${opts.answerRow ? `<div class="vrow answer" id="vans">${'<span class="vc"></span>'.repeat(W)}</div>` : res ? row(res, 'answer') : ''}</div>`;
  }
});
