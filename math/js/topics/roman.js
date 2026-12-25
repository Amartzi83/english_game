// =====================================================
// שני נושאים בקובץ אחד: מספרים עשרוניים (דרך כסף) וספרות רומיות (בשיטת חידות, תרגול קל)
// =====================================================
(function () {
  const { rand, pick, m, shuffle, cleanDistractors, dec } = MG.util;
  const R = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  const toRoman = n => { let s = ''; for (const [v, r] of R) while (n >= v) { s += r; n -= v; } return s; };
  const RM = s => `<b class="roman" dir="ltr">${s}</b>`;
  const max = level => (level === 1 ? 12 : level === 2 ? 39 : 100);
  // מסיחים עשרוניים: מחרוזות שונות מהתשובה
  function dd(ans, list) {
    const out = [];
    for (const x of list) { const s = dec(x); if (parseFloat(s) > 0 && Math.abs(parseFloat(s) - parseFloat(ans)) > 1e-9 && !out.includes(s)) out.push(s); }
    let k = 1;
    while (out.length < 3) { const s = dec(parseFloat(ans) + k * 0.1); if (!out.includes(s)) out.push(s); k++; }
    return out.slice(0, 3);
  }
  // הסבר: פירוק מספר רומי לחלקים
  const breakdown = n => { const parts = []; let x = n; for (const [v, r] of R) while (x >= v) { parts.push(`${RM(r)} = ${v}`); x -= v; } return parts.join(' , '); };
  // כמו בחוברת: 14 = 10 + (5 − 1), 19 = 10 + (10 − 1), 7 = 5 + 1 + 1
  function wb(n) {
    const parts = [];
    let t = Math.floor(n / 10), u = n % 10;
    if (t === 4) parts.push('(50 − 10)'); else for (let i = 0; i < t; i++) parts.push('10');
    if (u === 9) parts.push('(10 − 1)'); else if (u === 4) parts.push('(5 − 1)');
    else { if (u >= 5) { parts.push('5'); u -= 5; } for (let i = 0; i < u; i++) parts.push('1'); }
    return `<span dir="ltr">${parts.join(' + ')}</span>`;
  }
  const CLUES = { I: 'אצבע אחת ☝️', V: 'יד פתוחה – 5 אצבעות ✋', X: 'שתי ידיים מוצלבות – 10 🙌', L: 'חצי ממאה – 50', C: 'Centum – מאה 💯' };

  const generators = {
    // ---------- עשרוניים ----------
    // כסף: שקלים ואגורות
    money(level) {
      const sh = rand(1, level === 1 ? 9 : 49), ag = level === 1 ? pick([10, 20, 50, 90]) : rand(1, 99);
      const v = dec(sh + ag / 100);
      return {
        type: 'decimal', text: `🪙 בקופה יש ${sh} שקלים ו־${ag} אגורות. כתבו כמספר עשרוני (בשקלים):`, answer: v,
        distractors: dd(v, [sh + ag / 10, sh + ag / 1000, ag + sh / 100, sh + 1 + ag / 100]),
        hint: 'בשקל יש 100 אגורות. האגורות הן המאיות – שתי ספרות אחרי הנקודה.',
        explain: `<p>${ag} אגורות = ${m(dec(ag / 100))} שקל, כי בשקל 100 אגורות.</p><p class="big">${m(sh + ' + ' + dec(ag / 100) + ' = ' + v)} ₪</p>`
      };
    },
    // השוואה
    dcompare(level) {
      const w = rand(0, 9);
      let a, b;
      if (level === 1) { a = w + rand(1, 9) / 10; b = w + rand(1, 9) / 10; }
      else { a = w + rand(1, 9) / 10; b = w + rand(11, 99) / 100; }
      const sign = Math.abs(a - b) < 1e-9 ? '=' : a > b ? '>' : '<';
      return {
        type: 'choice', text: `השלימו <span dir="ltr">&lt;</span> או <span dir="ltr">&gt;</span> או <span dir="ltr">=</span>:<br><span class="big">${m(dec(a) + '  ___  ' + dec(b))}</span>`,
        answer: sign, choices: ['<', '>', '='],
        hint: 'משווים קודם את השלמים, אחר כך העשיריות (הספרה הראשונה אחרי הנקודה), ואז המאיות. מספר ספרות ארוך לא אומר גדול יותר!',
        explain: `<p>אפשר להוסיף 0 בסוף כדי שיהיו אותן ספרות: ${m(Number(a).toFixed(2) + ' ' + sign + ' ' + Number(b).toFixed(2))}</p>`
      };
    },
    // חיבור וחיסור
    dadd(level) {
      const a = rand(10, level === 1 ? 50 : 99) / 10, b = rand(1, level === 1 ? 9 : 49) / 10, plus = level === 1 || Math.random() < 0.5;
      const v = dec(plus ? a + b : Math.max(a, b) - Math.min(a, b));
      const [x, y] = plus ? [a, b] : [Math.max(a, b), Math.min(a, b)];
      return {
        type: 'decimal', text: `חשבו: ${m(dec(x) + (plus ? ' + ' : ' − ') + dec(y))}`, answer: v,
        distractors: dd(v, [parseFloat(v) + 1, parseFloat(v) - 0.1, parseFloat(v) * 10, parseFloat(v) + 0.01]),
        hint: 'מיישרים את הנקודות זו מתחת לזו, ומחשבים כמו מספרים רגילים.',
        explain: `<p>מיישרים לפי הנקודה:</p><p class="big">${m(dec(x) + (plus ? ' + ' : ' − ') + dec(y) + ' = ' + v)}</p><div class="example">💡 כמו כסף: ${dec(x)} ₪ ${plus ? 'ועוד' : 'פחות'} ${dec(y)} ₪</div>`
      };
    },
    // ---------- ספרות רומיות – כמו בחוברת (הכרת השיטה הרומית) ----------
    // 1. חברו בקו: איזה מספר רומי מתאים למספר?
    rmatch(level) {
      const n = rand(1, level === 1 ? 10 : level === 2 ? 20 : 39), r = toRoman(n);
      const pool = new Set();
      for (const x of shuffle([n + 1, n - 1, n + 10, n - 10, n + 5, n - 5, n + 9]).filter(x => x >= 1 && x <= 49)) if (pool.size < 3) pool.add(toRoman(x));
      return {
        type: 'choice', text: `✏️ מתחו קו מהמספר <b>${n}</b> אל המספר הרומי שלו:`, answer: r, choices: shuffle([r, ...pool]),
        hint: 'I = 1, V = 5, X = 10. מפרקים את המספר: כמה עשרות? ומה נשאר?',
        explain: `<p class="big">${n} = ${wb(n)}</p><p>לכן ${n} = ${RM(r)}</p>`
      };
    },
    // 2. השלימו את הטבלה (כמו טבלת 1–20 בחוברת)
    rtable(level) {
      const startBlock = rand(0, level === 1 ? 1 : level === 2 ? 3 : 7) * 5 + 1;
      const rows = [0, 1, 2, 3, 4].map(i => startBlock + i);
      const miss = pick(rows), askRoman = level === 1 ? true : Math.random() < 0.6;
      const table = `<table class="ptable rtab" dir="ltr">${rows.map(x => `<tr><td>${x === miss && !askRoman ? '<b>?</b>' : x}</td><td>${x === miss && askRoman ? '<b>?</b>' : RM(toRoman(x))}</td></tr>`).join('')}</table>`;
      if (askRoman) {
        const r = toRoman(miss), wrong = new Set();
        for (const x of shuffle([miss + 1, miss - 1, miss + 10, miss + 5, miss - 5])) if (x >= 1 && x <= 49 && wrong.size < 2) wrong.add(toRoman(x));
        if (miss % 5 === 4) wrong.add(r.replace('IV', 'IIII').replace('IX', 'VIIII'));
        while (wrong.size < 3) wrong.add(toRoman(miss + 2 + wrong.size));
        return {
          type: 'choice', text: `📋 השלימו בטבלה את המספר החסר בספרות רומיות:${table}`, answer: r, choices: shuffle([r, ...[...wrong].slice(0, 3)]),
          hint: 'הסתכלו על השורה שלפני ועל השורה שאחרי – כל שורה גדלה ב־1.',
          explain: `<p>${miss} = ${wb(miss)} = ${RM(r)}</p><div class="example">⚠️ לא כותבים אותה ספרה 4 פעמים: 4 = ${RM('IV')}, 9 = ${RM('IX')}, 14 = ${RM('XIV')}</div>`
        };
      }
      return {
        type: 'number', text: `📋 השלימו בטבלה את המספר החסר בספרות שלנו:${table}`, answer: miss,
        distractors: cleanDistractors(miss, [miss + 1, miss - 1, miss + 10, miss + 5], 3),
        hint: 'קראו את המספר הרומי שבשורה, או ספרו מהשורה שלפניה.',
        explain: `<p>${RM(toRoman(miss))} = ${wb(miss)} = <b>${miss}</b></p>`
      };
    },
    // 3. כתבו בשיטה הרומית (כמו תרגיל 3 בחוברת: 2, 7, 9, 11, 12, 21, 25, 30, 39)
    rwrite2(level) {
      const n = level === 1 ? rand(2, 12) : level === 2 ? rand(13, 39) : rand(13, 49), r = toRoman(n);
      const wrong = new Set();
      for (const t of [r.replace('IX', 'VIIII').replace('IV', 'IIII').replace('XL', 'XXXX'), r + 'I', toRoman(n + 1), toRoman(n - 1), toRoman(n + 10 <= 49 ? n + 10 : n - 10), 'I' + r])
        if (t !== r && wrong.size < 3) wrong.add(t);
      return {
        type: 'choice', text: `✍️ כתבו בשיטה הרומית: <b>${n} = ?</b>`, answer: r, choices: shuffle([r, ...wrong]),
        hint: 'קודם כותבים את העשרות (X), ואחר כך את האחדות. 4 = IV, 9 = IX.',
        explain: `<p class="big">${n} = ${wb(n)}</p><p>${n} = ${RM(r)}</p><div class="example">🔎 בדיקה: אין ספרה שכתובה יותר מ־3 פעמים ברצף.</div>`
      };
    },
    // 4. מספר רומי → מספר בשיטה העשרונית (לפי הכללים: 10 + (5 − 1))
    rread2(level) {
      const n = rand(level === 1 ? 1 : 10, level === 1 ? 20 : level === 2 ? 39 : 49), r = toRoman(n);
      return {
        type: 'number', text: `🔢 כמה זה בשיטה העשרונית? ${RM(r)} = ?`, answer: n,
        distractors: cleanDistractors(n, [n + 2, n - 2, n + 10, n > 10 ? n - 10 : n + 5], 3),
        hint: 'מחברים את ערכי הספרות משמאל לימין. ספרה קטנה <b>לפני</b> גדולה – מחסרים אותה.',
        explain: `<p class="big">${RM(r)} = ${wb(n)} = <b>${n}</b></p>`
      };
    },
    // 5. כתבו את התרגיל בשיטה העשרונית ופתרו (כמו תרגיל 4 בחוברת – התשובה בדגלים הרומיים)
    rcalc(level) {
      let a, b, op;
      if (level === 1) { op = '+'; a = rand(1, 12); b = rand(1, 12); }
      else if (level === 2) { op = pick(['+', '−']); a = rand(5, 25); b = rand(1, op === '−' ? a - 1 : 20); }
      else { op = pick(['×', ':', '+', '−']); if (op === '×') { a = rand(2, 6); b = rand(2, 5); } else if (op === ':') { b = rand(2, 4); a = b * rand(2, 6); } else { a = rand(10, 30); b = rand(2, op === '−' ? a - 1 : 15); } }
      const v = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b, r = toRoman(v);
      const wrong = new Set();
      for (const x of shuffle([v + 1, v - 1, v + 10, v - 10, v + 2]).filter(x => x >= 1 && x <= 49)) if (wrong.size < 3) wrong.add(toRoman(x));
      return {
        type: 'choice', text: `🚩 כתבו את התרגיל בשיטה העשרונית ופתרו. איזה דגל מתאים לתוצאה?<br><span class="big">${RM(toRoman(a))} ${op} ${RM(toRoman(b))} = ?</span>`,
        answer: r, choices: shuffle([r, ...wrong]),
        hint: `קודם הופכים: ${RM(toRoman(a))} = ? ו־${RM(toRoman(b))} = ?. פותרים, ואז כותבים את התוצאה ברומית.`,
        explain: `<ol class="steps"><li>${RM(toRoman(a))} ${op} ${RM(toRoman(b))}</li><li>${m(a + ' ' + op + ' ' + b + ' = ' + v)}</li><li>${v} = ${RM(r)} 🚩</li></ol>`
      };
    },
    // ---------- ספרות רומיות (חידות) ----------
    // חידה: איזה מספר אני?
    rread(level) {
      const n = rand(1, max(level)), r = toRoman(n);
      return {
        type: 'number', text: `🕵️ חידה! על שער של טירה עתיקה כתוב ${RM(r)}.<br>איזה מספר מסתתר כאן?`, answer: n,
        distractors: cleanDistractors(n, [n + 1, n - 1, n + 10, n > 10 ? n - 10 : n + 5], 3),
        hint: 'אות קטנה <b>אחרי</b> גדולה – מוסיפים. אות קטנה <b>לפני</b> גדולה – מורידים (IV = 5 − 1).',
        explain: `<p>מפרקים לחלקים: ${breakdown(n)}</p><p class="big">${RM(r)} = ${n}</p>`
      };
    },
    // חידה: כתבו ברומית (בחירה)
    rwrite(level) {
      const n = rand(2, max(level)), r = toRoman(n);
      const wrong = new Set();
      const tries = [r + 'I', r.replace(/IV/, 'IIII').replace(/IX/, 'VIIII'), 'I' + r, r.length > 1 ? r.slice(1) : r + 'V', toRoman(n + 1), toRoman(Math.max(1, n - 1)), r.split('').reverse().join('')];
      for (const t of tries) if (t !== r && t && wrong.size < 3) wrong.add(t);
      return {
        type: 'choice', text: `🏛️ השעון של המלך מראה את השעה <b>${n}</b>… אבל רק בספרות רומיות!<br>איך כותבים ${n}?`,
        answer: r, choices: shuffle([r, ...wrong]),
        hint: `מתחילים מהחלק הגדול: ${n >= 10 ? 'כמה עשרות (X)?' : 'יש 5 (V)?'} ואחר כך מוסיפים את השאר.`,
        explain: `<p>${n} = ${breakdown(n)}</p><p class="big">${n} = ${RM(r)}</p><div class="example">⚠️ לא כותבים אותה אות יותר מ־3 פעמים ברצף: 4 = IV ולא IIII</div>`
      };
    },
    // חידות היגיון עם ספרות רומיות
    rriddle(level) {
      const kind = pick(level === 1 ? ['letter', 'sum'] : level === 2 ? ['sum', 'bigger', 'letter'] : ['sum', 'bigger', 'age']);
      if (kind === 'letter') {
        const [L, v] = pick([['I', 1], ['V', 5], ['X', 10]].concat(level > 1 ? [['L', 50], ['C', 100]] : []));
        return {
          type: 'number', text: `🔐 חידה: אני אות רומית. ${CLUES[L]}<br>אני ${RM(L)}. כמה אני שווה?`, answer: v,
          distractors: cleanDistractors(v, [1, 5, 10, 50, 100].filter(x => x !== v), 3),
          hint: 'I = 1, V = 5, X = 10, L = 50, C = 100',
          explain: `<p>${RM(L)} = ${v}</p><table class="ptable"><tr><td>${RM('I')}</td><td>${RM('V')}</td><td>${RM('X')}</td><td>${RM('L')}</td><td>${RM('C')}</td></tr><tr><td>1</td><td>5</td><td>10</td><td>50</td><td>100</td></tr></table>`
        };
      }
      if (kind === 'sum') {
        const a = rand(1, level === 1 ? 5 : 20), b = rand(1, level === 1 ? 5 : 20), s = a + b;
        return {
          type: 'number', text: `🧙 הקוסם הרומי אומר: "${RM(toRoman(a))} ועוד ${RM(toRoman(b))} – כמה זה?"`, answer: s,
          distractors: cleanDistractors(s, [s + 1, s - 1, s + 5, Math.abs(a - b) || s + 2], 3),
          hint: 'קודם הופכים כל מספר רומי למספר רגיל, ואז מחברים.',
          explain: `<p>${RM(toRoman(a))} = ${a}, ${RM(toRoman(b))} = ${b}</p><p class="big">${m(a + ' + ' + b + ' = ' + s)} = ${RM(toRoman(s))}</p>`
        };
      }
      if (kind === 'bigger') {
        let a = rand(4, max(level)), b = rand(4, max(level));
        while (b === a) b = rand(4, max(level));
        const big = Math.max(a, b);
        return {
          type: 'choice', text: `🗝️ שתי תיבות אוצר. על אחת כתוב ${RM(toRoman(a))} ועל השנייה ${RM(toRoman(b))} מטבעות.<br>באיזו תיבה <b>יותר</b> מטבעות?`,
          answer: toRoman(big), choices: shuffle([toRoman(a), toRoman(b)]),
          hint: 'מספר ארוך יותר ברומית הוא לא בהכרח גדול יותר! הופכים למספרים רגילים ומשווים.',
          explain: `<p>${RM(toRoman(a))} = ${a}, ${RM(toRoman(b))} = ${b}. הגדול: ${RM(toRoman(big))} = ${big}</p>`
        };
      }
      const age = rand(9, 12), add = pick([10, 20, 30]), y = age + add;
      return {
        type: 'number', text: `🎂 חידה: עכשיו אני בן ${RM(toRoman(age))}. בעוד ${RM(toRoman(add))} שנים, בן כמה אהיה?`, answer: y,
        distractors: cleanDistractors(y, [y + 1, y - 10, age + add / 10, y + 10], 3),
        hint: 'הופכים את שני המספרים למספרים רגילים ומחברים.',
        explain: `<p>${RM(toRoman(age))} = ${age}, ${RM(toRoman(add))} = ${add}</p><p class="big">${m(age + ' + ' + add + ' = ' + y)} = ${RM(toRoman(y))}</p>`
      };
    }
  };

  const lesson = [
    {
      title: 'מספרים עשרוניים = כסף 🪙',
      html: `<p>${m('3.50')} ₪ = 3 שקלים ו־50 אגורות.</p>
        <ul><li>הספרה הראשונה אחרי הנקודה: <b>עשיריות</b> (10 אגורות)</li><li>הספרה השנייה: <b>מאיות</b> (אגורה אחת)</li></ul>
        <div class="example">💡 ${m('0.5 = 0.50')} – אפס בסוף לא משנה את המספר.</div>`,
      quiz: { q: '2 שקלים ו־5 אגורות = ?', options: ['2.05', '2.5', '2.50', '25'], answer: '2.05' }
    },
    {
      title: 'השוואה וחיבור עשרוניים ⚖️',
      html: `<p>${m('0.7 ___ 0.65')}? משלימים אפס: ${m('0.70 > 0.65')} – כי 70 אגורות יותר מ־65.</p>
        <p>חיבור: מיישרים נקודה מתחת לנקודה: ${m('2.4 + 1.3 = 3.7')}</p>`,
      quiz: { q: 'מה גדול יותר?', options: ['0.8', '0.75', 'שווים'], answer: '0.8' }
    },
    {
      title: 'ספרות רומיות – קוד סודי 🏛️',
      html: `<p>לפני 2,000 שנה ברומא כתבו מספרים באותיות! עד היום רואים אותן בשעונים ובספרים.</p>
        <table class="ptable"><tr><td>${RM('I')}</td><td>${RM('V')}</td><td>${RM('X')}</td><td>${RM('L')}</td><td>${RM('C')}</td></tr><tr><td>1</td><td>5</td><td>10</td><td>50</td><td>100</td></tr></table>
        <p>☝️ I = אצבע אחת, ✋ V = יד פתוחה (5), 🙌 X = שתי ידיים (10)</p>`,
      quiz: { q: 'כמה שווה X?', options: ['10', '5', '1', '100'], answer: '10' }
    },
    {
      title: 'חוקי הקוד 🔐',
      html: `<ul><li>אות קטנה <b>אחרי</b> גדולה ← מוסיפים: ${RM('VI')} = 5 + 1 = 6, ${RM('XII')} = 12</li>
        <li>אות קטנה <b>לפני</b> גדולה ← מורידים: ${RM('IV')} = 5 − 1 = 4, ${RM('IX')} = 9</li>
        <li>אותה אות לכל היותר <b>3 פעמים</b> ברצף: ${RM('III')} = 3, אבל 4 = ${RM('IV')}</li></ul>`,
      quiz: { q: 'כמה זה XIV?', options: ['14', '16', '11', '4'], answer: '14' }
    },
    {
      title: 'סיכום 🏁',
      html: `<ul class="summary"><li>🪙 עשרוני = שקלים ואגורות. עשיריות, ואז מאיות.</li><li>⚖️ משווים ספרה-ספרה משמאל, משלימים אפסים.</li>
        <li>➕ מיישרים נקודה מתחת לנקודה.</li><li>🏛️ I=1, V=5, X=10, L=50, C=100</li><li>🔐 קטן אחרי גדול – מוסיפים. קטן לפני גדול – מורידים.</li></ul>`
    }
  ];

  const method = [
    {
      title: 'איך פותרים חידה רומית? 🕵️',
      html: `<ol class="steps big-steps"><li>🔍 קוראים משמאל לימין.</li><li>✂️ מפרקים לחלקים מוכרים (X, IX, V, IV, I).</li><li>➕ מחברים את החלקים.</li><li>✔️ בודקים: אין אות 4 פעמים ברצף?</li></ol>`
    },
    {
      title: 'דוגמה: XXIV',
      html: `<div class="example">${RM('XXIV')} = ?</div>
        <ol class="steps reveal"><li>🔍 X, X, I, V</li><li>✂️ ${RM('X')} ${RM('X')} ${RM('IV')}</li><li>➕ 10 + 10 + 4 = <b>24</b></li><li>✔️ I לפני V – מורידים, נכון!</li></ol>`
    },
    {
      title: 'דוגמה: 3.45 + 1.2',
      html: `<ol class="steps reveal"><li>🔍 יש מאיות רק ב־3.45 – משלימים: 1.20</li><li>✂️ מיישרים נקודות</li><li>➕ ${m('3.45 + 1.20 = 4.65')}</li><li>✔️ כמו 3.45 ₪ ועוד 1.20 ₪</li></ol>`
    }
  ];

  const alternatives = [
    { title: 'יד וידיים ✋', style: 'visual', slides: [{ title: 'סופרים באצבעות', html: `<p>☝️ ${RM('I')} = 1, ☝️☝️ ${RM('II')} = 2, ✋ ${RM('V')} = 5, ✋☝️ ${RM('VI')} = 6, 🙌 ${RM('X')} = 10</p><p>אצבע <b>לפני</b> היד (☝️✋) = חסרה אצבע אחת ל־5 ← ${RM('IV')} = 4</p>` }] },
    { title: 'מסע בזמן 🏺', style: 'story', slides: [{ title: 'ילד ברומא', html: `<p>מרקוס, ילד רומי, רוצה לקנות ${RM('VII')} תפוחים. למוכר יש ${RM('X')} תפוחים. כמה יישארו? 10 − 7 = 3 = ${RM('III')} 🍎</p>`, quiz: { q: 'מרקוס בן IX. בן כמה הוא?', options: ['9', '11', '4', '19'], answer: '9' } }] },
    { title: 'על הקו 📏', style: 'line', slides: [{ title: 'עשרוניים על הסרגל', html: `<div class="numline" dir="ltr"><span>1</span><span class="jump">➜</span><span>1.1</span><span class="jump">➜</span><span>1.2</span><span class="jump">…</span><span class="land">1.5</span><span class="jump">…</span><span>2</span></div><p>בין 1 ל־2 יש 10 קפיצות של עשירית. 1.5 בדיוק באמצע.</p>` }] },
    { title: 'כללים קצרים 🧩', style: 'steps', slides: [{ title: 'לזכור', html: `<ol class="steps big-steps"><li>שקלים.אגורות</li><li>מיישרים נקודות</li><li>I V X L C = 1 5 10 50 100</li><li>קטן לפני גדול = מורידים</li></ol>` }] }
  ];

  const RL = (r) => RM(r);
  const decSummary = { title: 'סיכום 🏁', html: `<ul class="summary"><li>🪙 עשרוני = שקלים ואגורות: עשיריות, ואז מאיות.</li><li>⚖️ משווים ספרה-ספרה משמאל, ומשלימים אפסים.</li><li>➕ מיישרים נקודה מתחת לנקודה.</li></ul>` };
  const romSummary = { title: 'סיכום 🏁', html: `<ul class="summary"><li>🏛️ ${RL('I')}=1, ${RL('V')}=5, ${RL('X')}=10, ${RL('L')}=50, ${RL('C')}=100</li><li>➕ קטן <b>אחרי</b> גדול – מוסיפים.</li><li>➖ קטן <b>לפני</b> גדול – מורידים.</li><li>3️⃣ אותה אות לכל היותר 3 פעמים ברצף.</li></ul>` };
  const decRules = { title: 'כללים קצרים 🧩', style: 'steps', slides: [{ title: 'לזכור', html: `<ol class="steps big-steps"><li>שקלים.אגורות</li><li>משלימים אפס בסוף כדי להשוות</li><li>מיישרים נקודות בחיבור ובחיסור</li></ol>` }] };
  const decMoney = { title: 'בחנות 🛍️', style: 'story', slides: [{ title: 'קונים בקיוסק', html: `<p>ארטיק עולה ${m('4.50')} ₪ ומסטיק ${m('1.20')} ₪. יחד: ${m('4.50 + 1.20 = 5.70')} ₪.</p><p>מה יקר יותר, ${m('0.9')} ₪ או ${m('0.85')} ₪? ${m('0.90 > 0.85')} – 90 אגורות יותר מ־85.</p>`, quiz: { q: '3.40 ₪ + 2.50 ₪ = ?', options: ['5.90', '5.09', '59', '6.90'], answer: '5.90' } }] };
  const romRules = { title: 'כללים קצרים 🧩', style: 'steps', slides: [{ title: 'לזכור', html: `<ol class="steps big-steps"><li>I V X L C = 1 5 10 50 100</li><li>קטן אחרי גדול = מוסיפים</li><li>קטן לפני גדול = מורידים</li><li>לא יותר מ־3 אותיות זהות ברצף</li></ol>` }] };
  const romLine = { title: 'שעון רומי 🕰️', style: 'line', slides: [{ title: 'סביב השעון', html: `<div class="numline" dir="ltr"><span>${RL('I')}</span><span class="jump">➜</span><span>${RL('II')}</span><span class="jump">➜</span><span>${RL('III')}</span><span class="jump">➜</span><span class="land">${RL('IV')}</span><span class="jump">➜</span><span>${RL('V')}</span><span class="jump">➜</span><span>${RL('VI')}</span></div><p>אחרי ${RL('III')} לא כותבים IIII, אלא ${RL('IV')} – אחד לפני חמש.</p>` }] };

  const romLessons = [
    { title: 'הכרת השיטה הרומית 🏛️', html: `<p>הספרות הרומיות הן הסימנים שהשתמשו בהם לכתיבת מספרים בשיטה הרומית:</p>
        <table class="ptable"><tr><td>${RM('I')}</td><td>${RM('V')}</td><td>${RM('X')}</td></tr><tr><td>1</td><td>5</td><td>10</td></tr></table>
        <p>☝️ ${RM('I')} = אצבע אחת, ✋ ${RM('V')} = יד פתוחה, 🙌 ${RM('X')} = שתי ידיים</p>
        <table class="ptable rtab" dir="ltr"><tr><td>1</td><td>${RM('I')}</td><td>6</td><td>${RM('VI')}</td><td>11</td><td>${RM('XI')}</td><td>16</td><td>${RM('XVI')}</td></tr>
        <tr><td>2</td><td>${RM('II')}</td><td>7</td><td>${RM('VII')}</td><td>12</td><td>${RM('XII')}</td><td>17</td><td>${RM('XVII')}</td></tr>
        <tr><td>3</td><td>${RM('III')}</td><td>8</td><td>${RM('VIII')}</td><td>13</td><td>${RM('XIII')}</td><td>18</td><td>${RM('XVIII')}</td></tr>
        <tr><td>4</td><td>${RM('IV')}</td><td>9</td><td>${RM('IX')}</td><td>14</td><td>${RM('XIV')}</td><td>19</td><td>${RM('XIX')}</td></tr>
        <tr><td>5</td><td>${RM('V')}</td><td>10</td><td>${RM('X')}</td><td>15</td><td>${RM('XV')}</td><td>20</td><td>${RM('XX')}</td></tr></table>`,
      quiz: { q: 'כמה זה XII?', options: ['12', '7', '21', '3'], answer: '12' } },
    { title: 'כללים לחישוב ערך של מספר בשיטה הרומית ⚠️', html: `<p>בשיטה הרומית <b>מחברים</b> את ערכי הספרות של מספר משמאל לימין. אולם אם יש במספר ספרה שערכה <b>קטן</b> מערך הספרה שמימינה, <b>מחסרים</b> את ערכה מהספרה שמימינה במקום לחבר אותה.</p>
        <div class="example" dir="ltr">${RM('VI')} = 5 + 1 = 6<br>${RM('IV')} = 5 − 1 = 4<br>${RM('XIII')} = 10 + 1 + 1 + 1 = 13<br>${RM('XVI')} = 10 + 5 + 1 = 16<br>${RM('XIV')} = 10 + (5 − 1) = 14<br>${RM('XIX')} = 10 + (10 − 1) = 19</div>`,
      quiz: { q: 'XIX = ?', options: ['19', '21', '11', '9'], answer: '19' } },
    { title: 'דיון: למה 4 נכתב IV? 💬', html: `<ul><li>אפשר היה לכתוב 4 = IIII, אבל ברומית <b>לא כותבים אותה ספרה יותר מ־3 פעמים</b> ברצף.</li>
        <li>לכן 4 = אחד <b>לפני</b> חמש: ${RM('IV')} = 5 − 1</li><li>9 = אחד לפני עשר: ${RM('IX')} = 10 − 1</li><li>14 = עשר ועוד ארבע: ${RM('XIV')}</li></ul>
        <div class="example">🔎 בדיקה כמו בחוברת: האם כתבתם את הספרה X ארבע פעמים ברצף? אם כן – משהו לא בסדר!</div>`,
      quiz: { q: 'איך כותבים 9?', options: ['IX', 'VIIII', 'XI', 'IIX'], answer: 'IX' } },
    { title: 'תרגילים בספרות רומיות 🚩', html: `<p>כותבים את התרגיל בשיטה העשרונית, פותרים, וכותבים את התוצאה ברומית:</p>
        <div class="example" dir="ltr">${RM('II')} + ${RM('VII')} = ${RM('IX')}<br>2 + 7 = 9</div>
        <p>${RM('V')} × ${RM('III')} ← 5 × 3 = 15 ← ${RM('XV')} 🚩</p>`,
      quiz: { q: 'XI − VII = ?', options: ['IV', 'VI', 'XVIII', 'III'], answer: 'IV' } },
    romSummary
  ];

  MG.registerTopic({
    id: 'decmoney', title: 'מספרים עשרוניים', subtitle: 'עשרוניים דרך כסף: כתיבה, השוואה וחיבור', icon: '🪙', grade: 'ה', noCap: true,
    skills: {
      money: { name: 'עשרוניים בכסף', icon: '🪙', alt: 1, parentTip: 'שחקו בחנות: 3 שקלים ו־50 אגורות = 3.50 ₪.' },
      dcompare: { name: 'השוואת עשרוניים', icon: '⚖️', alt: 0, parentTip: 'משלימים אפס בסוף (0.7 = 0.70) ומשווים כמו אגורות.' },
      dadd: { name: 'חיבור וחיסור עשרוניים', icon: '➕', alt: 2, parentTip: 'כתבו במחברת: נקודה מתחת לנקודה.' }
    },
    generate(skill, level) { const q = generators[skill](level); q.skill = skill; q.level = level; return q; },
    lesson: [lesson[0], lesson[1], decSummary], method: [method[2]], alternatives: [alternatives[2], decMoney, decRules],
    testPlan: [['money', 1], ['money', 2], ['money', 3], ['dcompare', 1], ['dcompare', 1], ['dcompare', 2], ['dcompare', 3],
      ['dadd', 1], ['dadd', 1], ['dadd', 2], ['dadd', 2], ['dadd', 3]]
  });

  MG.registerTopic({
    id: 'roman', title: 'ספרות רומיות', subtitle: 'הכרת השיטה הרומית – כמו בחוברת, עם עוד תרגול', icon: '🏛️', grade: 'ה', noCap: true,
    skills: {
      rmatch: { name: 'מתיחת קו: מספר ↔ רומי', icon: '✏️', alt: 0, parentTip: 'כתבו על פתקים 3, 7, 12, 20 ובפתקים אחרים את הרומיים – וחברו זוגות.' },
      rtable: { name: 'השלמת הטבלה', icon: '📋', alt: 2, parentTip: 'כתבו יחד את טבלת 1–20 ברומית, כמו בחוברת.' },
      rwrite2: { name: 'כתבו בשיטה הרומית', icon: '✍️', alt: 0, parentTip: 'כתבו את גיל הילד/ה ואת התאריך ברומית. בדקו שאין ספרה 4 פעמים ברצף.' },
      rread2: { name: 'מרומית לעשרונית', icon: '🔢', alt: 3, parentTip: 'קראו ספרות רומיות בשעון או בפרקים של ספר: XIV = 10 + (5 − 1).' },
      rcalc: { name: 'תרגילים ברומית (דגלים)', icon: '🚩', alt: 1, parentTip: 'כתבו תרגיל ברומית (II + VII). הילד/ה כותב/ת בספרות שלנו, פותר/ת, ומחזיר/ה לרומית.' },
      rriddle: { name: 'חידות רומיות (בונוס)', icon: '🔐', alt: 1, parentTip: 'המציאו חידה: "אני X ועוד V – מי אני?"' }
    },
    generate(skill, level) { const q = generators[skill](level); q.skill = skill; q.level = level; return q; },
    lesson: romLessons, method: [method[0], method[1]], alternatives: [alternatives[0], alternatives[1], romLine, romRules],
    // לפי סדר התרגילים בחוברת: מתיחת קווים, טבלה, כתיבה ברומית, תרגילים עם דגלים
    testPlan: [['rmatch', 1], ['rmatch', 2], ['rtable', 1], ['rtable', 2], ['rwrite2', 1], ['rwrite2', 1], ['rwrite2', 2],
      ['rread2', 1], ['rread2', 2], ['rcalc', 1], ['rcalc', 2], ['rcalc', 3]]
  });
})();
