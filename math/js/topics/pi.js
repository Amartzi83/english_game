// =====================================================
// נושא: "פי" – פי כמה גדול, פי כמה קטן
// כל נושא חדש בנוי באותו מבנה – ראו README.md
// =====================================================
(function () {
  const { rand, pick, m, bar, groups, cleanDistractors } = MG.util;

  const NAMES = ['נועה', 'תמר', 'ליה', 'מאיה', 'שירה', 'יעל', 'אורי', 'רון', 'גיל', 'איתי', 'עומר', 'הילה', 'אלה', 'דניאל'];
  const ITEMS = [
    { p: 'מדבקות', e: '⭐' }, { p: 'גולות', e: '🔵' }, { p: 'עפרונות', e: '✏️' }, { p: 'ספרים', e: '📚' },
    { p: 'קלפים', e: '🃏' }, { p: 'סוכריות', e: '🍬' }, { p: 'חרוזים', e: '📿' }, { p: 'תפוחים', e: '🍎' }
  ];
  function twoNames() {
    const a = pick(NAMES);
    let b = pick(NAMES);
    while (b === a) b = pick(NAMES);
    return [a, b];
  }
  // טווחים לפי רמת קושי: 1 קל, 2 בינוני, 3 קשה
  function base(level) { return level === 1 ? rand(2, 10) : level === 2 ? rand(4, 15) : rand(11, 40); }
  function factor(level) { return level === 1 ? rand(2, 5) : level === 2 ? rand(3, 9) : rand(4, 9); }

  // ---------------- מחוללי תרגילים ----------------
  const generators = {
    // פי X גדול  ← כפל
    bigger(level) {
      const b = base(level), x = factor(level), ans = b * x;
      const [A, B] = twoNames(); const it = pick(ITEMS);
      const text = level === 1 && Math.random() < 0.5
        ? `איזה מספר גדול פי ${x} מ-${b}?`
        : pick([
          `ל${A} יש ${b} ${it.p}. ל${B} יש פי ${x} יותר ${it.p}. כמה ${it.p} יש ל${B}?`,
          `שיח גובהו ${b} ס"מ. עץ גבוה ממנו פי ${x}. מה גובה העץ (בס"מ)?`,
          `איזה מספר גדול פי ${x} מ-${b}?`
        ]);
      return {
        type: 'number', text, answer: ans,
        distractors: cleanDistractors(ans, [b + x, b * (x + 1), b * (x - 1), ans + 10, ans - 1], 3),
        hint: `"גדול פי" ← כפל! כמה זה ${m(b + ' × ' + x)}?`,
        explain: `<ol class="steps">
          <li>המילים <b>"גדול פי ${x}"</b> (או "פי ${x} יותר") אומרות: לוקחים את ${b} <b>${x} פעמים</b>.</li>
          <li>זה כפל: ${m(b + ' × ' + x + ' = ' + ans)}</li>
          <li>בדיקה: ${ans} גדול מ-${b}? כן ✔️ ${m(ans + ' : ' + x + ' = ' + b)}</li>
        </ol>
        ${x <= 9 && b <= 15 ? bar('המקור', 1, b, 'c1') + bar('פי ' + x, x, b, 'c2') : ''}`
      };
    },

    // פי X קטן  ← חילוק
    smaller(level) {
      const a = base(level), x = factor(level), n = a * x;
      const [A, B] = twoNames(); const it = pick(ITEMS);
      const text = pick([
        `איזה מספר קטן פי ${x} מ-${n}?`,
        `ל${A} יש ${n} ${it.p}. ל${B} יש פי ${x} פחות. כמה ${it.p} יש ל${B}?`,
        `מגדל גובהו ${n} מטר. בית נמוך ממנו פי ${x}. מה גובה הבית (במטרים)?`
      ]);
      return {
        type: 'number', text, answer: a,
        distractors: cleanDistractors(a, [n - x, n * x, a + 1, a - 1, a + x], 3),
        hint: `"קטן פי" ← חילוק! כמה זה ${m(n + ' : ' + x)}?`,
        explain: `<ol class="steps">
          <li>המילים <b>"קטן פי ${x}"</b> (או "פי ${x} פחות") אומרות: מחלקים את ${n} ל-<b>${x} חלקים שווים</b> ולוקחים חלק אחד.</li>
          <li>זה חילוק: ${m(n + ' : ' + x + ' = ' + a)}</li>
          <li>בדיקה: ${m(a + ' × ' + x + ' = ' + n)} ✔️</li>
        </ol>
        ${x <= 9 && a <= 15 ? bar(String(n), x, a, 'c2') + bar('התשובה', 1, a, 'c1') : ''}`
      };
    },

    // פי כמה?  ← חילוק הגדול בקטן
    howmany(level) {
      const small = base(level), x = factor(level), big = small * x;
      const [A, B] = twoNames(); const it = pick(ITEMS);
      const text = pick([
        `פי כמה ${big} גדול מ-${small}?`,
        `פי כמה ${small} קטן מ-${big}?`,
        `ל${A} יש ${big} ${it.p} ול${B} יש ${small} ${it.p}. פי כמה יותר ${it.p} יש ל${A}?`
      ]);
      return {
        type: 'number', text, answer: x,
        distractors: cleanDistractors(x, [big - small, x + 1, x - 1, x + 2, small], 3),
        hint: `"פי כמה?" ← מחלקים את הגדול בקטן: ${m(big + ' : ' + small)}`,
        explain: `<ol class="steps">
          <li>שואלים <b>"פי כמה?"</b> – כמה פעמים ${small} "נכנס" בתוך ${big}.</li>
          <li>מחלקים את הגדול בקטן: ${m(big + ' : ' + small + ' = ' + x)}</li>
          <li>שימו ❤️: "פי כמה גדול" ו"פי כמה קטן" – אותה תשובה! ${big} גדול פי ${x} מ-${small}, ו-${small} קטן פי ${x} מ-${big}.</li>
          <li>בדיקה: ${m(small + ' × ' + x + ' = ' + big)} ✔️</li>
        </ol>`
      };
    },

    // "פי" לעומת "ב-"
    pi_vs_be(level) {
      if (Math.random() < 0.5) {
        // שאלת בחירה
        let b, x;
        do { b = rand(2, level === 1 ? 6 : 12); x = rand(2, level === 1 ? 4 : 8); } while (b * x - b === x);
        const [A, B] = twoNames(); const it = pick(ITEMS);
        const big = b * x;
        const correct = `ל${B} יש פי ${x} יותר מאשר ל${A}`;
        const choices = MG.util.shuffle([
          correct,
          `ל${B} יש ${x} יותר מאשר ל${A}`,
          `ל${A} יש פי ${x} יותר מאשר ל${B}`,
          `ל${B} יש פי ${x + 1} יותר מאשר ל${A}`
        ]);
        return {
          type: 'choice', text: `ל${A} יש ${b} ${it.p} ול${B} יש ${big} ${it.p}. איזה משפט נכון?`,
          answer: correct, choices,
          hint: `בדקו: ${m(b + ' × ? = ' + big)}`,
          explain: `<ol class="steps">
            <li>${m(b + ' × ' + x + ' = ' + big)} – כלומר ל${B} יש <b>פי ${x}</b> יותר.</li>
            <li>"${x} יותר" (ב-${x}) היה אומר ${m(b + ' + ' + x + ' = ' + (b + x))} – וזה לא ${big}.</li>
            <li>הפרש ביניהם הוא ${m(big + ' − ' + b + ' = ' + (big - b))}, כך שנכון גם לומר "ב-${big - b} יותר".</li>
          </ol>`
        };
      }
      // שאלת מספר: גדול/קטן ב- (חיבור/חיסור) – כדי לא להתבלבל עם פי
      const x = rand(2, level === 1 ? 5 : 9);
      if (Math.random() < 0.5) {
        const b = rand(3, level === 1 ? 10 : 30), ans = b + x;
        return {
          type: 'number', text: `איזה מספר גדול <b>ב-${x}</b> מ-${b}? (שימו לב: ב-, לא פי!)`, answer: ans,
          distractors: cleanDistractors(ans, [b * x, b - x, ans + 1], 3),
          hint: `"גדול ב-" ← חיבור: ${m(b + ' + ' + x)}`,
          explain: `<ol class="steps">
            <li><b>"גדול ב-${x}"</b> = מוסיפים ${x}: ${m(b + ' + ' + x + ' = ' + ans)}</li>
            <li>אם היה כתוב <b>"גדול פי ${x}"</b> – היינו כופלים: ${m(b + ' × ' + x + ' = ' + b * x)}</li>
          </ol>`
        };
      }
      const a = rand(2, level === 1 ? 6 : 12), n = a * x, ans = n - x;
      return {
        type: 'number', text: `איזה מספר קטן <b>ב-${x}</b> מ-${n}? (שימו לב: ב-, לא פי!)`, answer: ans,
        distractors: cleanDistractors(ans, [a, n + x, ans - 1], 3),
        hint: `"קטן ב-" ← חיסור: ${m(n + ' − ' + x)}`,
        explain: `<ol class="steps">
          <li><b>"קטן ב-${x}"</b> = מורידים ${x}: ${m(n + ' − ' + x + ' = ' + ans)}</li>
          <li>אם היה כתוב <b>"קטן פי ${x}"</b> – היינו מחלקים: ${m(n + ' : ' + x + ' = ' + a)}</li>
        </ol>`
      };
    },

    // חשיבה הפוכה – מוצאים את המספר המקורי
    inverse(level) {
      const a = base(level), x = factor(level);
      const [A, B] = twoNames(); const it = pick(ITEMS);
      if (Math.random() < 0.55) {
        const n = a * x;
        const text = pick([
          `המספר ${n} גדול פי ${x} ממספר מסוים. מהו המספר?`,
          `ל${A} יש פי ${x} יותר ${it.p} מאשר ל${B}. ל${A} יש ${n} ${it.p}. כמה ${it.p} יש ל${B}?`
        ]);
        return {
          type: 'number', text, answer: a,
          distractors: cleanDistractors(a, [n * x, n - x, n + x, a + 1], 3),
          hint: `מחפשים מספר שאם נכפול אותו ב-${x} נקבל ${n}: ${m('? × ' + x + ' = ' + n)}`,
          explain: `<ol class="steps">
            <li>${n} הוא <b>הגדול</b>. המספר שאנחנו מחפשים קטן ממנו פי ${x}.</li>
            <li>לכן מחלקים: ${m(n + ' : ' + x + ' = ' + a)}</li>
            <li>בדיקה: ${m(a + ' × ' + x + ' = ' + n)} ✔️</li>
          </ol>`
        };
      }
      const n = a * x;
      const text = pick([
        `המספר ${a} קטן פי ${x} ממספר מסוים. מהו המספר?`,
        `ל${A} יש פי ${x} פחות ${it.p} מאשר ל${B}. ל${A} יש ${a} ${it.p}. כמה ${it.p} יש ל${B}?`
      ]);
      return {
        type: 'number', text, answer: n,
        distractors: cleanDistractors(n, [a + x, n + a, n - a, a * (x + 1)], 3),
        hint: `${a} הוא הקטן. המספר שמחפשים גדול ממנו פי ${x}.`,
        explain: `<ol class="steps">
          <li>${a} הוא <b>הקטן</b>, ולכן המספר שמחפשים <b>גדול</b> ממנו פי ${x}.</li>
          <li>כופלים: ${m(a + ' × ' + x + ' = ' + n)}</li>
          <li>בדיקה: ${m(n + ' : ' + x + ' = ' + a)} ✔️</li>
        </ol>`
      };
    },

    // בעיות "חלקים" – יחד / הפרש (אתגר)
    parts(level) {
      const a = level === 3 ? rand(4, 15) : rand(2, 9);
      const x = level === 3 ? rand(3, 6) : rand(2, 4);
      const [A, B] = twoNames(); const it = pick(ITEMS);
      const big = a * x;
      const useDiff = level === 3 && Math.random() < 0.4;
      const askSmall = Math.random() < 0.6;
      const ans = askSmall ? a : big;
      const ask = askSmall ? B : A;
      let text, explain, hint;
      if (!useDiff) {
        const total = a * (x + 1);
        text = `ל${A} ול${B} יש <b>יחד</b> ${total} ${it.p}. ל${A} יש פי ${x} יותר מאשר ל${B}. כמה ${it.p} יש ל${ask}?`;
        hint = `ציירו פסים: ל${B} חלק אחד, ל${A} ${x} חלקים. כמה חלקים יש בסך הכול?`;
        explain = `<ol class="steps">
          <li>נצייר: ל${B} <b>חלק אחד</b>, ל${A} <b>${x} חלקים</b> (פי ${x} יותר).</li>
          <li>יחד: ${m('1 + ' + x + ' = ' + (x + 1))} חלקים שווים.</li>
          <li>חלק אחד: ${m(total + ' : ' + (x + 1) + ' = ' + a)} – זה מה שיש ל${B}.</li>
          ${askSmall ? '' : `<li>ל${A}: ${m(a + ' × ' + x + ' = ' + big)}</li>`}
          <li>בדיקה: ${m(a + ' + ' + big + ' = ' + total)} ✔️</li>
        </ol>` + bar(B, 1, a, 'c1') + bar(A, x, a, 'c2');
      } else {
        const diff = big - a;
        text = `ל${A} יש פי ${x} יותר ${it.p} מאשר ל${B}, וזה <b>${diff} ${it.p} יותר</b> ממה שיש ל${B}. כמה ${it.p} יש ל${ask}?`;
        hint = `ציירו פסים: ל${B} חלק אחד, ל${A} ${x} חלקים. בכמה חלקים יש ל${A} יותר?`;
        explain = `<ol class="steps">
          <li>ל${B} <b>חלק אחד</b>, ל${A} <b>${x} חלקים</b>.</li>
          <li>ההפרש הוא ${m(x + ' − 1 = ' + (x - 1))} חלקים, והם שווים ל-${diff}.</li>
          <li>חלק אחד: ${m(diff + ' : ' + (x - 1) + ' = ' + a)} – זה מה שיש ל${B}.</li>
          ${askSmall ? '' : `<li>ל${A}: ${m(a + ' × ' + x + ' = ' + big)}</li>`}
        </ol>` + bar(B, 1, a, 'c1') + bar(A, x, a, 'c2');
      }
      return {
        type: 'number', text, answer: ans,
        distractors: cleanDistractors(ans, askSmall ? [Math.round(a * (x + 1) / x), big, a + 1, a * (x + 1) - x] : [a, a * (x + 1), big - a, big + a], 3),
        hint, explain
      };
    }
  };

  // ---------------- תוכן השיעור ----------------
  const lesson = [
    {
      title: 'מה זה "פי"? 🤔',
      html: `<p>כשאומרים <b>"פי 3"</b> מתכוונים: <b>אותה כמות – 3 פעמים</b>.</p>
        <p>לליה יש 2 תפוחים 🍎🍎.<br>לנועה יש <b>פי 3</b> יותר – כלומר 3 פעמים 2 תפוחים:</p>
        ${groups(3, 2, '🍎')}
        <p class="big">${m('2 × 3 = 6')} ← לנועה יש 6 תפוחים</p>`
    },
    {
      title: 'גדול פי ← כפל ✖️',
      html: `<p>מספר ש<b>גדול פי</b> משהו – מוצאים אותו ב<b>כפל</b>.</p>
        <div class="example"><b>דוגמה:</b> איזה מספר גדול פי 4 מ-5?<br>${m('5 × 4 = 20')}</div>
        <p>🎛️ <b>נסו בעצמכם!</b> הזיזו את המחוון וראו מה קורה:</p>
        <div class="factor-lab">
          <label>המספר: <b>3</b> &nbsp;|&nbsp; פי <input type="range" min="1" max="6" value="2" class="fl-range"> <b class="fl-x">2</b></label>
          <div class="fl-bars"></div>
          <div class="fl-res big"></div>
        </div>`,
      onShow(el) {
        const r = el.querySelector('.fl-range');
        const draw = () => {
          const x = +r.value;
          el.querySelector('.fl-x').textContent = x;
          el.querySelector('.fl-bars').innerHTML = bar('3', 1, 3, 'c1') + bar('פי ' + x, x, 3, 'c2');
          el.querySelector('.fl-res').innerHTML = m('3 × ' + x + ' = ' + 3 * x);
        };
        r.addEventListener('input', draw); draw();
      }
    },
    {
      title: 'קטן פי ← חילוק ➗',
      html: `<p>מספר ש<b>קטן פי</b> משהו – מוצאים אותו ב<b>חילוק</b>.</p>
        <p>איזה מספר קטן פי 3 מ-12? מחלקים את 12 ל-3 קבוצות שוות:</p>
        ${groups(3, 4, '🟦')}
        <p class="big">${m('12 : 3 = 4')} ← בכל קבוצה 4</p>
        <div class="example"><b>עוד דוגמה:</b> לאבא 40 שקלים, לבן פי 5 פחות.<br>${m('40 : 5 = 8')} ← לבן 8 שקלים</div>`,
      quiz: { q: 'איזה מספר קטן פי 2 מ-18?', options: ['9', '16', '36', '20'], answer: '9' }
    },
    {
      title: 'פי כמה? ← מחלקים גדול בקטן 🔍',
      html: `<p>כששואלים <b>"פי כמה?"</b> – בודקים כמה פעמים הקטן נכנס בגדול.</p>
        <div class="example"><b>דוגמה:</b> פי כמה 15 גדול מ-5?<br>${m('15 : 5 = 3')} ← פי 3</div>
        ${bar('5', 1, 5, 'c1') + bar('15', 3, 5, 'c2')}
        <p>💡 <b>סוד קטן:</b> אם 15 גדול פי 3 מ-5, אז 5 <b>קטן</b> פי 3 מ-15. אותו מספר!</p>`,
      quiz: { q: 'פי כמה 28 גדול מ-7?', options: ['4', '21', '35', '3'], answer: '4' }
    },
    {
      title: '⚠️ זהירות: "פי" זה לא "ב-"',
      html: `<table class="cmp">
          <tr><th>נאמר</th><th>פעולה</th><th>דוגמה עם 4 ו-3</th></tr>
          <tr><td>גדול <b>ב-</b>3</td><td>חיבור ➕</td><td>${m('4 + 3 = 7')}</td></tr>
          <tr><td>גדול <b>פי</b> 3</td><td>כפל ✖️</td><td>${m('4 × 3 = 12')}</td></tr>
          <tr><td>קטן <b>ב-</b>3</td><td>חיסור ➖</td><td>${m('12 − 3 = 9')}</td></tr>
          <tr><td>קטן <b>פי</b> 3</td><td>חילוק ➗</td><td>${m('12 : 3 = 4')}</td></tr>
        </table>
        <p>🧠 טיפ לזיכרון: <b>פ</b>י = <b>פ</b>עמים (כפל/חילוק). <b>ב-</b> = <b>ב</b>תוספת או בהורדה (חיבור/חיסור).</p>`,
      quiz: { q: 'איזה מספר גדול ב-5 מ-10?', options: ['15', '50', '2', '5'], answer: '15' }
    },
    {
      title: 'סיכום 🏁',
      html: `<ul class="summary">
          <li>📈 <b>גדול פי</b> / פי … יותר ← <b>כפל</b></li>
          <li>📉 <b>קטן פי</b> / פי … פחות ← <b>חילוק</b></li>
          <li>🔍 <b>פי כמה?</b> ← גדול <b>:</b> קטן</li>
          <li>⚠️ <b>ב-</b> ← חיבור או חיסור</li>
          <li>✅ תמיד בודקים: האם התשובה הגיונית?</li>
        </ul>`
    }
  ];

  // ---------------- שיטת פתרון ----------------
  const method = [
    {
      title: '4 צעדים לפתרון כל בעיית "פי" 👣',
      html: `<ol class="steps big-steps">
          <li>🔎 <b>קוראים</b> ומסמנים: מה המספרים? ממה משווים? מי הגדול ומי הקטן?</li>
          <li>🧭 <b>מזהים מילת מפתח</b>: "פי … גדול/יותר" ← כפל. "פי … קטן/פחות" ← חילוק. "פי כמה" ← גדול:קטן. "ב-" ← חיבור/חיסור.</li>
          <li>🧮 <b>מחשבים</b>.</li>
          <li>✅ <b>בודקים</b>: אם כתוב "גדול" – התשובה גדולה יותר? בודקים בפעולה ההפוכה.</li>
        </ol>`
    },
    {
      title: 'דוגמה 1: פי יותר',
      html: `<div class="example">לרון 7 קלפים. לגיל <b>פי 4 יותר</b>. כמה קלפים לגיל?</div>
        <ol class="steps reveal">
          <li>🔎 משווים לרון (7). לגיל יותר.</li>
          <li>🧭 "פי 4 יותר" ← כפל.</li>
          <li>🧮 ${m('7 × 4 = 28')}</li>
          <li>✅ 28 גדול מ-7 ✔️ ובדיקה הפוכה: ${m('28 : 4 = 7')} ✔️</li>
        </ol>`
    },
    {
      title: 'דוגמה 2: חשיבה הפוכה',
      html: `<div class="example">למאיה <b>פי 3 יותר</b> מדבקות מאשר לשירה. למאיה 24 מדבקות. כמה לשירה?</div>
        <ol class="steps reveal">
          <li>🔎 מי הגדול? <b>מאיה</b> (24). שירה היא הקטנה – אותה מחפשים.</li>
          <li>🧭 לשירה יש פי 3 <b>פחות</b> ← חילוק (לא כפל! זו המלכודת 🪤)</li>
          <li>🧮 ${m('24 : 3 = 8')}</li>
          <li>✅ ${m('8 × 3 = 24')} ✔️ לשירה 8 מדבקות.</li>
        </ol>`
    },
    {
      title: 'דוגמה 3 (אתגר): יחד',
      html: `<div class="example">לתמר ולליה יש <b>יחד</b> 24 קלפים. לתמר <b>פי 3</b> יותר מאשר לליה. כמה לכל אחת?</div>
        <ol class="steps reveal">
          <li>🔎 מציירים פסים: לליה חלק אחד, לתמר 3 חלקים.
            ${bar('ליה', 1, '?', 'c1') + bar('תמר', 3, '?', 'c2')}</li>
          <li>🧭 סך הכול ${m('1 + 3 = 4')} חלקים שווים = 24.</li>
          <li>🧮 חלק אחד: ${m('24 : 4 = 6')} ← לליה 6. לתמר: ${m('6 × 3 = 18')}</li>
          <li>✅ ${m('6 + 18 = 24')} ✔️ ו-18 גדול פי 3 מ-6 ✔️</li>
        </ol>`
    }
  ];

  // ---------------- הסברים חלופיים (לחיצה על "לא הבנתי") ----------------
  const alternatives = [
    {
      title: 'מודל הפסים 🟩', style: 'visual',
      slides: [{
        title: 'נצייר את זה!',
        html: `<p>כל ריבוע הוא <b>אותה כמות</b>. "פי 4" = 4 ריבועים, כל אחד כמו המקור.</p>
          ${bar('דני', 1, 5, 'c1') + bar('פי 4', 4, 5, 'c2')}
          <p class="big">${m('5 + 5 + 5 + 5 = 5 × 4 = 20')}</p>
          <p>ו<b>הפוך</b>: אם הפס הגדול הוא 20 ויש בו 4 ריבועים – כל ריבוע הוא ${m('20 : 4 = 5')}.</p>`
      }, {
        title: 'פי כמה? סופרים ריבועים',
        html: `<p>פי כמה 18 גדול מ-6? כמה ריבועים של 6 נכנסים ב-18?</p>
          ${bar('6', 1, 6, 'c1') + bar('18', 3, 6, 'c2')}
          <p class="big">3 ריבועים ← פי 3 ${m('(18 : 6 = 3)')}</p>`,
        quiz: { q: 'בפס הגדול 5 ריבועים, וכל ריבוע הוא 4. כמה בפס הגדול?', options: ['20', '9', '45', '1'], answer: '20' }
      }]
    },
    {
      title: 'קבוצות וחיבור חוזר 🧺', style: 'story',
      slides: [{
        title: 'פי = עוד ועוד פעמים',
        html: `<p>לסבתא יש סל עם 4 עוגיות. לדודה יש <b>פי 3</b> – כלומר <b>3 סלים כאלה</b>:</p>
          ${groups(3, 4, '🍪')}
          <p class="big">${m('4 + 4 + 4 = 12')}</p>
          <p>במקום לחבר הרבה פעמים, כופלים: ${m('4 × 3 = 12')} 😎</p>`
      }, {
        title: 'פי פחות = לחלק לסלים',
        html: `<p>יש 15 עוגיות. למישהו יש <b>פי 3 פחות</b>. מחלקים את 15 ל-3 סלים שווים – ולוקחים סל אחד:</p>
          ${groups(3, 5, '🍪')}
          <p class="big">${m('15 : 3 = 5')}</p>`,
        quiz: { q: 'ל-2 סלים, בכל אחד 6 כדורים. כמה זה "פי 2" מ-6?', options: ['12', '8', '3', '4'], answer: '12' }
      }]
    },
    {
      title: 'קפיצות על קו המספרים 🐸', style: 'line',
      slides: [{
        title: 'צפרדע קופצת',
        html: `<p>"פי 3 מ-4" = הצפרדע קופצת <b>3 קפיצות</b>, כל קפיצה באורך <b>4</b>:</p>
          <div class="numline" dir="ltr">
            <span>0</span><span class="jump">➜4</span><span>4</span><span class="jump">➜4</span><span>8</span><span class="jump">➜4</span><span class="land">12 🐸</span>
          </div>
          <p class="big">${m('4 × 3 = 12')}</p>
          <p>"פי כמה 12 גדול מ-4?" ← כמה קפיצות של 4 עד 12? <b>3</b>!</p>`,
        quiz: { q: 'הצפרדע קופצת קפיצות של 5. כמה קפיצות צריך כדי להגיע ל-30?', options: ['6', '25', '35', '5'], answer: '6' }
      }]
    },
    {
      title: 'המכונה הקסומה 🪄', style: 'steps',
      slides: [{
        title: 'מכונת "פי"',
        html: `<p>מכונת <b>"גדול פי 5"</b> לוקחת מספר ו<b>כופלת</b> אותו ב-5:</p>
          <div class="machine"><span class="in">3</span> ➜ <span class="box">✖️5</span> ➜ <span class="out">15</span></div>
          <p>מכונת <b>"קטן פי 5"</b> עושה את ההפך – <b>מחלקת</b> ב-5:</p>
          <div class="machine"><span class="in">15</span> ➜ <span class="box">➗5</span> ➜ <span class="out">3</span></div>
          <p>💡 כשמחפשים את המספר <b>שנכנס</b> למכונה – מפעילים את המכונה <b>ההפוכה</b>!</p>`,
        quiz: { q: 'מכונת "גדול פי 4" הוציאה 32. איזה מספר נכנס?', options: ['8', '128', '28', '36'], answer: '8' }
      }]
    }
  ];

  MG.registerTopic({
    id: 'pi',
    title: 'פי כמה?',
    subtitle: 'פי כמה גדול, פי כמה קטן',
    icon: '✖️',
    grade: 'ה',
    skills: {
      bigger: { name: 'גדול פי (כפל)', icon: '📈', alt: 1, parentTip: 'בקשו לסדר בפועל קבוצות של חפצים (למשל 3 ערימות של 4 קוביות) ולספור. "פי 3" = אותה כמות 3 פעמים, כלומר כפל.' },
      smaller: { name: 'קטן פי (חילוק)', icon: '📉', alt: 1, parentTip: 'חלקו יחד חפצים לקבוצות שוות (12 עוגיות ל-3 צלחות). "קטן פי 3" = מה שיש בצלחת אחת, כלומר חילוק.' },
      howmany: { name: 'פי כמה?', icon: '🔍', alt: 0, parentTip: 'שאלו: "כמה פעמים הקטן נכנס בגדול?" ציירו פס של הקטן וראו כמה כאלה צריך כדי לבנות את הגדול.' },
      pi_vs_be: { name: '"פי" או "ב-"', icon: '⚠️', alt: 1, parentTip: 'השוו בקול: "ב-3 יותר" = מוסיפים 3. "פי 3 יותר" = 3 פעמים. נסו עם כסף: ב-5 ש"ח יותר לעומת פי 5.' },
      inverse: { name: 'חשיבה הפוכה', icon: '🔄', alt: 3, parentTip: 'קודם לזהות מי הגדול ומי הקטן בסיפור. אם יודעים את הגדול ומחפשים את הקטן, מחלקים. בדיקה: לכפול חזרה.' },
      parts: { name: 'בעיות חלקים (אתגר)', icon: '🧩', alt: 0, minLevel: 2, parentTip: 'ציירו פסים: לקטן ריבוע אחד, לגדול 3 ריבועים. סופרים את כל הריבועים ומחלקים את הסכום במספר הריבועים.' }
    },
    generate(skill, level) {
      const sk = this.skills[skill];
      const lv = Math.max(level, sk.minLevel || 1);
      const q = generators[skill](lv);
      q.skill = skill; q.level = lv;
      return q;
    },
    lesson, method, alternatives,
    // מבחן: מקל לקשה
    testPlan: [
      ['bigger', 1], ['smaller', 1], ['howmany', 1], ['pi_vs_be', 1],
      ['bigger', 2], ['smaller', 2], ['inverse', 2], ['howmany', 2],
      ['parts', 2], ['inverse', 3], ['parts', 3], ['bigger', 3]
    ]
  });
})();
