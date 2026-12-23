// =====================================================
// נושא: שברים – חיבור וחיסור
// =====================================================
(function () {
  const { rand, pick, m, frac, fbar, gcd, lcm, toMixed, fracKey } = MG.util;
  const F = (n, d, w) => ({ w: w || 0, n, d });
  const NAMES = ['נועה', 'תמר', 'ליה', 'מאיה', 'שירה', 'יעל', 'אורי', 'רון', 'גיל', 'איתי', 'עומר', 'אלה'];
  const name = () => pick(NAMES);
  // מסיחים לשברים: ייחודיים, חיוביים ושונים בערכם מהתשובה
  function fd(ans, list) {
    const out = [], seen = new Set([fracKey(toMixed(ans.w * ans.d + ans.n, ans.d))]);
    for (const f of list) {
      if (!f || f.d <= 0 || f.n < 0 || (f.n === 0 && !f.w)) continue;
      const k = fracKey(toMixed((f.w || 0) * f.d + f.n, f.d));
      if (seen.has(k)) continue;
      seen.add(k); out.push(f);
    }
    let k = 1;
    while (out.length < 3) {
      const f = F(ans.n + k, ans.d + (k % 2), ans.w);
      const key = fracKey(toMixed(f.w * f.d + f.n, f.d));
      if (!seen.has(key)) { seen.add(key); out.push(f); }
      k++;
    }
    return out.slice(0, 3);
  }
  const mixedOf = (n, d) => toMixed(n, d);
  const show = f => frac(f.n, f.d, f.w);

  const generators = {
    // חיבור עם מכנה שווה
    same_add(level) {
      let d, a, b, w1 = 0, w2 = 0;
      do {
        d = rand(3, level === 1 ? 9 : 12);
        a = rand(1, d - 1); b = rand(1, d - 1);
        if (level === 1 && a + b >= d) continue;
        if (level === 3) { w1 = rand(1, 4); w2 = rand(1, 3); }
      } while ((a + b) % d === 0 || (level === 1 && a + b >= d) || (level === 2 && a + b <= d));
      const tot = (w1 + w2) * d + a + b;
      const ans = mixedOf(tot, d);
      const N = name();
      const text = level === 1 && Math.random() < 0.4
        ? `${N} אכלה ${frac(a, d)} מהפיצה, ואחיה אכל עוד ${frac(b, d)}. איזה חלק מהפיצה אכלו יחד?`
        : `חשבו: ${m(frac(a, d, w1) + ' + ' + frac(b, d, w2))}`;
      return {
        type: 'fraction', text, answer: ans,
        distractors: fd(ans, [F(a + b, d + d, w1 + w2), F(a + b + 1, d, w1 + w2), F(a * b, d, w1 + w2), F(Math.abs(a - b), d, w1 + w2)]),
        hint: 'המכנה שווה? מחברים רק את המונים, והמכנה נשאר!',
        explain: `<ol class="steps">
          <li>המכנה (${d}) הוא "סוג החלקים" – שמיניות, חמישיות… הוא <b>לא משתנה</b>.</li>
          ${w1 ? `<li>מחברים שלמים: ${m(w1 + ' + ' + w2 + ' = ' + (w1 + w2))}</li>` : ''}
          <li>מחברים מונים: ${m(a + ' + ' + b + ' = ' + (a + b))} ← ${m(frac(a + b, d))}</li>
          ${a + b > d ? `<li>המונה גדול מהמכנה, אז הופכים לשלם: ${m(frac(a + b, d) + ' = ' + frac(a + b - d, d, 1))}</li>` : ''}
          <li>התשובה: ${m(show(ans))}${gcd(ans.n, ans.d) > 1 ? '' : ''}</li>
        </ol>${!w1 && d <= 12 ? fbar(a, d, 'c1', frac(a, d)) + fbar(b, d, 'c2', frac(b, d)) : ''}`
      };
    },

    // חיסור עם מכנה שווה
    same_sub(level) {
      let d, a, b, w1 = 0, w2 = 0;
      if (level === 1) {
        do { d = rand(3, 10); a = rand(2, d - 1); b = rand(1, a - 1); } while (a - b === 0);
      } else if (level === 2) {
        d = rand(3, 10); w1 = rand(1, 3); a = 0; b = rand(1, d - 1); // שלם פחות שבר
      } else {
        do { d = rand(3, 10); a = rand(1, d - 2); b = rand(a + 1, d - 1); w1 = rand(2, 5); w2 = rand(0, w1 - 1); } while (false);
      }
      const tot = (w1 * d + a) - (w2 * d + b);
      const ans = mixedOf(tot, d);
      const N = name();
      const text = level === 1 && Math.random() < 0.4
        ? `ל${N} היה ${frac(a, d)} ממגש עוגה. היא נתנה ${frac(b, d)} לחברה. כמה נשאר לה?`
        : level === 2 && Math.random() < 0.4
          ? `היו ${w1} פיצות שלמות. אכלו ${frac(b, d)} פיצה. כמה פיצה נשארה?`
          : `חשבו: ${m((a ? frac(a, d, w1) : w1) + ' − ' + frac(b, d, w2))}`;
      const borrow = level >= 2;
      return {
        type: 'fraction', text, answer: ans,
        distractors: fd(ans, [F(Math.abs(b - a), d, w1 - w2), F(b, d, Math.max(w1 - w2 - 1, 0)), F(tot + 1, d), F(Math.abs(a - b), 0 + d * 2, w1 - w2)]),
        hint: borrow ? `לא מספיק חלקים? "פורטים" שלם אחד ל-${d} חלקים: ${m('1 = ' + frac(d, d))}` : 'מכנה שווה ← מחסרים רק את המונים',
        explain: `<ol class="steps">
          ${borrow ? `<li>אין מספיק ${frac(1, d)} כדי להוריד ${frac(b, d)}, אז פורטים שלם אחד: ${m('1 = ' + frac(d, d))}</li>
          <li>${m((a ? frac(a, d, w1) : w1) + ' = ' + frac(a + d, d, w1 - 1))}</li>
          <li>מחסרים: ${m(frac(a + d, d, w1 - 1) + ' − ' + frac(b, d, w2) + ' = ' + show(ans))}</li>`
          : `<li>המכנה נשאר ${d}. מחסרים מונים: ${m(a + ' − ' + b + ' = ' + (a - b))}</li><li>התשובה: ${m(show(ans))}</li>`}
        </ol>${!borrow ? fbar(a, d, 'c1', frac(a, d)) + fbar(a - b, d, 'c3', 'נשאר') : ''}`
      };
    },

    // שברים שווים: הרחבה וצמצום
    expand(level) {
      if (level === 1) {
        const d = rand(2, 6), a = rand(1, d - 1), k = rand(2, 5);
        return {
          type: 'number', text: `השלימו את המונה: ${m(frac(a, d) + ' = ' + frac('?', d * k))}`, answer: a * k,
          distractors: MG.util.cleanDistractors(a * k, [a + k, a * k + 1, d * k - a, a], 3),
          hint: `בכמה כפלו את המכנה? ${m(d + ' × ? = ' + d * k)} – כופלים גם את המונה באותו מספר.`,
          explain: `<ol class="steps"><li>המכנה גדל פי ${k}: ${m(d + ' × ' + k + ' = ' + d * k)}</li>
            <li>כדי שהשבר יישאר שווה, גם המונה גדל פי ${k}: ${m(a + ' × ' + k + ' = ' + a * k)}</li>
            <li>${m(frac(a, d) + ' = ' + frac(a * k, d * k))} – אותה כמות, רק חתוכה לחתיכות קטנות יותר 🍕</li></ol>
            ${d * k <= 24 ? fbar(a, d, 'c1', frac(a, d)) + fbar(a * k, d * k, 'c2', frac(a * k, d * k)) : ''}`
        };
      }
      // צמצום עד הסוף
      let a, d, k;
      do { d = rand(3, 9); a = rand(1, d - 1); } while (gcd(a, d) !== 1);
      k = rand(2, level === 2 ? 4 : 6);
      const ans = F(a, d);
      return {
        type: 'fraction', text: `צמצמו עד הסוף: ${m(frac(a * k, d * k) + ' = ?')}`, answer: ans,
        check: v => !v.w && v.n === a && v.d === d,
        distractors: fd(ans, [F(a * k / (k > 2 && (a * k) % 2 === 0 && (d * k) % 2 === 0 ? 2 : 1), d * k / (k > 2 && (a * k) % 2 === 0 && (d * k) % 2 === 0 ? 2 : 1)), F(a + 1, d), F(a, d + 1), F(d, a + d)]),
        hint: `חפשו מספר שמחלק גם את ${a * k} וגם את ${d * k}. ממשיכים עד שאי אפשר יותר.`,
        explain: `<ol class="steps"><li>גם ${a * k} וגם ${d * k} מתחלקים ב-${k}.</li>
          <li>${m((a * k) + ' : ' + k + ' = ' + a)} ו-${m((d * k) + ' : ' + k + ' = ' + d)}</li>
          <li>${m(frac(a * k, d * k) + ' = ' + frac(a, d))} – ואי אפשר לצמצם יותר ✔️</li></ol>`
      };
    },

    // חיבור עם מכנים שונים
    diff_add(level) {
      let d1, d2, a, b;
      do {
        if (level === 3) { [d1, d2] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6], [6, 8]]); }
        else { d1 = rand(2, level === 1 ? 4 : 6); d2 = d1 * rand(2, level === 1 ? 2 : 3); }
        if (Math.random() < 0.5) [d1, d2] = [d2, d1];
        a = rand(1, d1 - 1); b = rand(1, d2 - 1);
      } while (gcd(a, d1) !== 1 || gcd(b, d2) !== 1 || (a * d2 + b * d1) % (d1 * d2) === 0 || (level === 1 && a * d2 + b * d1 >= d1 * d2));
      const L = lcm(d1, d2), A = a * L / d1, B = b * L / d2;
      const ans = toMixed(A + B, L);
      return {
        type: 'fraction', text: `חשבו: ${m(frac(a, d1) + ' + ' + frac(b, d2))}`, answer: ans,
        distractors: fd(ans, [F(a + b, d1 + d2), F(a + b, Math.max(d1, d2)), F(A + b, L), F(a * b, d1 * d2)]),
        hint: `המכנים שונים! מוצאים מכנה משותף – מספר ששניהם "נכנסים" בו. נסו ${L}.`,
        explain: `<ol class="steps">
          <li>אי אפשר לחבר ${frac(1, d1)} ו-${frac(1, d2)} – אלה חלקים בגודל שונה! מכנה משותף: <b>${L}</b></li>
          <li>מרחיבים: ${m(frac(a, d1) + ' = ' + frac(A, L))}${d2 !== L || b !== B ? ` ו-${m(frac(b, d2) + ' = ' + frac(B, L))}` : ''}</li>
          <li>מחברים מונים: ${m(frac(A, L) + ' + ' + frac(B, L) + ' = ' + frac(A + B, L))}</li>
          ${(A + B) >= L || gcd(A + B, L) > 1 ? `<li>מסדרים (שלמים/צמצום): ${m(frac(A + B, L) + ' = ' + show(ans))}</li>` : ''}
          <li>⚠️ טעות נפוצה: לחבר גם מכנים (${m(frac(a + b, d1 + d2))}) – זה לא נכון!</li>
        </ol>`
      };
    },

    // חיסור עם מכנים שונים
    diff_sub(level) {
      let d1, d2, a, b;
      do {
        if (level === 3) { [d1, d2] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6], [6, 8]]); }
        else { d1 = rand(2, level === 1 ? 4 : 6); d2 = d1 * rand(2, level === 1 ? 2 : 3); }
        if (Math.random() < 0.5) [d1, d2] = [d2, d1];
        a = rand(1, d1 - 1); b = rand(1, d2 - 1);
      } while (gcd(a, d1) !== 1 || gcd(b, d2) !== 1 || a * d2 <= b * d1);
      const L = lcm(d1, d2), A = a * L / d1, B = b * L / d2;
      const ans = toMixed(A - B, L);
      return {
        type: 'fraction', text: Math.random() < 0.3 && level < 3
          ? `היה ${frac(a, d1)} ליטר מיץ בבקבוק. שתו ${frac(b, d2)} ליטר. כמה ליטר נשאר?`
          : `חשבו: ${m(frac(a, d1) + ' − ' + frac(b, d2))}`, answer: ans,
        distractors: fd(ans, [F(Math.abs(a - b), Math.abs(d1 - d2) || 1), F(Math.abs(a - b), Math.max(d1, d2)), F(Math.abs(A - b), L), F(A + B, L)]),
        hint: `מכנים שונים ← מכנה משותף (${L}), ואז מחסרים מונים.`,
        explain: `<ol class="steps">
          <li>מכנה משותף: <b>${L}</b></li>
          <li>${m(frac(a, d1) + ' = ' + frac(A, L))}, ${m(frac(b, d2) + ' = ' + frac(B, L))}</li>
          <li>${m(frac(A, L) + ' − ' + frac(B, L) + ' = ' + frac(A - B, L))}</li>
          ${gcd(A - B, L) > 1 ? `<li>מצמצמים: ${m(frac(A - B, L) + ' = ' + show(ans))}</li>` : ''}
        </ol>`
      };
    },

    // מספרים מעורבים ושברים גדולים מ-1
    mixed(level) {
      const d = rand(2, level === 1 ? 5 : 9), w = rand(1, level === 3 ? 6 : 3);
      let n = rand(1, d - 1);
      while (gcd(n, d) !== 1) n = rand(1, d - 1);
      const top = w * d + n;
      if (Math.random() < 0.5) {
        return {
          type: 'fraction', wantMixed: true, text: `כתבו כמספר מעורב: ${m(frac(top, d))}`, answer: F(n, d, w),
          check: v => v.w === w && v.n * d === n * v.d && v.n < v.d,
          distractors: fd(F(n, d, w), [F(n, d, w + 1), F(d - n, d, w), F(n + 1, d, w - 1 || 1), F(w, d, n)]),
          hint: `כמה פעמים ${d} נכנס ב-${top}? זה מספר השלמים. מה שנשאר – הוא המונה.`,
          explain: `<ol class="steps"><li>${m(top + ' : ' + d + ' = ' + w)} ושארית ${n} (כי ${m(w + ' × ' + d + ' = ' + w * d)})</li>
            <li>${w} שלמים, ונשארו ${n} חלקים של ${frac(1, d)}</li><li>${m(frac(top, d) + ' = ' + frac(n, d, w))}</li></ol>`
        };
      }
      return {
        type: 'number', text: `השלימו: ${m(frac(n, d, w) + ' = ' + frac('?', d))}`, answer: top,
        distractors: MG.util.cleanDistractors(top, [w + n, w * n + d, w * d, top + d], 3),
        hint: `בכל שלם יש ${d} חלקים. כמה חלקים ב-${w} שלמים?`,
        explain: `<ol class="steps"><li>בכל שלם יש ${d} חלקים, אז ב-${w} שלמים: ${m(w + ' × ' + d + ' = ' + w * d)}</li>
          <li>ועוד ${n}: ${m(w * d + ' + ' + n + ' = ' + top)}</li><li>${m(frac(n, d, w) + ' = ' + frac(top, d))}</li></ol>`
      };
    }
  };

  const lesson = [
    {
      title: 'מה זה שבר? 🍕',
      html: `<p>שבר הוא <b>חלק משלם</b>. חותכים פיצה ל-8 חתיכות שוות, ולוקחים 3:</p>
        ${fbar(3, 8, 'c2')}
        <p class="big">${m(frac(3, 8))}</p>
        <ul><li><b>המכנה</b> (למטה, 8) – לכמה חלקים שווים חתכנו.</li><li><b>המונה</b> (למעלה, 3) – כמה חלקים לקחנו.</li></ul>`
    },
    {
      title: 'חיבור כשהמכנה שווה ➕',
      html: `<p>אם החלקים <b>באותו גודל</b> – פשוט סופרים כמה יש יחד. <b>המכנה לא משתנה!</b></p>
        ${fbar(2, 7, 'c1', frac(2, 7))}${fbar(3, 7, 'c2', frac(3, 7))}
        <p class="big">${m(frac(2, 7) + ' + ' + frac(3, 7) + ' = ' + frac(5, 7))}</p>
        <p>🧠 כמו ש-2 תפוחים + 3 תפוחים = 5 תפוחים, גם 2 שביעיות + 3 שביעיות = 5 שביעיות.</p>`,
      quiz: { q: 'כמה זה 1/5 + 2/5?', options: ['3/5', '3/10', '2/5', '1/5'], answer: '3/5' }
    },
    {
      title: 'חיסור כשהמכנה שווה ➖',
      html: `<p>אותו דבר בחיסור: מחסרים מונים, המכנה נשאר.</p>
        <p class="big">${m(frac(5, 6) + ' − ' + frac(1, 6) + ' = ' + frac(4, 6))}</p>
        <div class="example">💡 ${frac(4, 6)} אפשר <b>לצמצם</b> – לחלק מונה ומכנה ב-2: ${m(frac(4, 6) + ' = ' + frac(2, 3))}</div>`,
      quiz: { q: 'כמה זה 7/9 − 4/9?', options: ['3/9', '3/0', '11/9', '4/9'], answer: '3/9' }
    },
    {
      title: 'יותר משלם: מספר מעורב 🍕🍕',
      html: `<p>${m(frac(3, 4) + ' + ' + frac(2, 4) + ' = ' + frac(5, 4))} – יותר מפיצה שלמה!</p>
        ${fbar(4, 4, 'c2')}${fbar(1, 4, 'c2')}
        <p>4 רבעים הם שלם אחד, ונשאר עוד רבע: ${m(frac(5, 4) + ' = ' + frac(1, 4, 1))}</p>
        <div class="example"><b>בחיסור משלם:</b> ${m('2 − ' + frac(1, 3))}? פורטים שלם אחד לשלישים: ${m('2 = ' + frac(3, 3, 1))}, ואז ${m(frac(3, 3, 1) + ' − ' + frac(1, 3) + ' = ' + frac(2, 3, 1))}</div>`
    },
    {
      title: 'מכנים שונים? קודם מכנה משותף! 🔄',
      html: `<p>${m(frac(1, 2) + ' + ' + frac(1, 4))} – החלקים בגודל שונה, אי אפשר לספור אותם יחד.</p>
        <p>"חותכים" את החצי לרבעים: ${m(frac(1, 2) + ' = ' + frac(2, 4))} (מרחיבים: כופלים מונה ומכנה ב-2)</p>
        ${fbar(1, 2, 'c1', frac(1, 2))}${fbar(2, 4, 'c1', frac(2, 4))}${fbar(1, 4, 'c2', frac(1, 4))}
        <p class="big">${m(frac(2, 4) + ' + ' + frac(1, 4) + ' = ' + frac(3, 4))}</p>
        <p>⚠️ <b>אף פעם</b> לא מחברים מכנים: ${m(frac(1, 2) + ' + ' + frac(1, 4))} ≠ ${m(frac(2, 6))}</p>`,
      quiz: { q: 'כמה זה 1/3 + 1/6?', options: ['3/6', '2/9', '2/6', '1/9'], answer: '3/6' }
    },
    {
      title: 'סיכום 🏁',
      html: `<ul class="summary">
        <li>🟰 מכנה שווה ← מחברים/מחסרים <b>רק מונים</b></li>
        <li>🔄 מכנים שונים ← <b>מכנה משותף</b> (מרחיבים), ואז כמו קודם</li>
        <li>🍕 מונה גדול מהמכנה ← הופכים ל<b>מספר מעורב</b></li>
        <li>✂️ בסוף – <b>מצמצמים</b> אם אפשר</li>
        <li>⚠️ לא מחברים מכנים!</li></ul>`
    }
  ];

  const method = [
    {
      title: '4 צעדים לחיבור וחיסור שברים 👣',
      html: `<ol class="steps big-steps">
        <li>🔎 <b>בודקים את המכנים</b> – שווים או שונים?</li>
        <li>🔄 שונים? <b>מוצאים מכנה משותף</b> ומרחיבים.</li>
        <li>🧮 <b>מחברים/מחסרים מונים</b>. המכנה נשאר. (בחיסור חסרים חלקים? פורטים שלם.)</li>
        <li>✂️ <b>מסדרים</b>: מצמצמים והופכים למספר מעורב.</li></ol>`
    },
    {
      title: 'דוגמה 1: מכנים שונים',
      html: `<div class="example">${m(frac(2, 3) + ' + ' + frac(1, 6) + ' = ?')}</div>
        <ol class="steps reveal">
          <li>🔎 מכנים 3 ו-6 – שונים.</li>
          <li>🔄 6 מתחלק ב-3, אז מכנה משותף 6: ${m(frac(2, 3) + ' = ' + frac(4, 6))}</li>
          <li>🧮 ${m(frac(4, 6) + ' + ' + frac(1, 6) + ' = ' + frac(5, 6))}</li>
          <li>✂️ אי אפשר לצמצם. התשובה ${m(frac(5, 6))} ✔️</li></ol>`
    },
    {
      title: 'דוגמה 2: חיסור עם פריטה',
      html: `<div class="example">${m(frac(1, 5, 3) + ' − ' + frac(3, 5, 1) + ' = ?')}</div>
        <ol class="steps reveal">
          <li>🔎 מכנה שווה (5). אבל 1 חמישית פחות 3 חמישיות – לא מספיק!</li>
          <li>🔄 פורטים שלם: ${m(frac(1, 5, 3) + ' = ' + frac(6, 5, 2))}</li>
          <li>🧮 שלמים: ${m('2 − 1 = 1')}, חמישיות: ${m('6 − 3 = 3')} ← ${m(frac(3, 5, 1))}</li>
          <li>✂️ בדיקה: ${m(frac(3, 5, 1) + ' + ' + frac(3, 5, 1) + ' = ' + frac(6, 5, 2) + ' = ' + frac(1, 5, 3))} ✔️</li></ol>`
    },
    {
      title: 'איך מוצאים מכנה משותף? 🔍',
      html: `<p>עוברים על <b>לוח הכפל</b> של המכנה הגדול, עד שמגיעים למספר שגם הקטן מתחלק בו:</p>
        <div class="example">${frac(1, 4)} ו-${frac(1, 6)}: כפולות של 6 ← 6 (לא מתחלק ב-4), <b>12</b> ✔️ (מתחלק ב-4)</div>
        <p>${m(frac(1, 4) + ' = ' + frac(3, 12))}, ${m(frac(1, 6) + ' = ' + frac(2, 12))}</p>`,
      quiz: { q: 'מה מכנה משותף ל-1/3 ול-1/4?', options: ['12', '7', '4', '1'], answer: '12' }
    }
  ];

  const alternatives = [
    {
      title: 'פיצות ועוגות 🍕', style: 'story',
      slides: [{
        title: 'חתיכות של פיצה',
        html: `<p>פיצה חתוכה ל-8. אכלתי 3 חתיכות, אחי אכל 2:</p>
          <p class="big">🍕🍕🍕 + 🍕🍕 = 🍕🍕🍕🍕🍕 ← ${m(frac(5, 8))} מהפיצה</p>
          <p>החתיכות לא השתנו – עדיין שמיניות! לכן המכנה נשאר 8.</p>
          <p>ואם פיצה אחת חתוכה לשמיניות ואחרת לרבעים? קודם צריך לחתוך את הרבעים גם לשמיניות: רבע = 2 שמיניות 🍕🍕</p>`,
        quiz: { q: 'עוגה ב-6 חתיכות. אכלו 2 ואז עוד 3. איזה חלק נאכל?', options: ['5/6', '5/12', '6/5', '1/6'], answer: '5/6' }
      }]
    },
    {
      title: 'רצועות צבועות 🟦', style: 'visual',
      slides: [{
        title: 'צובעים משבצות',
        html: `<p>כל רצועה היא שלם. צובעים כמה משבצות לקחנו:</p>
          ${fbar(1, 3, 'c1', frac(1, 3))}${fbar(1, 6, 'c2', frac(1, 6))}
          <p>כדי לחבר – מחלקים את הרצועה הראשונה למשבצות באותו גודל כמו השנייה:</p>
          ${fbar(2, 6, 'c1', frac(2, 6))}
          <p>עכשיו סופרים: 2 כחולות + 1 ורודה = 3 משבצות מתוך 6</p>
          <p class="big">${m(frac(2, 6) + ' + ' + frac(1, 6) + ' = ' + frac(3, 6) + ' = ' + frac(1, 2))}</p>`
      }]
    },
    {
      title: 'קו המספרים 📏', style: 'line',
      slides: [{
        title: 'קפיצות של שברים',
        html: `<p>בין 0 ל-1 מסמנים 4 קפיצות שוות – כל קפיצה היא ${frac(1, 4)}:</p>
          <div class="numline" dir="ltr"><span>0</span><span class="jump">➜</span><span>¼</span><span class="jump">➜</span><span>²⁄₄</span><span class="jump">➜</span><span>¾</span><span class="jump">➜</span><span>1</span><span class="jump">➜</span><span class="land">1¼ 🐸</span></div>
          <p>${m(frac(3, 4) + ' + ' + frac(2, 4))}: מתחילים ב-${frac(3, 4)} וקופצים עוד 2 קפיצות של רבע ← מגיעים ל-${m(frac(1, 4, 1))}</p>
          <p>בחיסור – קופצים אחורה ⬅️</p>`,
        quiz: { q: 'מתחילים ב-5/6 וקופצים אחורה 2 קפיצות של 1/6. לאן מגיעים?', options: ['3/6', '7/6', '3/0', '2/6'], answer: '3/6' }
      }]
    },
    {
      title: 'שעון וכסף ⏰', style: 'steps',
      slides: [{
        title: 'שברים של שעה',
        html: `<p>שעה = 60 דקות. אז:</p>
          <ul><li>${frac(1, 2)} שעה = 30 דקות</li><li>${frac(1, 4)} שעה = 15 דקות</li><li>${frac(3, 4)} שעה = 45 דקות</li></ul>
          <p>${m(frac(1, 2) + ' + ' + frac(1, 4))} שעה = 30 + 15 = 45 דקות = ${m(frac(3, 4))} שעה ✔️</p>
          <p>💡 ככה רואים שחצי ועוד רבע זה <b>שלושה רבעים</b> – ולא ${frac(2, 6)}!</p>`,
        quiz: { q: 'רבע שעה + רבע שעה = ?', options: ['1/2 שעה', '2/8 שעה', '1/8 שעה', 'שעה'], answer: '1/2 שעה' }
      }]
    }
  ];

  MG.registerTopic({
    id: 'fractions', title: 'שברים', subtitle: 'חיבור וחיסור שברים', icon: '🍕', grade: 'ה',
    skills: {
      same_add: { name: 'חיבור – מכנה שווה', icon: '➕', alt: 0, parentTip: 'קחו פיצה/עוגה מצוירת: 2 שמיניות ועוד 3 שמיניות = 5 שמיניות. החתיכות לא משתנות, ולכן המכנה נשאר.' },
      same_sub: { name: 'חיסור – מכנה שווה', icon: '➖', alt: 1, parentTip: 'כשחסרים חלקים – "פורטים" שלם אחד לחלקים (כמו לפרוט שטר לכסף קטן).' },
      expand: { name: 'הרחבה וצמצום', icon: '✂️', alt: 1, parentTip: 'קפלו דף לחצאים ואז שוב לרבעים: אותו שטח צבוע – רק יותר חתיכות. כופלים/מחלקים מונה ומכנה באותו מספר.' },
      diff_add: { name: 'חיבור – מכנים שונים', icon: '🔄', alt: 3, parentTip: 'התחילו מדוגמה של שעון: חצי שעה ועוד רבע שעה. משם – למה צריך מכנה משותף.' },
      diff_sub: { name: 'חיסור – מכנים שונים', icon: '↩️', alt: 1, parentTip: 'קודם מכנה משותף, ואז חיסור כמו במכנה שווה. בקשו לבדוק בחיבור הפוך.' },
      mixed: { name: 'מספרים מעורבים', icon: '🍕', alt: 0, parentTip: 'כמה פיצות שלמות אפשר להרכיב מ-7 רבעים? (1, ועוד 3 רבעים).' }
    },
    generate(skill, level) {
      const q = generators[skill](level);
      q.skill = skill; q.level = level;
      return q;
    },
    lesson, method, alternatives,
    testPlan: [['same_add', 1], ['same_sub', 1], ['expand', 1], ['mixed', 1], ['same_add', 2], ['diff_add', 1],
      ['diff_sub', 1], ['expand', 2], ['same_sub', 2], ['diff_add', 2], ['same_sub', 3], ['diff_add', 3]]
  });
})();
