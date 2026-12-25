// =====================================================
// נושא: שברים – הכנה למבחן, לפי העבודה המסכמת "שברים – חלק א" (שבילים פלוס, כיתה ה)
// =====================================================
(function () {
  const { rand, pick, m, frac, fbar, gcd, toMixed, fracKey, shuffle, cleanDistractors } = MG.util;
  const F = (n, d, w) => ({ w: w || 0, n, d });
  const NAMES = ['נועה', 'שקד', 'גפן', 'תמר', 'מאיה', 'יעל', 'אלון', 'בני', 'איתי', 'עומר'];
  const show = f => frac(f.n, f.d, f.w);
  const top = f => (f.w || 0) * f.d + f.n;                 // המונה כשאין שלמים
  const cmp = (a, b) => Math.sign(top(a) * b.d - top(b) * a.d);
  const SIGN = { '-1': '<', 0: '=', 1: '>' };
  // מסיחים לשברים: שונים בערכם מהתשובה
  function fd(ans, list) {
    const out = [], seen = new Set([fracKey(toMixed(top(ans), ans.d))]);
    for (const f of list) {
      if (!f || f.d <= 0 || f.n < 0 || (!f.n && !f.w)) continue;
      const k = fracKey(toMixed(top(f), f.d));
      if (!seen.has(k)) { seen.add(k); out.push(f); }
    }
    let k = 1;
    while (out.length < 3) {
      const f = F(ans.n + k, ans.d, ans.w);
      const key = fracKey(toMixed(top(f), f.d));
      if (!seen.has(key)) { seen.add(key); out.push(f); }
      k++;
    }
    return out.slice(0, 3);
  }
  // שבר-חלק של כמות, בטבלה כמו בדף: "איזה חלק? כמה?"
  const partTable = (n, d, total, what) => `<table class="ptable fr-table"><tr><th>איזה חלק?</th><th>כמה?</th></tr>
    <tr><td>1 (השלם)</td><td>${total} ${what}</td></tr><tr><td>${frac(1, d)}</td><td>${total / d} ${what}</td></tr>
    ${n > 1 ? `<tr><td>${frac(n, d)}</td><td>${total / d * n} ${what}</td></tr>` : ''}</table>`;
  const cakes = (d, color) => fbar(1, d, color || 'c1', frac(1, d));

  const generators = {
    // 1. חלק משלם – עוגות ופרוסות
    part(level) {
      if (level === 1) {
        const d = rand(3, 10);
        return {
          type: 'fraction', text: `סבתא פרסה עוגה ל-${d} פרוסות שוות. איזה חלק מהעוגה היא <b>פרוסה אחת</b>?`, answer: F(1, d),
          distractors: fd(F(1, d), [F(d, 1), F(1, d + 1), F(1, d - 1), F(d - 1, d)]),
          hint: 'כמה פרוסות שוות יש? זה המכנה. כמה לקחנו? זה המונה.',
          explain: `${cakes(d)}<p>${d} פרוסות שוות, לקחנו 1 ← ${m(frac(1, d))}</p>`
        };
      }
      if (level === 2) {
        const [a, b] = shuffle([rand(3, 6), rand(8, 12)]);
        const bigger = a < b ? `העוגה שחולקה ל-${a}` : `העוגה שחולקה ל-${b}`;
        return {
          type: 'choice', text: `שתי עוגות שוות בגודלן. אחת חולקה ל-${a} פרוסות שוות, והשנייה ל-${b}. מכל עוגה נשארה פרוסה אחת.<br><b>איזו פרוסה גדולה יותר?</b>`,
          answer: bigger, choices: shuffle([`העוגה שחולקה ל-${a}`, `העוגה שחולקה ל-${b}`, 'הן שוות']),
          hint: 'ככל שחותכים ליותר פרוסות, כל פרוסה... גדלה או קטנה?',
          explain: `${fbar(1, a, 'c1', frac(1, a))}${fbar(1, b, 'c2', frac(1, b))}
            <p>ככל שהמכנה <b>גדול</b> יותר, הפרוסה <b>קטנה</b> יותר. לכן ${m(frac(1, Math.min(a, b)) + ' > ' + frac(1, Math.max(a, b)))}</p>`
        };
      }
      const d = pick([3, 4, 5, 6]), w = rand(1, 2), n = rand(1, d - 1), ans = w * d + n;
      return {
        type: 'number', text: `משולש אחד הוא ${m(frac(1, d))} מצורה שלמה. כמה משולשים כאלה צריך כדי לבנות ${m(frac(n, d, w))} צורות?`, answer: ans,
        distractors: cleanDistractors(ans, [w + n, w * d, d + n, ans + d], 3),
        hint: `בכל צורה שלמה יש ${d} משולשים. כמה ב-${w}? ועוד ${n}.`,
        explain: `<ol class="steps"><li>צורה שלמה = ${d} משולשים, אז ${w} צורות = ${m(w + ' × ' + d + ' = ' + w * d)}</li>
          <li>ועוד ${frac(n, d)} = ${n} משולשים ← ${m(w * d + ' + ' + n + ' = ' + ans)}</li></ol>`
      };
    },
    // 2. השוואת שברים < > =
    compare(level) {
      let a, b, why;
      const kinds = level === 1 ? ['sameD', 'sameN', 'whole'] : level === 2 ? ['improper', 'half', 'equiv'] : ['commonD', 'mixedEq', 'equiv', 'sameN'];
      const kind = pick(kinds);
      if (kind === 'sameD') { const d = rand(5, 12); [a, b] = [F(rand(1, d - 1), d), F(rand(1, d - 1), d)]; why = 'המכנה שווה – החלקים באותו גודל. מי שיש לו יותר חלקים (מונה גדול) – גדול יותר.'; }
      else if (kind === 'sameN') { const n = rand(2, 9); [a, b] = shuffle([F(n, n + rand(1, 4)), F(n, n + rand(5, 9))]); why = 'המונה שווה. כשהמכנה גדול – כל חלק קטן יותר, ולכן השבר קטן יותר.'; }
      else if (kind === 'whole') { const x = rand(3, 9), y = pick([x, rand(3, 9)]); a = F(x, x); b = Math.random() < 0.5 ? F(y, y) : F(y - 1, y); why = `שבר שהמונה שלו שווה למכנה הוא שלם אחד: ${frac(x, x)} = 1.`; }
      else if (kind === 'improper') { const d = rand(3, 6), n = rand(1, d - 1); a = F(d + n, d); b = pick([F(n, d, 1), F(n + 1 < d ? n + 1 : n - 1 || 1, d, 1)]); why = `${frac(d + n, d)} = ${frac(n, d, 1)} (בשלם יש ${d} חלקים, ונשארו ${n}).`; }
      else if (kind === 'half') { const d = pick([5, 7, 9, 11]); a = F(1, 2); b = F(pick([Math.floor(d / 2), Math.ceil(d / 2)]), d); why = `חצי מ-${d} זה ${d / 2}. משווים את המונה ל-${d / 2}.`; }
      else if (kind === 'equiv') { const d = rand(2, 5), n = rand(1, d - 1), k = rand(2, 3); a = F(n, d); b = Math.random() < 0.6 ? F(n * k, d * k) : F(n * k + 1, d * k); why = `מרחיבים: ${m(frac(n, d) + ' = ' + frac(n * k, d * k))} (כופלים מונה ומכנה ב-${k}).`; }
      else if (kind === 'commonD') { const d = pick([4, 6, 8]); a = F(d - 1, d); b = F(d / 2 - 1 || 1, d / 2); why = `מכנה משותף ${d}: ${m(frac(b.n, b.d) + ' = ' + frac(b.n * 2, d))}, ומשווים ${d - 1} מול ${b.n * 2}.`; }
      else { const d = pick([10, 6, 4]), n = rand(1, d - 1), k = 3; a = F(n, d, 2); b = Math.random() < 0.6 ? F(n * k, d * k, 2) : F(n * k + 1, d * k, 2); why = 'השלמים שווים, אז משווים רק את השברים.'; }
      if (Math.random() < 0.5) [a, b] = [b, a];
      const sign = SIGN[cmp(a, b)];
      return {
        type: 'choice', text: `השלימו <span dir="ltr">&lt;</span> או <span dir="ltr">&gt;</span> או <span dir="ltr">=</span>:<br><span class="big">${m(show(a) + '  ___  ' + show(b))}</span>`,
        answer: sign, choices: ['<', '>', '='],
        hint: kind === 'sameD' ? 'מכנה שווה ← משווים מונים.' : kind === 'sameN' ? 'מונה שווה ← המכנה הגדול נותן חלקים קטנים.' : 'נסו להפוך לאותו מכנה, או להשוות לשלם או לחצי.',
        explain: `<p>${why}</p><p class="big">${m(show(a) + ' ' + sign + ' ' + show(b))}</p>`
      };
    },
    // 3. מספר מעורב ↔ שבר
    mixed(level) {
      const d = rand(2, level === 1 ? 5 : 9), w = rand(1, level === 3 ? 6 : 4);
      let n = rand(1, d - 1);
      if (level >= 2 && Math.random() < 0.3) { n = rand(1, 9); }
      const total = w * d + n;
      if (level !== 2 && Math.random() < 0.5 && n < d) {
        return {
          type: 'fraction', wantMixed: true, text: `כתבו כמספר מעורב: ${m(frac(total, d))}`, answer: F(n, d, w),
          check: v => (v.w || 0) === w && v.n * d === n * v.d && v.n < v.d,
          distractors: fd(F(n, d, w), [F(n, d, w + 1), F(d - n, d, w), F(w, d, n || 1), F(n, total, w)]),
          hint: `כמה פעמים ${d} נכנס ב-${total}? זה מספר השלמים. מה שנשאר הוא המונה.`,
          explain: `<ol class="steps"><li>${m(total + ' : ' + d + ' = ' + w)} ושארית ${n}</li>
            <li>${w} שלמים ועוד ${n} חלקים של ${frac(1, d)} ← ${m(frac(total, d) + ' = ' + frac(n, d, w))}</li></ol>`
        };
      }
      if (n >= d) n = rand(1, d - 1);
      const t2 = w * d + n;
      return {
        type: 'number', text: `השלימו: ${m(frac(n, d, w) + ' = ' + frac('?', d))}`, answer: t2,
        distractors: cleanDistractors(t2, [w + n, w * n + d, w * d, t2 + d], 3),
        hint: `בכל שלם יש ${d} חלקים. כמה חלקים ב-${w} שלמים? ועוד ${n}.`,
        explain: `<ol class="steps"><li>${m(w + ' × ' + d + ' = ' + w * d)} חלקים בשלמים</li><li>${m(w * d + ' + ' + n + ' = ' + t2)} ← ${m(frac(n, d, w) + ' = ' + frac(t2, d))}</li></ol>`
      };
    },
    // 4. שברים בין מספרים שלמים, וישר המספרים
    between(level) {
      if (level === 1) {
        const a = rand(2, 6), d = pick([3, 4, 5]), n = rand(1, d - 1), good = F(a * d + n, d);
        const bads = [F((a - 1) * d + n, d), F((a + 1) * d + n, d), F(n, d)];
        return {
          type: 'choice', text: `איזה שבר <b>גדול מ-${a} וקטן מ-${a + 1}</b>?`, answer: frac(good.n, good.d),
          choices: shuffle([good, ...bads].map(f => frac(f.n, f.d))),
          hint: `הפכו כל שבר למספר מעורב (כמה שלמים יש בו?) ובדקו אם הוא בין ${a} ל-${a + 1}.`,
          explain: `<p>${m(frac(good.n, good.d) + ' = ' + frac(n, d, a))} – יותר מ-${a} ופחות מ-${a + 1} ✔️</p>`
        };
      }
      if (level === 2) {
        const d = pick([2, 3, 4, 5, 7]), w = rand(2, 6);
        return {
          type: 'number', text: `על ישר המספרים: לאיזה מספר <b>שלם</b> שווה ${m(frac(w * d, d))}?`, answer: w,
          distractors: cleanDistractors(w, [w * d, d, w + 1, w - 1], 3),
          hint: `כמה פעמים ${d} נכנס ב-${w * d}?`,
          explain: `<p>${m(frac(w * d, d) + ' = ' + (w * d) + ' : ' + d + ' = ' + w)}</p><p>${w * d} חלקים של ${frac(1, d)} = ${w} שלמים 📏</p>`
        };
      }
      const a = rand(3, 9);
      const good = F(pick([1, 2]) === 1 ? 3 : 1, 4, a);   // בין a½ ל-(a+1)½
      const goodF = good.n === 3 ? F(3, 4, a) : F(1, 4, a + 1);
      const bads = [F(1, 4, a), F(3, 4, a + 1), F(1, 2, a + 2)];
      return {
        type: 'choice', text: `איזה מספר מעורב <b>גדול מ-${frac(1, 2, a)} וקטן מ-${frac(1, 2, a + 1)}</b>?`, answer: show(goodF),
        choices: shuffle([goodF, ...bads].map(show)),
        hint: `הטווח הוא מחצי אחרי ${a} ועד חצי אחרי ${a + 1}. ${frac(3, 4)} גדול מחצי, ${frac(1, 4)} קטן מחצי.`,
        explain: `<p>${m(show(goodF))} נמצא בין ${m(frac(1, 2, a))} ל-${m(frac(1, 2, a + 1))} ✔️</p>`
      };
    },
    // 5. חיבור וחיסור עם מכנה שווה (כולל פריטה)
    addsub(level) {
      const d = rand(4, 10);
      if (level === 1) {
        if (Math.random() < 0.5) {
          const a = rand(1, d - 2), b = rand(1, d - 1 - a), ans = toMixed(a + b, d);
          return {
            type: 'fraction', text: `חשבו: ${m(frac(a, d) + ' + ' + frac(b, d))}`, answer: ans,
            distractors: fd(ans, [F(a + b, d + d), F(a * b, d), F(a + b + 1, d)]),
            hint: 'המכנה שווה ← מחברים רק את המונים.', explain: `<p>${m(frac(a, d) + ' + ' + frac(b, d) + ' = ' + frac(a + b, d))}</p>${fbar(a + b, d, 'c2')}`
          };
        }
        const a = rand(1, d - 1), ans = F(d - a, d);
        return {
          type: 'fraction', text: `השלימו לשלם: ${m(frac(a, d) + ' + ? = 1')}`, answer: ans,
          distractors: fd(ans, [F(a, d), F(d - a, d * 2), F(d - a + 1, d)]),
          hint: `שלם = ${frac(d, d)}. כמה חלקים חסרים מ-${a} עד ${d}?`, explain: `<p>${m('1 = ' + frac(d, d))}, ו-${m(d + ' − ' + a + ' = ' + (d - a))} ← ${m(frac(d - a, d))}</p>${fbar(a, d, 'c1')}`
        };
      }
      if (level === 2) {
        if (Math.random() < 0.5) {
          const w = rand(2, 9), a = rand(1, d - 1), ans = F(d - a, d, w - 1);
          return {
            type: 'fraction', text: `חשבו: ${m(w + ' − ' + frac(a, d))}`, answer: ans,
            distractors: fd(ans, [F(a, d, w - 1), F(d - a, d, w), F(a, d, w)]),
            hint: `פורטים שלם אחד: ${m('1 = ' + frac(d, d))}`,
            explain: `<ol class="steps"><li>${m(w + ' = ' + frac(d, d, w - 1))}</li><li>${m(frac(d, d, w - 1) + ' − ' + frac(a, d) + ' = ' + show(ans))}</li></ol>`
          };
        }
        const w1 = rand(2, 5), w2 = rand(1, w1 - 1), b = rand(1, d - 2), a = rand(b + 1, d - 1), ans = toMixed((w1 - w2) * d + a - b, d);
        return {
          type: 'fraction', text: `חשבו: ${m(frac(a, d, w1) + ' − ' + frac(b, d, w2))}`, answer: ans,
          distractors: fd(ans, [F(a - b, d, w1 + w2), F(a + b, d, w1 - w2), F(a - b, d, w1 - w2 + 1)]),
          hint: 'שלמים עם שלמים, חלקים עם חלקים.',
          explain: `<p>שלמים: ${m(w1 + ' − ' + w2 + ' = ' + (w1 - w2))}, חלקים: ${m(frac(a, d) + ' − ' + frac(b, d) + ' = ' + frac(a - b, d))} ← ${m(show(ans))}</p>`
        };
      }
      if (Math.random() < 0.5) {
        const w1 = rand(4, 9), w2 = rand(1, w1 - 2), a = rand(1, d - 2), b = rand(a + 1, d - 1);
        const ans = toMixed((w1 * d + a) - (w2 * d + b), d);
        return {
          type: 'fraction', text: `חשבו: ${m(frac(a, d, w1) + ' − ' + frac(b, d, w2))}`, answer: ans,
          distractors: fd(ans, [F(b - a, d, w1 - w2), F(a + d - b, d, w1 - w2), F(b - a, d, w1 - w2 - 1)]),
          hint: `${frac(a, d)} פחות ${frac(b, d)}? לא מספיק חלקים! פורטים שלם: ${m(frac(a, d, w1) + ' = ' + frac(a + d, d, w1 - 1))}`,
          explain: `<ol class="steps"><li>פורטים שלם: ${m(frac(a, d, w1) + ' = ' + frac(a + d, d, w1 - 1))}</li>
            <li>שלמים: ${m((w1 - 1) + ' − ' + w2 + ' = ' + (w1 - 1 - w2))}, חלקים: ${m((a + d) + ' − ' + b + ' = ' + (a + d - b))}</li><li>${m(show(ans))}</li></ol>`
        };
      }
      const w = rand(1, 3), a = rand(2, d - 1), b = rand(1, a - 1);
      const ans = F(d - a + b, d);
      return {
        type: 'fraction', text: `השלימו: ${m(frac(a, d, w) + ' + ? = ' + frac(b, d, w + 1))}`, answer: toMixed(top(ans), d),
        distractors: fd(toMixed(top(ans), d), [F(a - b, d), F(b, d, 1), F(d - a, d)]),
        hint: `כמה חסר מ-${frac(a, d, w)} עד ${w + 1} שלם? ועוד ${frac(b, d)}.`,
        explain: `<ol class="steps"><li>עד השלם: ${m(frac(a, d, w) + ' + ' + frac(d - a, d) + ' = ' + (w + 1))}</li>
          <li>ועוד ${frac(b, d)}: ${m(frac(d - a, d) + ' + ' + frac(b, d) + ' = ' + frac(d - a + b, d))}</li></ol>`
      };
    },
    // 6. שלם × שבר, וסדר פעולות עם שברים
    times(level) {
      if (level === 1) {
        const d = rand(3, 9), n = rand(1, d - 1), k = rand(2, 6), ans = toMixed(k * n, d);
        return {
          type: 'fraction', text: `חשבו: ${m(k + ' × ' + frac(n, d))}`, answer: ans,
          distractors: fd(ans, [F(k * n, k * d), F(n, d * k), F(k + n, d)]),
          hint: `${k} × ${frac(n, d)} = ${frac(n, d)} ועוד ${frac(n, d)}... ${k} פעמים. כופלים רק את המונה!`,
          explain: `<ol class="steps"><li>${m(k + ' × ' + frac(n, d) + ' = ' + frac(k * n, d))} (המכנה נשאר)</li>
            ${k * n >= d ? `<li>${m(frac(k * n, d) + ' = ' + show(ans))}</li>` : ''}</ol>`
        };
      }
      if (level === 2) {
        const d = rand(2, 9), a = rand(2, 12), ans = a + 1;
        return {
          type: 'number', text: `חשבו לפי סדר הפעולות: ${m(a + ' + ' + d + ' × ' + frac(1, d))}`, answer: ans,
          distractors: cleanDistractors(ans, [a + d, (a + d) / d > 0 ? Math.round((a + d) / d) : 2, a * d + 1, ans + 1], 3),
          hint: 'קודם הכפל! וכמה זה ' + d + ' פעמים ' + d + '-ית?',
          explain: `<ol class="steps"><li>קודם הכפל: ${m(d + ' × ' + frac(1, d) + ' = ' + frac(d, d) + ' = 1')}</li><li>${m(a + ' + 1 = ' + ans)}</li></ol>`
        };
      }
      if (Math.random() < 0.5) {
        const k = pick([2, 3, 4, 6, 8]), target = pick([1, 2]);
        const ans = toMixed(target, k);
        return {
          type: 'fraction', text: `השלימו בשבר: ${m(k + ' × ? = ' + target)}`, answer: ans,
          distractors: fd(ans, [F(k, target * 10 + 1), F(1, k + 1), F(target, k + 1), F(k - 1, k)]),
          hint: `כמה פעמים צריך את ה-? כדי להגיע ל-${target}? נסו ${frac(1, k)}.`,
          explain: `<p>${m(k + ' × ' + show(ans) + ' = ' + frac(k * ans.n, ans.d) + ' = ' + target)} ✔️</p><p>💡 יש עוד דרכים להגיע ל-2, למשל ${m('4 × ' + frac(1, 2))} או ${m('6 × ' + frac(1, 3))}.</p>`
        };
      }
      const w = rand(4, 8), k = pick([2, 4, 6]), c = rand(1, Math.min(w - k / 2 - 1, 3)) || 1;
      const val = (w * 2 + 1) - k - 2 * c;           // בחצאים
      const ans = toMixed(val, 2);
      return {
        type: 'fraction', text: `חשבו לפי סדר הפעולות: ${m(frac(1, 2, w) + ' − ' + frac(1, 2) + ' × ' + k + ' − ' + c)}`, answer: ans,
        distractors: fd(ans, [toMixed(val + 2, 2), toMixed(Math.max(val - 2, 1), 2), F(1, 2, w - c)]),
        hint: `קודם הכפל: ${m(frac(1, 2) + ' × ' + k + ' = ' + k / 2)}. ואז משמאל לימין.`,
        explain: `<ol class="steps"><li>${m(frac(1, 2) + ' × ' + k + ' = ' + k / 2)}</li><li>${m(frac(1, 2, w) + ' − ' + k / 2 + ' = ' + frac(1, 2, w - k / 2))}</li>
          <li>${m(frac(1, 2, w - k / 2) + ' − ' + c + ' = ' + show(ans))}</li></ol>`
      };
    },
    // 7. שבר מכמות (1/8 מתלמידי הכיתה, 3/4 מהספר)
    ofqty(level) {
      const d = pick(level === 1 ? [2, 3, 4, 5] : [3, 4, 6, 8]);
      const n = level === 1 ? 1 : rand(2, d - 1);
      const unit = rand(2, level === 3 ? 25 : 12), total = unit * d, ans = unit * n;
      const story = level === 3
        ? pick([[`ב${pick(['ספר', 'חוברת'])} יש ${total} עמודים. ${pick(NAMES)} קרא/ה ${frac(n, d)} מהעמודים. כמה עמודים קרא/ה?`, 'עמודים'],
                [`בכיתה ${total} תלמידים. ${frac(n, d)} מהם משתתפים בחוג. כמה תלמידים בחוג?`, 'תלמידים']])
        : [`כמה זה ${m(frac(n, d))} מ-${total} ${pick(['מכוניות 🚗', 'סוכריות 🍬', 'עפרונות ✏️'])}?`, ''];
      return {
        type: 'number', text: story[0], answer: ans,
        distractors: cleanDistractors(ans, [total / n === Math.round(total / n) ? total / n : ans + 1, unit, total - ans, ans + unit], 3),
        hint: `קודם מוצאים כמה זה ${frac(1, d)}: מחלקים את ${total} ל-${d} חלקים שווים.${n > 1 ? ` ואז כופלים ב-${n}.` : ''}`,
        explain: `<ol class="steps"><li>${frac(1, d)} מ-${total}: ${m(total + ' : ' + d + ' = ' + unit)}</li>
          ${n > 1 ? `<li>${frac(n, d)}: ${m(unit + ' × ' + n + ' = ' + ans)}</li>` : ''}</ol>${partTable(n, d, total, story[1])}`
      };
    },
    // 8. בעיות מילוליות: פיצה ומרוץ שליחים
    story(level) {
      if (level === 1 || (level === 2 && Math.random() < 0.5)) {
        const d = 10, a = rand(2, 8), half = 5;
        const A = pick(NAMES), B = pick(NAMES.filter(x => x !== A));
        if (level === 1) {
          const ans = a === half ? 'הם אכלו אותו דבר' : a > half ? A : B;
          return {
            type: 'choice', text: `🍕 פיצה חולקה ל-10 פרוסות. ${A} אכל/ה ${frac(a, d)} פיצה, ו${B} אכל/ה ${frac(1, 2)} פיצה. <b>מי אכל/ה יותר?</b>`,
            answer: ans, choices: [A, B, 'הם אכלו אותו דבר'],
            hint: `כמה עשיריות זה חצי? ${m(frac(1, 2) + ' = ' + frac('?', 10))}`,
            explain: `<p>${m(frac(1, 2) + ' = ' + frac(5, 10))}. משווים ${a} עשיריות מול 5 עשיריות.</p>${fbar(a, 10, 'c1', A)}${fbar(5, 10, 'c2', B)}`
          };
        }
        const sum = a + half;
        const ans = sum < 10 ? 'פחות מפיצה אחת' : sum === 10 ? 'פיצה אחת בדיוק' : 'יותר מפיצה אחת';
        return {
          type: 'choice', text: `🍕 ${A} אכל/ה ${frac(a, d)} פיצה ו${B} אכל/ה ${frac(1, 2)} פיצה. יחד הם אכלו…`,
          answer: ans, choices: ['פחות מפיצה אחת', 'פיצה אחת בדיוק', 'יותר מפיצה אחת'],
          hint: `${frac(1, 2)} = ${frac(5, 10)}. כמה עשיריות יחד?`,
          explain: `<p>${m(frac(a, 10) + ' + ' + frac(5, 10) + ' = ' + frac(sum, 10))}. פיצה שלמה = ${frac(10, 10)} ← ${ans}.</p>`
        };
      }
      const len = rand(2, 3), part = pick([5, 4, 10]), runners = rand(3, len * part - 2);
      if (Math.random() < 0.5) {
        const ans = toMixed(runners, part);
        return {
          type: 'fraction', text: `🏃 במרוץ שליחים כל שליח רץ ${m(frac(1, part))} ק"מ. עד עכשיו רצו ${runners} שליחים. כמה ק"מ רצו?`, answer: ans,
          distractors: fd(ans, [F(runners, part * runners), F(1, part * runners), F(runners + 1, part)]),
          hint: `${runners} שליחים × ${frac(1, part)} ק"מ.`,
          explain: `<p>${m(runners + ' × ' + frac(1, part) + ' = ' + frac(runners, part))}${runners >= part ? ' = ' + m(show(ans)) : ''} ק"מ</p>`
        };
      }
      const ans = toMixed(len * part - runners, part);
      return {
        type: 'fraction', text: `🏃 אורך מרוץ השליחים ${len} ק"מ, וכל שליח רץ ${m(frac(1, part))} ק"מ. עד עכשיו רצו ${runners} שליחים. <b>כמה ק"מ נשארו</b> עד הסוף?`, answer: ans,
        distractors: fd(ans, [toMixed(runners, part), F(len * part - runners, part * 2), toMixed(len * part - runners + 1, part)]),
        hint: `קודם: כמה רצו? ${m(runners + ' × ' + frac(1, part))}. אחר כך: ${len} פחות זה.`,
        explain: `<ol class="steps"><li>רצו: ${m(runners + ' × ' + frac(1, part) + ' = ' + frac(runners, part))} ק"מ</li>
          <li>${len} ק"מ = ${frac(len * part, part)}. נשאר: ${m(frac(len * part, part) + ' − ' + frac(runners, part) + ' = ' + show(ans))} ק"מ</li></ol>`
      };
    }
  };

  const lesson = [
    {
      title: 'שבר = חלק משלם 🎂',
      html: `<p>סבתא אפתה שתי עוגות <b>שוות בגודלן</b>. אחת פרסה ל-6 פרוסות, ואחת ל-10:</p>
        ${fbar(1, 6, 'c1', frac(1, 6))}${fbar(1, 10, 'c2', frac(1, 10))}
        <p>פרוסה מעוגה של 6 היא ${m(frac(1, 6))}, ומעוגה של 10 היא ${m(frac(1, 10))}.</p>
        <p>💡 <b>יותר פרוסות ← כל פרוסה קטנה יותר.</b> לכן ${m(frac(1, 6) + ' > ' + frac(1, 10))}</p>`,
      quiz: { q: 'מה גדול יותר: 1/4 או 1/8?', options: ['1/4', '1/8', 'הם שווים'], answer: '1/4' }
    },
    {
      title: 'איך משווים שברים? ⚖️',
      html: `<ul><li><b>מכנה שווה</b> ← משווים מונים: ${m(frac(5, 9) + ' > ' + frac(3, 9))}</li>
        <li><b>מונה שווה</b> ← המכנה הקטן מנצח: ${m(frac(9, 10) + ' < ' + frac(9, 12) + '?')} לא! ${m(frac(9, 12) + ' < ' + frac(9, 10))}</li>
        <li><b>שלם</b>: ${m(frac(8, 8) + ' = ' + frac(7, 7) + ' = 1')}</li>
        <li><b>שברים שווים</b>: ${m(frac(1, 3) + ' = ' + frac(2, 6))} (כופלים מונה ומכנה ב-2)</li>
        <li><b>חצי</b> עוזר: ${m(frac(1, 2))} מול ${m(frac(5, 9))}? חצי מ-9 זה 4.5, ו-5 יותר ← ${m(frac(1, 2) + ' < ' + frac(5, 9))}</li></ul>`,
      quiz: { q: '7/8 ___ 3/4', options: ['>', '<', '='], answer: '>' }
    },
    {
      title: 'מספר מעורב 🍕🍕',
      html: `<p>${m(frac(9, 2))} = 9 חצאים. 2 חצאים הם פיצה שלמה, אז יש 4 פיצות שלמות ועוד חצי:</p>
        <p class="big">${m(frac(9, 2) + ' = ' + frac(1, 2, 4))}</p>
        <p>ולהפך: ${m(frac(1, 9, 3))} ← בכל שלם 9 חלקים: ${m('3 × 9 + 1 = 28')} ← ${m(frac(28, 9))}</p>`,
      quiz: { q: '10/8 = ?', options: ['1 2/8', '2 1/8', '1 8/10', '8/10'], answer: '1 2/8' }
    },
    {
      title: 'חיבור וחיסור – מכנה שווה ➕➖',
      html: `<p>${m(frac(3, 8) + ' + ' + frac(4, 8) + ' = ' + frac(7, 8))} – מחברים מונים, המכנה נשאר.</p>
        <p>${m('8 − ' + frac(1, 4))}? פורטים שלם אחד לרבעים: ${m('8 = ' + frac(4, 4, 7))} ← ${m(frac(3, 4, 7))}</p>
        <div class="example">${m(frac(5, 7, 7) + ' − ' + frac(6, 7, 3))}: 5 שביעיות פחות 6? לא מספיק! פורטים: ${m(frac(5, 7, 7) + ' = ' + frac(12, 7, 6))} ← ${m(frac(6, 7, 3))}</div>`,
      quiz: { q: '2/7 + ? = 1', options: ['5/7', '2/7', '5/14', '7/7'], answer: '5/7' }
    },
    {
      title: 'שבר מכמות 🚗',
      html: `<p>${m(frac(1, 3))} מ-12 מכוניות: מחלקים ל-3 קבוצות שוות ← ${m('12 : 3 = 4')} מכוניות.</p>
        <p>${m(frac(5, 6))} מ-12: קודם ${m(frac(1, 6))} = ${m('12 : 6 = 2')}, ואז ${m('2 × 5 = 10')} מכוניות.</p>
        ${partTable(3, 4, 88, 'עמודים')}
        <p>אופיר קרא ${m(frac(3, 4))} מספר של 88 עמודים ← 66 עמודים 📖</p>`,
      quiz: { q: '1/8 מ-32 תלמידים = ?', options: ['4', '8', '32', '24'], answer: '4' }
    },
    {
      title: 'סיכום 🏁',
      html: `<ul class="summary">
        <li>🎂 יותר חלקים ← כל חלק קטן יותר</li>
        <li>⚖️ השוואה: מכנה שווה, מונה שווה, שלם, חצי, או מרחיבים</li>
        <li>🍕 מספר מעורב ↔ שבר: כמה שלמים, ומה נשאר</li>
        <li>➖ חסרים חלקים? <b>פורטים שלם</b></li>
        <li>✖️ שלם × שבר ← כופלים רק את המונה</li>
        <li>🚗 שבר מכמות ← מחלקים במכנה, כופלים במונה</li>
        <li>⚡ ✖️ לפני ➕➖ גם עם שברים</li></ul>`
    }
  ];

  const method = [
    {
      title: '4 צעדים לכל שאלת שברים 👣',
      html: `<ol class="steps big-steps">
        <li>🔎 <b>מה שואלים?</b> השוואה, חישוב, או חלק מכמות?</li>
        <li>🍕 <b>מציירים</b> פיצה או פס – זה עוזר לראות.</li>
        <li>🧮 <b>מחשבים</b>: מכנה שווה? פורטים שלם אם צריך. ✖️ לפני ➕.</li>
        <li>✔️ <b>בודקים</b>: התשובה הגיונית? (חלק מכמות קטן מהכמות!)</li></ol>`
    },
    {
      title: 'דוגמה 1: המרוץ 🏃',
      html: `<div class="example">מרוץ של 2 ק"מ, כל שליח רץ ${frac(1, 5)} ק"מ. רצו 8 שליחים. כמה נשאר?</div>
        <ol class="steps reveal">
          <li>🔎 שואלים כמה <b>נשאר</b> – קודם כמה רצו.</li>
          <li>🍕 כל ק"מ = 5 חמישיות, אז 2 ק"מ = ${frac(10, 5)}</li>
          <li>🧮 רצו ${m('8 × ' + frac(1, 5) + ' = ' + frac(8, 5) + ' = ' + frac(3, 5, 1))}. נשאר ${m(frac(10, 5) + ' − ' + frac(8, 5) + ' = ' + frac(2, 5))} ק"מ</li>
          <li>✔️ ${m(frac(8, 5) + ' + ' + frac(2, 5) + ' = 2')} ✔️</li></ol>`
    },
    {
      title: 'דוגמה 2: סדר פעולות',
      html: `<div class="example">${m(frac(1, 2, 6) + ' − ' + frac(1, 2) + ' × 6 − 3 = ?')}</div>
        <ol class="steps reveal">
          <li>🔎 יש כפל – הוא קודם!</li>
          <li>🍕 ${m(frac(1, 2) + ' × 6 = 3')} (שש פעמים חצי = 3)</li>
          <li>🧮 ${m(frac(1, 2, 6) + ' − 3 − 3 = ' + frac(1, 2))}</li>
          <li>✔️ התשובה ${m(frac(1, 2))}</li></ol>`
    },
    {
      title: 'דוגמה 3: חוג טיסנאות ✈️',
      html: `<div class="example">בכיתה 15 בנים ו-17 בנות. ${frac(1, 8)} מהתלמידים בחוג. כמה בחוג?</div>
        <ol class="steps reveal">
          <li>🔎 קודם כמה תלמידים יש בכלל: ${m('15 + 17 = 32')}</li>
          <li>🍕 ${frac(1, 8)} מ-32 ← מחלקים ל-8 קבוצות</li>
          <li>🧮 ${m('32 : 8 = 4')} תלמידים</li>
          <li>✔️ 4 קטן מ-32 – הגיוני ✔️</li></ol>`
    }
  ];

  const alternatives = [
    {
      title: 'פיצות ועוגות 🍕', style: 'story',
      slides: [{
        title: 'במטבח של סבתא',
        html: `<p>סבתא מגישה פיצה ב-10 פרוסות. נועה אכלה 4 פרוסות (${frac(4, 10)}), ובני אכל חצי פיצה = 5 פרוסות (${frac(5, 10)}).</p>
          <p>מי אכל יותר? בני! ויחד? 9 פרוסות מתוך 10 – <b>פחות מפיצה שלמה</b>.</p>
          <p>💡 כשהפרוסות באותו גודל – פשוט סופרים פרוסות.</p>`,
        quiz: { q: 'פיצה של 10 פרוסות: אכלו 3/10 ועוד 1/2. כמה פרוסות?', options: ['8', '4', '13', '5'], answer: '8' }
      }]
    },
    {
      title: 'פסים צבועים 🟦', style: 'visual',
      slides: [{
        title: 'רואים את השבר',
        html: `${fbar(5, 9, 'c1', frac(5, 9))}${fbar(3, 9, 'c2', frac(3, 9))}<p>אותו פס, אותן משבצות – רואים ש-${frac(5, 9)} ארוך יותר.</p>
          ${fbar(1, 3, 'c1', frac(1, 3))}${fbar(2, 6, 'c2', frac(2, 6))}<p>אותו אורך צבוע ← ${m(frac(1, 3) + ' = ' + frac(2, 6))}</p>`
      }]
    },
    {
      title: 'ישר המספרים 📏', style: 'line',
      slides: [{
        title: 'שברים על הקו',
        html: `<p>בין כל שני מספרים שלמים יש 5 קפיצות קטנות – כל אחת ${frac(1, 5)}:</p>
          <div class="numline" dir="ltr"><span>0</span><span class="jump">➜</span><span>${frac(1, 5)}</span><span class="jump">…</span><span>1</span><span class="jump">…</span><span class="land">${frac(2, 5, 2)}</span><span class="jump">…</span><span>3</span></div>
          <p>${m(frac(28, 7))}? 28 קפיצות של שביעית = 4 קפיצות שלמות ← נוחתים על <b>4</b> 🐸</p>`,
        quiz: { q: 'לאן נוחתים: 12/4?', options: ['3', '4', '12', '8'], answer: '3' }
      }]
    },
    {
      title: 'כללים קצרים 🧩', style: 'steps',
      slides: [{
        title: 'חוקי הזהב של שברים',
        html: `<ol class="steps big-steps"><li>מכנה = לכמה חתכנו. מונה = כמה לקחנו.</li><li>מכנה שווה ← עובדים רק עם המונים.</li>
          <li>חסרים חלקים בחיסור ← פורטים שלם.</li><li>שבר מכמות ← : מכנה, × מונה.</li><li>✖️ לפני ➕➖.</li></ol>`
      }]
    }
  ];

  MG.registerTopic({
    id: 'fracprep', title: 'שברים – הכנה למבחן', subtitle: 'השוואה, מספרים מעורבים, שבר מכמות ובעיות', icon: '🎂', grade: 'ה', noCap: true,
    skills: {
      part: { name: 'חלק משלם', icon: '🎂', alt: 0, parentTip: 'חתכו יחד תפוח לשניים ותפוח לארבעה: איזו חתיכה גדולה יותר? יותר חתיכות ← כל חתיכה קטנה.' },
      compare: { name: 'השוואת שברים', icon: '⚖️', alt: 1, parentTip: 'שאלו קודם: המכנה שווה? המונה שווה? אם לא – השוו לחצי או לשלם.' },
      mixed: { name: 'מספר מעורב ושבר', icon: '🍕', alt: 0, parentTip: 'כמה פיצות שלמות אפשר להרכיב מ-9 חצאים? (4, ונשאר חצי).' },
      between: { name: 'שברים על ישר המספרים', icon: '📏', alt: 2, parentTip: 'ציירו קו 0–6 וסמנו יחד חמישיות. איפה נמצא 2 2/5?' },
      addsub: { name: 'חיבור וחיסור (מכנה שווה)', icon: '➕', alt: 0, parentTip: 'בחיסור עם פריטה: "פורטים" שלם אחד כמו לפרוט שטר לכסף קטן.' },
      times: { name: 'שלם × שבר וסדר פעולות', icon: '✖️', alt: 3, parentTip: '5 × 3/7 = 3/7 + 3/7 + ... חמש פעמים. כופלים רק את המונה.' },
      ofqty: { name: 'שבר מכמות', icon: '🚗', alt: 0, parentTip: 'סדרו 12 חפצים ל-3 ערימות: שליש = ערימה אחת. ואז 5/6 = חמש ערימות מתוך שש.' },
      story: { name: 'בעיות מילוליות', icon: '📖', alt: 0, parentTip: 'קראו יחד את השאלה וסמנו: מה יודעים? מה שואלים? ציירו פס או פיצה.' }
    },
    generate(skill, level) {
      // תשובת שבר שיוצאת מספר שלם (למשל 4 × 1/4) לא מתאימה למקלדת השברים – מגרילים שאלה אחרת
      let q;
      for (let i = 0; i < 30; i++) { q = generators[skill](level); if (q.type !== 'fraction' || q.answer.n > 0) break; }
      q.skill = skill; q.level = level;
      return q;
    },
    lesson, method, alternatives,
    // לפי סדר השאלות בעבודה המסכמת
    testPlan: [['part', 2], ['story', 1], ['story', 2], ['compare', 1], ['compare', 2], ['mixed', 1], ['mixed', 2],
      ['between', 1], ['addsub', 1], ['addsub', 3], ['times', 1], ['ofqty', 2]]
  });
})();
