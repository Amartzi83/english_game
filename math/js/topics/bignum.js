// =====================================================
// נושא: מספרים גדולים – לפי העבודה המסכמת "מספרים טבעיים – חלק א" (שבילים פלוס, כיתה ה)
// =====================================================
(function () {
  const { rand, pick, m, shuffle, cleanDistractors } = MG.util;
  const fmt = n => Number(n).toLocaleString('en-US');
  const N = n => m(fmt(n));
  const NAMES = ['נועה', 'תמר', 'שקד', 'גפן', 'מאיה', 'יעל', 'אורי', 'רון', 'איתי', 'עומר'];

  // ---------- מספר במילים (כמו "שבע מאות ואחד אלף ומאתיים") ----------
  const U_F = ['', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע'];
  const U_M = ['', 'אחד', 'שניים', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה', 'תשעה'];
  const TEEN_F = ['עשר', 'אחת עשרה', 'שתים עשרה', 'שלוש עשרה', 'ארבע עשרה', 'חמש עשרה', 'שש עשרה', 'שבע עשרה', 'שמונה עשרה', 'תשע עשרה'];
  const TEEN_M = ['עשרה', 'אחד עשר', 'שנים עשר', 'שלושה עשר', 'ארבעה עשר', 'חמישה עשר', 'שישה עשר', 'שבעה עשר', 'שמונה עשר', 'תשעה עשר'];
  const TENS = ['', '', 'עשרים', 'שלושים', 'ארבעים', 'חמישים', 'שישים', 'שבעים', 'שמונים', 'תשעים'];
  const HUND = ['', 'מאה', 'מאתיים', 'שלוש מאות', 'ארבע מאות', 'חמש מאות', 'שש מאות', 'שבע מאות', 'שמונה מאות', 'תשע מאות'];
  const CONSTRUCT = ['שלושת', 'ארבעת', 'חמשת', 'ששת', 'שבעת', 'שמונת', 'תשעת', 'עשרת'];
  function below1000(n, masc) {
    const parts = [], h = Math.floor(n / 100), r = n % 100;
    if (h) parts.push(HUND[h]);
    if (r) {
      if (r < 10) parts.push((masc ? U_M : U_F)[r]);
      else if (r < 20) parts.push((masc ? TEEN_M : TEEN_F)[r - 10]);
      else { parts.push(TENS[Math.floor(r / 10)]); if (r % 10) parts.push((masc ? U_M : U_F)[r % 10]); }
    }
    return parts;
  }
  const joinAnd = parts => (parts.length > 1 ? parts.slice(0, -1).join(' ') + ' ו' + parts[parts.length - 1] : parts.join(''));
  function thousandsWord(t) {
    if (t === 1) return 'אלף';
    if (t === 2) return 'אלפיים';
    if (t <= 10) return CONSTRUCT[t - 3] + ' אלפים';
    return joinAnd(below1000(t, true)) + ' אלף';
  }
  function millionsWord(mm) {
    if (mm === 1) return 'מיליון';
    if (mm === 2) return 'שני מיליון';
    return joinAnd(below1000(mm, true)) + ' מיליון';
  }
  function heNum(n) {
    const mm = Math.floor(n / 1e6), t = Math.floor(n / 1000) % 1000, r = n % 1000;
    const items = [];
    if (mm) items.push(millionsWord(mm));
    if (t) items.push(thousandsWord(t));
    items.push(...below1000(r, false));
    return joinAnd(items);
  }
  // טבלת ערך המקום: מיליונים | אלפים | יחידות, כל קבוצה 3 ספרות
  function pvTable(n) {
    const s = String(n).padStart(9, '0'), g = [s.slice(0, 3), s.slice(3, 6), s.slice(6)];
    const lead = String(n).length;
    const cell = (digits, start) => digits.split('').map((d, i) => `<span class="${start + i < 9 - lead ? 'pv-off' : ''}">${d}</span>`).join('');
    return `<div class="pv" dir="ltr"><div><b>מיליונים</b><div class="pv-d">${cell(g[0], 0)}</div></div>
      <div><b>אלפים</b><div class="pv-d">${cell(g[1], 3)}</div></div><div><b>יחידות</b><div class="pv-d">${cell(g[2], 6)}</div></div></div>`;
  }
  // יש "המרה" (זוכרים בחיבור, פורטים בחיסור)?
  function hasRegroup(a, b, op) {
    const A = String(a).split('').reverse(), B = String(b).split('').reverse();
    for (let i = 0; i < A.length; i++) {
      const x = +A[i], y = +(B[i] || 0);
      if (op === '+' ? x + y >= 10 : x < y) return true;
    }
    return false;
  }
  function noRegroupPair(op, digits) {
    let a = '', b = '';
    for (let i = 0; i < digits; i++) {
      if (op === '+') { const x = rand(i === 0 ? 1 : 0, 8); a += x; b += rand(i === 0 ? 1 : 0, 9 - x); }
      else { const x = rand(i === 0 ? 2 : 1, 9); a += x; b += rand(i === 0 ? 1 : 0, x); }
    }
    return [+a, +b];
  }
  function regroupPair(op, digits) {
    let a, b;
    do {
      a = rand(10 ** (digits - 1), 10 ** digits - 1);
      b = rand(10 ** (digits - 2), (op === '+' ? 10 ** digits - a : a) - 1);
    } while (b <= 0 || !hasRegroup(a, b, op));
    return [a, b];
  }
  const ex = (a, b, op) => `${fmt(a)} ${op === '+' ? '+' : '−'} ${fmt(b)}`;
  const numline = (labels, mark) => `<div class="numline" dir="ltr">${labels.map((l, i) =>
    `<span class="${i === mark ? 'land' : ''}">${l}</span>${i < labels.length - 1 ? '<span class="jump">➜</span>' : ''}`).join('')}</div>`;

  const generators = {
    // 1. כתבו את המספר בספרות
    write(level) {
      let n;
      if (level === 1) n = rand(11, 99) * 1000 + pick([0, rand(1, 9) * 100, rand(1, 9) * 100 + rand(1, 9) * 10]);
      else if (level === 2) n = rand(101, 999) * 1000 + pick([0, rand(1, 9) * 100, rand(1, 9) * 10 + rand(1, 9)]);
      else n = rand(1, 9) * 1e6 + pick([0, 1000, rand(1, 9) * 100000, rand(10, 99) * 1000]) + pick([0, rand(1, 9), rand(1, 9) * 10, rand(1, 9) * 100 + rand(1, 9)]);
      const s = String(n);
      const dropZero = s.includes('0') ? +s.replace('0', '') : n + 1;
      return {
        type: 'number', text: `כתבו את המספר בספרות:<br><b>${heNum(n)}</b>`, answer: n,
        distractors: cleanDistractors(n, [dropZero, n * 10, Math.floor(n / 10), n + 9000, n - (n % 1000) / 10], 3),
        hint: 'מפרקים לחלקים: קודם המיליונים, אחר כך האלפים, ובסוף מה שנשאר. בכל חלק יש 3 ספרות, ובמקום ריק כותבים 0.',
        explain: `<ol class="steps"><li>מחלקים את המילים לפי "מיליון" ו"אלף".</li>
          <li>כל קבוצה תופסת <b>3 ספרות</b>. אם חסר, משלימים באפסים.</li></ol>${pvTable(n)}
          <p class="big">${N(n)}</p>`
      };
    },
    // 2. השלימו את המספר החסר (חיבור/חיסור לפי ערך המקום)
    missing(level) {
      const base = level === 1 ? rand(10000, 99999) : level === 2 ? rand(100000, 999999) : rand(1000000, 3999999);
      const pw = pick(level === 1 ? [100, 1000] : level === 2 ? [1000, 10000, 100000] : [10000, 100000, 1000000]);
      const d = rand(1, 9) * pw;
      const kind = level === 3 && Math.random() < 0.3 ? pick(['minus1', 'next']) : pick(['add', 'sub', 'before']);
      let text, ans, explain;
      if (kind === 'minus1') {
        const x = rand(1, 9) * 100000 + rand(1, 9) * 1000000;
        ans = x - 1; text = `חשבו: ${m(fmt(x) + ' − 1 = ?')}`;
        explain = `<p>מספר אחד לפני ${N(x)}: כל האפסים בסוף "נשברים" ל-9: ${N(ans)}</p>`;
      } else if (kind === 'next') {
        const x = rand(100000, 999999);
        ans = 1; text = `חשבו: ${m(fmt(x + 1) + ' − ' + fmt(x) + ' = ?')}`;
        explain = `<p>המספרים צמודים – ${N(x + 1)} בא מיד אחרי ${N(x)}. ההפרש הוא <b>1</b>, בלי לחשב במאונך!</p>`;
      } else if (kind === 'add') {
        ans = d; text = `השלימו: ${m(fmt(base) + ' + ? = ' + fmt(base + d))}`;
        explain = `<p>משווים ספרה-ספרה: רק ספרת ה-${fmt(pw)} השתנתה. ההפרש הוא ${N(d)}.</p><p>${m(fmt(base + d) + ' − ' + fmt(base) + ' = ' + fmt(d))}</p>`;
      } else if (kind === 'sub') {
        ans = d; text = `השלימו: ${m(fmt(base + d) + ' − ? = ' + fmt(base))}`;
        explain = `<p>מה הורידו? משווים: ${N(base + d)} ← ${N(base)}. ירד ${N(d)}.</p>`;
      } else {
        ans = base + d; text = `השלימו: ${m('? − ' + fmt(d) + ' = ' + fmt(base))}`;
        explain = `<p>הפוך: אם אחרי שהורידו ${N(d)} נשאר ${N(base)}, לפני כן היה ${m(fmt(base) + ' + ' + fmt(d) + ' = ' + fmt(ans))}</p>`;
      }
      return {
        type: 'number', text, answer: ans,
        distractors: cleanDistractors(ans, [ans * 10, Math.floor(ans / 10) || ans + 2, ans + pw, Math.abs(ans - pw) || ans + 3], 3),
        hint: 'משווים את שני המספרים ספרה מול ספרה. באיזה מקום יש שינוי?', explain
      };
    },
    // 3. גודל הקפיצה על ישר המספרים
    jump(level) {
      const step = pick(level === 1 ? [10, 100, 1000] : [500, 250, 2000, 5000, 25000]);
      const start = rand(1, 9) * (step >= 1000 ? 10000 : 1000) * (level === 3 ? 10 : 1);
      const k = rand(3, 5);
      const labels = [fmt(start)];
      for (let i = 1; i <= 7; i++) labels.push(i === k ? fmt(start + k * step) : '?');
      if (level <= 2) {
        return {
          type: 'number', text: `הקפיצות שוות. מה <b>גודל כל קפיצה</b>?${numline(labels.slice(0, k + 1), k)}`, answer: step,
          distractors: cleanDistractors(step, [step * 10, step * 2, Math.round(step / 2), k * step], 3),
          hint: `מ-${fmt(start)} עד ${fmt(start + k * step)} יש ${k} קפיצות. כמה זה בסך הכול? ומחלקים ל-${k}.`,
          explain: `<ol class="steps"><li>כל המרחק: ${m(fmt(start + k * step) + ' − ' + fmt(start) + ' = ' + fmt(k * step))}</li>
            <li>${k} קפיצות שוות: ${m(fmt(k * step) + ' : ' + k + ' = ' + fmt(step))}</li></ol>`
        };
      }
      const target = 7;
      const ans = start + target * step;
      labels[target] = '<b>?</b>';
      return {
        type: 'number', text: `הקפיצות שוות. איזה מספר צריך להיות <b>במקום האחרון</b>?${numline(labels, target)}`, answer: ans,
        distractors: cleanDistractors(ans, [ans + step, ans - step, start + target * step * 10, start + (target - 1) * step], 3),
        hint: `קודם מוצאים את גודל הקפיצה (${k} קפיצות עד המספר שכתוב), ואז ממשיכים לקפוץ.`,
        explain: `<ol class="steps"><li>גודל קפיצה: ${m('(' + fmt(start + k * step) + ' − ' + fmt(start) + ') : ' + k + ' = ' + fmt(step))}</li>
          <li>מהמספר הראשון עד האחרון יש ${target} קפיצות: ${m(fmt(start) + ' + ' + target + ' × ' + fmt(step) + ' = ' + fmt(ans))}</li></ol>`
      };
    },
    // 4. עיגול
    round(level) {
      const to = level === 1 ? 1000 : 10000;
      const toName = to === 1000 ? 'לאלפים' : 'לעשרות אלפים';
      if (level < 3) {
        const n = rand(10, 99) * to + rand(1, to - 1);
        const ans = Math.round(n / to) * to;
        return {
          type: 'number', text: `עגלו ${toName}: ${N(n)}`, answer: ans,
          distractors: cleanDistractors(ans, [ans === Math.floor(n / to) * to ? ans + to : Math.floor(n / to) * to, Math.round(n / (to / 10)) * (to / 10), Math.round(n / (to * 10)) * to * 10], 3),
          hint: `מסתכלים על הספרה שמימין למקום של ה-${fmt(to)}: 5 ומעלה – עולים, פחות מ-5 – נשארים.`,
          explain: `<ol class="steps"><li>${N(n)} נמצא בין ${N(Math.floor(n / to) * to)} ל-${N(Math.floor(n / to) * to + to)}.</li>
            <li>הספרה הבאה היא <b>${String(n % to).padStart(String(to).length - 1, '0')[0]}</b> – ${(n % to) >= to / 2 ? '5 ומעלה, אז עולים' : 'פחות מ-5, אז נשארים'}.</li>
            <li>מעוגל: ${N(ans)}</li></ol>`
        };
      }
      // כמו בדף: אילו מספרים מתעגלים ל-340,000?
      const target = rand(11, 99) * 10000;
      const good = target - 5000 + rand(0, 9999);
      const bad = shuffle([target + 5000 + rand(0, 4000), target - 5000 - rand(1, 3000), target - 30000 + rand(0, 999), target + 50000]).slice(0, 3);
      return {
        type: 'choice', text: `איזה מספר יתעגל ל-${N(target)} כשמעגלים <b>לעשרות אלפים</b>?`, answer: fmt(good),
        choices: shuffle([good, ...bad].map(fmt)),
        hint: `אילו מספרים "קרובים" ל-${fmt(target)}? מ-${fmt(target - 5000)} ועד ${fmt(target + 4999)}.`,
        explain: `<p>מתעגלים ל-${N(target)} כל המספרים מ-${N(target - 5000)} ועד ${N(target + 4999)}.</p><p>${N(good)} נמצא בטווח ✔️</p>`
      };
    },
    // 5. "השלימו מספרים מתאימים" – פיצוי: מה שמוסיפים לאחד, מורידים מהשני
    compensate(level) {
      const k = rand(1, 9), big = (level === 1 ? rand(2, 9) * 100 : rand(2, 9) * 1000) + (level === 3 ? rand(1, 9) * 100 : 0);
      if (Math.random() < 0.5) {
        const a = rand(level === 1 ? 20 : 100, level === 1 ? 99 : 999), b = big - k;
        const ans = a - k;
        return {
          type: 'number', text: `השלימו: ${m(fmt(a) + ' + ' + fmt(b) + ' = ? + ' + fmt(big))}`, answer: ans,
          distractors: cleanDistractors(ans, [a + k, a, ans - 1, a + b - big + 2 * k], 3),
          hint: `${fmt(b)} הפך ל-${fmt(big)} – גדל ב-${k}. כדי שהסכום לא ישתנה, מקטינים את המספר השני ב-${k}.`,
          explain: `<div class="example">⚖️ כמו מאזניים: מה שמוסיפים לצד אחד של החיבור – מורידים מהצד השני.</div>
            <ol class="steps"><li>${m(fmt(b) + ' + ' + k + ' = ' + fmt(big))}</li><li>${m(fmt(a) + ' − ' + k + ' = ' + fmt(ans))}</li>
            <li>${m(fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(ans) + ' + ' + fmt(big))} ✔️ (שני הצדדים ${N(a + b)})</li></ol>`
        };
      }
      const b = big + k, a = b + rand(level === 1 ? 50 : 300, level === 1 ? 600 : 5000);
      const ans = a - k;
      return {
        type: 'number', text: `השלימו: ${m(fmt(a) + ' − ' + fmt(b) + ' = ? − ' + fmt(big))}`, answer: ans,
        distractors: cleanDistractors(ans, [a + k, a, ans + 1, a - b], 3),
        hint: `בחיסור – מורידים מ<b>שני</b> המספרים את אותו מספר, וההפרש נשאר. ${fmt(b)} ירד ב-${k}.`,
        explain: `<div class="example">📏 בחיסור שומרים על <b>המרחק</b>: אם שני המספרים זזים באותו מספר, ההפרש לא משתנה.</div>
          <ol class="steps"><li>${m(fmt(b) + ' − ' + k + ' = ' + fmt(big))}</li><li>${m(fmt(a) + ' − ' + k + ' = ' + fmt(ans))}</li>
          <li>ההפרש בשני התרגילים: ${N(a - b)} ✔️</li></ol>`
      };
    },
    // 6. המרה (זוכרים/פורטים)
    regroup(level) {
      const digits = level === 1 ? 4 : 5;
      if (level === 2) {
        const op = pick(['+', '−']);
        const [a, b] = regroupPair(op === '+' ? '+' : '-', digits);
        const ans = op === '+' ? a + b : a - b;
        return {
          type: 'number', text: `פתרו במאונך (יש כאן המרה!): ${m(ex(a, b, op === '+' ? '+' : '-'))}`, answer: ans,
          distractors: cleanDistractors(ans, [ans + 10, ans - 10, ans + 100, ans - 1000], 3),
          hint: op === '+' ? 'כשסכום של עמודה הוא 10 ומעלה – כותבים את האחדות ו"זוכרים" 1 לעמודה הבאה.' : 'כשהספרה למעלה קטנה מהספרה למטה – "פורטים" 1 מהעמודה שמשמאל (10 יחידות).',
          explain: `<p>כותבים זה מתחת לזה, מיישרים מימין (אחדות מתחת לאחדות) ופותרים עמודה אחרי עמודה מימין.</p>
            <p class="big">${m(ex(a, b, op === '+' ? '+' : '-') + ' = ' + fmt(ans))}</p>`
        };
      }
      const wantRegroup = level === 1;
      const ops = shuffle(['+', '-', '+', '-']);
      const exs = ops.map((op, i) => {
        const pair = i === 0 ? (wantRegroup ? regroupPair(op, digits) : noRegroupPair(op, digits)) : (wantRegroup ? noRegroupPair(op, digits) : regroupPair(op, digits));
        return { s: ex(pair[0], pair[1], op), right: i === 0 };
      });
      const right = exs[0].s;
      return {
        type: 'choice', text: `באיזה תרגיל ${wantRegroup ? '<b>יש</b>' : '<b>אין</b>'} המרה?`, answer: right,
        choices: shuffle(exs.map(e => e.s)),
        hint: 'עוברים עמודה-עמודה מימין: בחיבור – האם יוצא 10 ומעלה? בחיסור – האם הספרה למעלה קטנה מזו שלמטה?',
        explain: `<ul><li>➕ בחיבור יש המרה כשסכום של עמודה יוצא <b>10 או יותר</b> ("זוכרים").</li>
          <li>➖ בחיסור יש המרה כשהספרה <b>למעלה קטנה</b> מהספרה שלמטה ("פורטים").</li></ul>
          <p>${wantRegroup ? 'יש' : 'אין'} המרה רק ב: ${m(right)}</p>`
      };
    },
    // 7. כפל וחילוק ב-10, 100, 1,000 – וקשרים בין תרגילים
    ops10(level) {
      if (level === 1) {
        const target = rand(11, 99) * 1000, op = pick(['×', ':', '+', '−']);
        const ans = op === '×' ? target / 100 : op === ':' ? target * 100 : op === '+' ? target - 100 : target + 100;
        return {
          type: 'number', text: `השלימו: ${m('? ' + op + ' 100 = ' + fmt(target))}`, answer: ans,
          distractors: cleanDistractors(ans, [target * 100, target / 100, target + 100, target - 100, target / 10], 3),
          hint: 'חושבים הפוך: מה עושים כדי לחזור אחורה? הפעולה ההפוכה של × היא :, ושל + היא −.',
          explain: `<p>שואלים: מאיזה מספר יוצאים כדי להגיע ל-${N(target)}?</p>
            <p>${op === '×' ? `${m(fmt(target) + ' : 100 = ' + fmt(ans))} (מורידים שני אפסים)` : op === ':' ? `${m(fmt(target) + ' × 100 = ' + fmt(ans))} (מוסיפים שני אפסים)` : op === '+' ? m(fmt(target) + ' − 100 = ' + fmt(ans)) : m(fmt(target) + ' + 100 = ' + fmt(ans))}</p>
            <p>בדיקה: ${m(fmt(ans) + ' ' + op + ' 100 = ' + fmt(target))} ✔️</p>`
        };
      }
      if (level === 2) {
        const a = pick([16, 24, 32, 48, 64]), mult = pick([500, 250, 125]);
        const ans = a * mult;
        return {
          type: 'number', text: `${m(fmt(a) + ' × 1,000 = ' + fmt(a * 1000))}<br>אז כמה זה ${m(a + ' × ' + fmt(mult))}?`, answer: ans,
          distractors: cleanDistractors(ans, [ans * 2, ans / 2, a * 1000, a * mult * 10], 3),
          hint: `${fmt(mult)} הוא ${mult === 500 ? 'חצי' : mult === 250 ? 'רבע' : 'שמינית'} מ-1,000. אז גם התוצאה ${mult === 500 ? 'חצי' : mult === 250 ? 'רבע' : 'שמינית'} מ-${fmt(a * 1000)}.`,
          explain: `<ol class="steps"><li>${m('1,000 : ' + (1000 / mult) + ' = ' + fmt(mult))}</li>
            <li>אז ${m(fmt(a * 1000) + ' : ' + (1000 / mult) + ' = ' + fmt(ans))}</li></ol>
            <div class="example">💡 חצי מהכופל ← חצי מהתוצאה. 1,000 ← 500 ← 250 ← 125 (כל פעם חצי)</div>`
        };
      }
      if (Math.random() < 0.5) {
        const total = rand(2, 9) * 2 * 1000000 + pick([0, 400000, 800000]), years = 2;
        const ans = total / years;
        return {
          type: 'number', text: `בשנתיים ביקרו בארץ כ-${N(total)} תיירים. בכל שנה בערך אותו מספר.<br>כמה תיירים ביקרו בכל שנה?`, answer: ans,
          distractors: cleanDistractors(ans, [total, total * 2, ans / 10, ans + 100000], 3),
          hint: 'מחלקים את כל התיירים ל-2 שנים שוות. חצי מכל קבוצת ספרות!',
          explain: `<p>${m(fmt(total) + ' : 2 = ' + fmt(ans))}</p><p>💡 חצי מ-${fmt(Math.floor(total / 1e6))} מיליון ו-${fmt((total % 1e6) / 1000)} אלף.</p>`
        };
      }
      const x = rand(2, 9) * 10000, by = pick([1000, 100, 10]);
      const ans = x / by;
      return {
        type: 'number', text: `חשבו: ${m(fmt(x) + ' : ' + fmt(by) + ' = ?')}`, answer: ans,
        distractors: cleanDistractors(ans, [ans * 10, ans / 10, x * by, ans * 100], 3),
        hint: `מחלקים ב-${fmt(by)}? מורידים ${String(by).length - 1} אפסים מהסוף.`,
        explain: `<p>${m(fmt(x) + ' : ' + fmt(by) + ' = ' + fmt(ans))} – מורידים ${String(by).length - 1} אפסים.</p>
          <div class="example">כמה פעמים ${fmt(by)} נכנס ב-${fmt(x)}? ככל שמחלקים במספר קטן יותר – התוצאה גדלה.</div>`
      };
    },
    // 8. כפל עם פילוג ושימוש בתרגיל קודם (טבלת הכפל בדף)
    mult(level) {
      const a = rand(21, 49), b = rand(4, 9), b2 = b * 2;
      if (level === 1) {
        const ans = a * b, t = Math.floor(a / 10) * 10, u = a % 10;
        return {
          type: 'number', text: `חשבו: ${m(a + ' × ' + b + ' = ?')}`, answer: ans,
          distractors: cleanDistractors(ans, [t * b + u, ans + b, ans - 10, a + b], 3),
          hint: `מפרקים: ${m(a + ' = ' + t + ' + ' + u)}. כופלים כל חלק ב-${b} ומחברים.`,
          explain: `<ol class="steps"><li>${m(t + ' × ' + b + ' = ' + t * b)}</li><li>${m(u + ' × ' + b + ' = ' + u * b)}</li>
            <li>${m(t * b + ' + ' + u * b + ' = ' + ans)}</li></ol>`
        };
      }
      if (level === 2) {
        const ans = a * b2;
        return {
          type: 'number', text: `${m(a + ' × ' + b + ' = ' + a * b)}<br>אז כמה זה ${m(a + ' × ' + b2)}?`, answer: ans,
          distractors: cleanDistractors(ans, [a * b + b, a * b + a, ans + 10, a * b * 3], 3),
          hint: `${b2} זה פי 2 מ-${b}. אז גם התוצאה פי 2!`,
          explain: `<p>${m(b2 + ' = ' + b + ' × 2')}, לכן ${m(a + ' × ' + b2 + ' = ' + a * b + ' × 2 = ' + ans)}</p>`
        };
      }
      const c = rand(12, 29), ans = c;
      return {
        type: 'number', text: `השלימו: ${m(a + ' × ? = ' + fmt(a * c))}`, answer: ans,
        distractors: cleanDistractors(ans, [ans + 1, ans - 1, ans + 10, Math.round(a * c / 10)], 3),
        hint: `מנסים: ${a} × 10 = ${a * 10}, ${a} × 20 = ${a * 20}... כמה עוד חסר?`,
        explain: `<ol class="steps"><li>${m(a + ' × ' + Math.floor(c / 10) * 10 + ' = ' + a * Math.floor(c / 10) * 10)}</li>
          <li>חסר עוד ${m(fmt(a * c) + ' − ' + a * Math.floor(c / 10) * 10 + ' = ' + a * (c % 10))}, וזה ${m(a + ' × ' + (c % 10))}</li>
          <li>יחד: ${m(Math.floor(c / 10) * 10 + ' + ' + (c % 10) + ' = ' + c)}</li></ol>`
      };
    },
    // 9. סדר פעולות והשוואה בלי לחשב
    order(level) {
      if (level === 1) {
        const a = rand(2, 9), b = rand(2, 9), c = rand(2, 9), ans = a + b * c;
        return {
          type: 'number', text: `חשבו לפי סדר הפעולות: ${m(a + ' + ' + b + ' × ' + c)}`, answer: ans,
          distractors: cleanDistractors(ans, [(a + b) * c, a * b + c, a + b + c], 3),
          hint: 'כפל וחילוק קודמים לחיבור וחיסור!',
          explain: `<ol class="steps"><li>קודם הכפל: ${m(b + ' × ' + c + ' = ' + b * c)}</li><li>אחר כך החיבור: ${m(a + ' + ' + b * c + ' = ' + ans)}</li></ol>`
        };
      }
      if (level === 2) {
        const B = rand(10, 99) * 1000 + rand(1, 9) * 50, q = pick([10, 20, 25, 50]), r = rand(2, 9), p = q * r;
        const s = pick([r, r - 1, r + 1]);
        const sign = r === s ? '=' : r > s ? '>' : '<';
        return {
          type: 'choice', text: `השלימו <span dir="ltr">&lt;</span> או <span dir="ltr">&gt;</span> או <span dir="ltr">=</span> <b>בלי לחשב הכול</b>:<br>${m(fmt(B) + ' + ' + p + ' : ' + q + '  ___  ' + fmt(B) + ' + ' + s)}`,
          answer: sign, choices: ['<', '>', '='],
          hint: `בשני הצדדים יש ${fmt(B)}. מספיק להשוות את מה שמוסיפים: ${m(p + ' : ' + q)} מול ${s}.`,
          explain: `<ol class="steps"><li>בשני הצדדים מתחילים ב-${N(B)}, אז לא צריך לחשב אותו.</li>
            <li>לפי סדר הפעולות, החילוק קודם: ${m(p + ' : ' + q + ' = ' + r)}</li><li>${m(r + ' ' + sign + ' ' + s)}, לכן הסימן הוא <b dir="ltr">${sign}</b></li></ol>`
        };
      }
      const target = pick([4000, 5000, 3000]), add = 1000, prod = target - add;
      const pairs = [[3, 1000], [30, 100], [300, 10], [2, 1500], [10, 300], [1, 3000]].filter(([x, y]) => x * y === prod);
      const good = pick(pairs.length ? pairs : [[prod / 1000, 1000]]);
      const bads = shuffle([[good[0] + 1, good[1]], [good[0], good[1] * 10], [Math.max(1, good[0] - 1), good[1]], [good[1] / 10 || 2, good[0]]]).filter(([x, y]) => x * y !== prod).slice(0, 3);
      const show = ([x, y]) => `${fmt(x)} × ${fmt(y)}`;
      return {
        type: 'choice', text: `איזה זוג מספרים מתאים? ${m('1,000 + ___ × ___ = ' + fmt(target))}`, answer: show(good),
        choices: shuffle([good, ...bads].map(show)),
        hint: `לפי סדר הפעולות, קודם הכפל. אז הכפל צריך לתת ${m(fmt(target) + ' − 1,000 = ' + fmt(prod))}.`,
        explain: `<p>הכפל צריך לתת ${N(prod)}. יש הרבה זוגות כאלה: ${pairs.map(show).map(m).join(' , ')}</p>`
      };
    },
    // 10. המספר השלם הגדול ביותר
    greatest(level) {
      const bound = level === 1 ? rand(5, 99) * 10 : rand(1100, 9900) * 10 + (level === 3 ? 0 : 0);
      if (level === 1 || Math.random() < 0.5) {
        const add = pick([5, 10, 20]), ans = bound - add - 1;
        return {
          type: 'number', text: `מה המספר השלם <b>הגדול ביותר</b> שמתאים? ${m('? + ' + add + ' &lt; ' + fmt(bound))}`, answer: ans,
          distractors: cleanDistractors(ans, [ans + 1, bound - add + 1, bound - 1, bound + add], 3),
          hint: `איזה מספר נותן <b>בדיוק</b> ${fmt(bound)}? והתשובה צריכה להיות קטנה ממנו ב-1.`,
          explain: `<ol class="steps"><li>${m(fmt(bound - add) + ' + ' + add + ' = ' + fmt(bound))} – זה שווה, ואנחנו צריכים <b>קטן מ</b>.</li>
            <li>לכן הגדול ביותר: ${m(fmt(bound - add) + ' − 1 = ' + fmt(ans))}</li></ol>`
        };
      }
      const ans = Math.ceil(bound / 10) - 1;
      return {
        type: 'number', text: `מה המספר השלם <b>הגדול ביותר</b> שמתאים? ${m('? × 10 &lt; ' + fmt(bound))}`, answer: ans,
        distractors: cleanDistractors(ans, [ans + 1, bound - 10, bound / 10 + 1, bound - 1], 3),
        hint: `${m(fmt(bound) + ' : 10 = ' + fmt(bound / 10))}. אבל צריך <b>קטן מ</b> – אז אחד פחות.`,
        explain: `<ol class="steps"><li>${m(fmt(bound / 10) + ' × 10 = ' + fmt(bound))} – שווה, לא קטן.</li>
          <li>${m(fmt(ans) + ' × 10 = ' + fmt(ans * 10))} – קטן מ-${fmt(bound)} ✔️</li></ol>`
      };
    }
  };

  const lesson = [
    {
      title: 'מספרים גדולים מאוד 🏙️',
      html: `<p>בישראל גרים כ-<b>10,000,000</b> אנשים – עשרה מיליון! איך קוראים מספר כזה?</p>
        <p>מחלקים אותו ל<b>קבוצות של 3 ספרות</b>, מימין לשמאל: יחידות, אלפים, מיליונים.</p>
        ${pvTable(2100005)}
        <p class="big">${N(2100005)} = שני מיליון מאה אלף וחמש</p>
        <p>💡 הפסיק מפריד בין הקבוצות. בכל קבוצה תמיד יש 3 ספרות (גם 005!).</p>`,
      quiz: { q: 'איך כותבים "מיליון אלף ושישים"?', options: ['1,001,060', '1,160', '1,000,160', '101,060'], answer: '1,001,060' }
    },
    {
      title: 'ערך המקום – כל ספרה במקום שלה 🏠',
      html: `<p>ב-${N(704760)}: הספרה <b>4</b> שווה <b>4,000</b>, כי היא במקום האלפים.</p>
        <p>${m('702,760 + ? = 704,760')} – רק ספרת האלפים השתנתה (2 ← 4), אז הוסיפו ${N(2000)}.</p>
        <div class="example">🔎 טריק: משווים ספרה-ספרה. מה שלא השתנה – לא צריך לחשב!</div>`,
      quiz: { q: '3,413,900 − ? = 3,013,900', options: ['400,000', '40,000', '4,000', '413,900'], answer: '400,000' }
    },
    {
      title: 'עיגול 🎯',
      html: `<p>מעגלים כדי להגיד "בערך". לעשרות אלפים: מסתכלים על ספרת <b>האלפים</b>.</p>
        <ul><li>${N(336789)} ← 6 אלפים (5 ומעלה) ← עולים ל-${N(340000)}</li><li>${N(343210)} ← 3 אלפים (פחות מ-5) ← נשארים ב-${N(340000)}</li></ul>
        <p>כל המספרים מ-${N(335000)} עד ${N(344999)} מתעגלים ל-${N(340000)} 🦋</p>`,
      quiz: { q: 'איזה מספר מתעגל ל-340,000 (לעשרות אלפים)?', options: ['338,500', '346,000', '334,000', '304,000'], answer: '338,500' }
    },
    {
      title: '× ו-: ב-10, 100, 1,000 🔟',
      html: `<ul><li>כופלים ב-100 ← מוסיפים <b>שני אפסים</b>: ${m('140 × 100 = 14,000')}</li>
        <li>מחלקים ב-100 ← מורידים <b>שני אפסים</b>: ${m('40,000 : 100 = 400')}</li></ul>
        <p><b>קשרים בין תרגילים:</b></p>
        <p>${m('32 × 1,000 = 32,000')} ← ${m('32 × 500 = 16,000')} (חצי) ← ${m('32 × 250 = 8,000')} (שוב חצי)</p>`,
      quiz: { q: '? × 100 = 14,000', options: ['140', '1,400', '1,400,000', '13,900'], answer: '140' }
    },
    {
      title: 'סדר פעולות ⚡',
      html: `<p class="big">✖️➗ קודם, ➕➖ אחר כך</p>
        <p>${m('56,350 + 300 : 50')} ← קודם ${m('300 : 50 = 6')} ← ${m('56,350 + 6')}</p>
        <div class="example">💡 כדי להשוות ${m('56,350 + 300 : 50')} ל-${m('56,350 + 6')} לא צריך לחשב הכול: בשני הצדדים יש 56,350, ונשאר להשוות 6 מול 6 ← <b>=</b></div>`,
      quiz: { q: '8 + 5 × 2 = ?', options: ['18', '26', '15', '20'], answer: '18' }
    },
    {
      title: 'סיכום 🏁',
      html: `<ul class="summary">
        <li>🏙️ מספר גדול ← קבוצות של <b>3 ספרות</b> (מיליונים | אלפים | יחידות)</li>
        <li>🔎 מספר חסר ← משווים <b>ספרה מול ספרה</b></li>
        <li>🎯 עיגול ← מסתכלים על הספרה שמימין: 5 ומעלה עולים</li>
        <li>⚖️ פיצוי ← מה שמוסיפים לאחד, מורידים מהשני</li>
        <li>🔟 × ו-: ב-10/100/1,000 ← מוסיפים או מורידים אפסים</li>
        <li>⚡ ✖️➗ לפני ➕➖</li>
        <li>🔝 "הגדול ביותר שקטן מ..." ← מוצאים את השווה, ולוקחים אחד פחות</li></ul>`
    }
  ];

  const method = [
    {
      title: '4 צעדים לכל תרגיל עם מספרים גדולים 👣',
      html: `<ol class="steps big-steps">
        <li>🏙️ <b>מפרקים</b> את המספר לקבוצות של 3 ספרות.</li>
        <li>🔎 <b>משווים</b> ספרה-ספרה ומחפשים מה השתנה.</li>
        <li>🧮 <b>מחשבים</b> רק את החלק שצריך (סדר פעולות: ✖️➗ קודם).</li>
        <li>✔️ <b>בודקים</b> בפעולה ההפוכה.</li></ol>`
    },
    {
      title: 'דוגמה 1: מספר חסר',
      html: `<div class="example">${m('? − 10,000 = 1,333,220')}</div>
        <ol class="steps reveal">
          <li>🏙️ מחפשים את המספר <b>שלפני</b> שהורידו 10,000.</li>
          <li>🔎 הפוך: מוסיפים חזרה 10,000 – רק ספרת עשרות האלפים משתנה (3 ← 4).</li>
          <li>🧮 ${m('1,333,220 + 10,000 = 1,343,220')}</li>
          <li>✔️ בדיקה: ${m('1,343,220 − 10,000 = 1,333,220')}</li></ol>`
    },
    {
      title: 'דוגמה 2: הגדול ביותר',
      html: `<div class="example">${m('? × 10 < 13,600')}</div>
        <ol class="steps reveal">
          <li>🏙️ מה נותן <b>בדיוק</b> 13,600? ${m('1,360 × 10 = 13,600')}</li>
          <li>🔎 אבל צריך <b>קטן מ</b>-13,600, לא שווה.</li>
          <li>🧮 לוקחים אחד פחות: <b>1,359</b></li>
          <li>✔️ ${m('1,359 × 10 = 13,590')}, וזה קטן מ-13,600</li></ol>`
    },
    {
      title: 'דוגמה 3: פיצוי ⚖️',
      html: `<div class="example">${m('287 + 5,097 = ? + 5,100')}</div>
        <ol class="steps reveal">
          <li>🏙️ 5,097 הפך ל-5,100 – גדל ב-3.</li>
          <li>🔎 כדי שהסכום יישאר, המספר השני <b>קטן</b> ב-3.</li>
          <li>🧮 ${m('287 − 3 = 284')}</li>
          <li>✔️ ${m('284 + 5,100 = 5,384')} וגם ${m('287 + 5,097 = 5,384')}</li></ol>`
    }
  ];

  const alternatives = [
    {
      title: 'כסף ושטרות 💵', style: 'story',
      slides: [{
        title: 'מספרים גדולים בכסף',
        html: `<p>דמיינו קופה של בנק: יש בה שטרות של מיליון, של אלף, ומטבעות של שקל.</p>
          <p>${N(701200)}: <b>701</b> שטרות של אלף ועוד <b>200</b> שקלים.</p>
          <p>${N(2100005)}: <b>2</b> שטרות של מיליון, <b>100</b> של אלף, ו-<b>5</b> שקלים.</p>
          <p>💡 "אין שטרות" באמצע? כותבים 0, כדי שהספרות יישארו במקום.</p>`,
        quiz: { q: '5 שטרות של מיליון ו-20 שטרות של אלף = ?', options: ['5,020,000', '520,000', '5,200,000', '50,020,000'], answer: '5,020,000' }
      }]
    },
    {
      title: 'טבלת ערך מקום 🗂️', style: 'visual',
      slides: [{
        title: 'כל ספרה בתא שלה',
        html: `${pvTable(1333220)}<p>${m('1,333,220 + 10,000')}: מוסיפים 1 לתא של <b>עשרות האלפים</b> בלבד ← ${N(1343220)}</p>
          ${pvTable(1343220)}<p>שאר התאים לא זזים!</p>`
      }]
    },
    {
      title: 'קפיצות על הקו 📏', style: 'line',
      slides: [{
        title: 'גודל הקפיצה',
        html: `${numline(['60,000', '?', '?', '?', '62,000'], 4)}
          <p>4 קפיצות שוות מ-60,000 ל-62,000. כל הדרך: 2,000. כל קפיצה: ${m('2,000 : 4 = 500')}</p>
          <p>ממשיכים: 62,500, 63,000, 63,500 🐸</p>`,
        quiz: { q: 'מ-10,000 ל-13,000 ב-3 קפיצות שוות. מה גודל קפיצה?', options: ['1,000', '3,000', '100', '300'], answer: '1,000' }
      }]
    },
    {
      title: 'כללים קצרים 🧩', style: 'steps',
      slides: [{
        title: 'חוקי הזהב',
        html: `<ol class="steps big-steps"><li>3 ספרות בכל קבוצה.</li><li>משווים ספרה-ספרה.</li><li>✖️➗ לפני ➕➖.</li><li>"קטן מ" ← אחד פחות מה"שווה".</li><li>בודקים בפעולה ההפוכה.</li></ol>`
      }]
    }
  ];

  MG.registerTopic({
    id: 'bignum', title: 'מספרים גדולים', subtitle: 'מספרים טבעיים עד מיליונים – הכנה למבחן', icon: '🏙️', grade: 'ה', noCap: true,
    skills: {
      write: { name: 'כתיבה בספרות', icon: '✍️', alt: 0, parentTip: 'הקריאו מספר גדול בקול והילד/ה כותב/ת. התחילו בכסף: "שבע מאות ואחד אלף ומאתיים שקל".' },
      missing: { name: 'מספר חסר', icon: '🔎', alt: 1, parentTip: 'כתבו שני מספרים זה מתחת לזה ושאלו: איזו ספרה השתנתה? רק היא קובעת את המספר החסר.' },
      jump: { name: 'קפיצות על ישר המספרים', icon: '📏', alt: 2, parentTip: 'ציירו קו עם 60,000 ו-62,000 ו-4 קפיצות ביניהם. כמה כל קפיצה?' },
      round: { name: 'עיגול', icon: '🎯', alt: 2, parentTip: 'שאלו: "בערך כמה?" עם מחירים של מוצרים גדולים (מכונית, דירה).' },
      compensate: { name: 'פיצוי (חישוב חכם)', icon: '⚖️', alt: 3, parentTip: 'מאזניים: מוסיפים 3 לצד אחד ומורידים 3 מהשני – הסכום לא זז.' },
      regroup: { name: 'המרה במאונך', icon: '🔁', alt: 1, parentTip: 'פתרו יחד במחברת משבצות: "זוכרים" בחיבור, "פורטים" בחיסור. סמנו בצבע את העמודה עם ההמרה.' },
      ops10: { name: '× ו-: ב-10, 100, 1,000', icon: '🔟', alt: 3, parentTip: 'שחקו "מכונת אפסים": ×100 מוסיפה שני אפסים, :100 מורידה. ואז: 1,000 ← 500 ← 250 (כל פעם חצי).' },
      mult: { name: 'כפל בפילוג', icon: '✖️', alt: 0, parentTip: 'פרקו 33 ל-30 ו-3. ואם יודעים 33×8, אז 33×16 זה פי 2.' },
      order: { name: 'סדר פעולות והשוואה', icon: '⚡', alt: 3, parentTip: 'כשיש אותו מספר בשני הצדדים – מוחקים אותו בראש ומשווים רק את מה שנשאר.' },
      greatest: { name: 'המספר הגדול ביותר', icon: '🔝', alt: 3, parentTip: '"קטן מ" זה לא "שווה". מוצאים את השווה ולוקחים אחד פחות.' }
    },
    generate(skill, level) {
      const q = generators[skill](level);
      q.skill = skill; q.level = level;
      return q;
    },
    lesson, method, alternatives,
    // לפי סדר השאלות בעבודה המסכמת
    testPlan: [['write', 2], ['write', 3], ['missing', 1], ['missing', 2], ['jump', 1], ['round', 3],
      ['compensate', 1], ['regroup', 1], ['ops10', 1], ['mult', 2], ['order', 2], ['greatest', 2]]
  });
})();
