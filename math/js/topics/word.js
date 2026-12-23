// =====================================================
// נושא: בעיות מילוליות למתחילים
// =====================================================
(function () {
  const { rand, pick, m, bar, cleanDistractors } = MG.util;
  const GIRLS = ['נועה', 'תמר', 'ליה', 'מאיה', 'שירה', 'יעל', 'אלה', 'הילה'];
  const BOYS = ['אורי', 'רון', 'גיל', 'איתי', 'עומר', 'דניאל'];
  const girl = () => pick(GIRLS), boy = () => pick(BOYS);
  const steps = (know, ask, op, ans, check) => `<ol class="steps">
    <li>📌 <b>מה יודעים?</b> ${know}</li><li>❓ <b>מה שואלים?</b> ${ask}</li>
    <li>🧮 <b>פעולה:</b> ${op}</li><li>💬 <b>תשובה במשפט:</b> ${ans}</li>${check ? `<li>✅ <b>בדיקה:</b> ${check}</li>` : ''}</ol>`;

  const generators = {
    add_sub(level) {
      const max = level === 1 ? 50 : level === 2 ? 500 : 1000;
      const a = rand(Math.floor(max / 4), max), b = rand(5, Math.floor(max / 3));
      const G = girl(), B = boy();
      const t = level === 3 ? pick([0, 1, 2, 3]) : pick([0, 1, 2]);
      if (t === 0) return {
        type: 'number', text: `בספרייה היו ${a} ספרים. הביאו עוד ${b} ספרים. כמה ספרים יש עכשיו?`, answer: a + b,
        distractors: cleanDistractors(a + b, [a - b, a + b + 10, a + b - 1], 3),
        hint: '"הביאו עוד" – הכמות גדלה.',
        explain: steps(`היו ${a}, הביאו ${b}.`, 'כמה יש עכשיו?', `הכמות גדלה ← חיבור: ${m(a + ' + ' + b + ' = ' + (a + b))}`, `עכשיו יש ${a + b} ספרים.`)
      };
      if (t === 1) {
        const big = a + b;
        return {
          type: 'number', text: `ל${G} היו ${big} מדבקות. היא נתנה ${b} מדבקות לחברה. כמה מדבקות נשארו ל${G}?`, answer: a,
          distractors: cleanDistractors(a, [big + b, a + 10, a - 1], 3),
          hint: '"נתנה" – הכמות קטנה.',
          explain: steps(`היו ${big}, נתנה ${b}.`, 'כמה נשאר?', `הכמות קטנה ← חיסור: ${m(big + ' − ' + b + ' = ' + a)}`, `ל${G} נשארו ${a} מדבקות.`, m(a + ' + ' + b + ' = ' + big))
        };
      }
      if (t === 2) {
        const big = a + b;
        return {
          type: 'number', text: `ל${G} יש ${big} קלפים ול${B} יש ${a} קלפים. בכמה קלפים יש ל${G} יותר?`, answer: b,
          distractors: cleanDistractors(b, [big + a, b + 10, b - 1], 3),
          hint: '"בכמה יותר" – מחפשים את ההפרש.',
          explain: steps(`ל${G} ${big}, ל${B} ${a}.`, 'מה ההפרש?', `הפרש ← חיסור: ${m(big + ' − ' + a + ' = ' + b)}`, `ל${G} יש ${b} קלפים יותר.`)
        };
      }
      // מלכודת: "יותר" שמוביל לחיסור
      const big = a + b;
      return {
        type: 'number', text: `ל${G} יש ${big} גולות. זה <b>${b} יותר</b> ממה שיש ל${B}. כמה גולות יש ל${B}?`, answer: a,
        distractors: cleanDistractors(a, [big + b, a + 10, b], 3),
        hint: `מי הגדול? ל${G} יש יותר, אז ל${B} יש פחות!`,
        explain: steps(`ל${G} ${big}, וזה ${b} יותר מ${B}.`, `כמה ל${B}?`, `ל${B} פחות ← חיסור (למרות המילה "יותר"!): ${m(big + ' − ' + b + ' = ' + a)}`, `ל${B} יש ${a} גולות.`)
          + bar(B, 1, a, 'c1') + `<div class="bar-row"><span class="bar-label">${G}</span><div class="bar"><div class="bar-box c1">${a}</div><div class="bar-box c2">${b}</div></div></div>`
      };
    },

    mul_div(level) {
      const g = rand(2, level === 1 ? 6 : 9), n = rand(level === 3 ? 12 : 2, level === 1 ? 9 : level === 2 ? 12 : 25);
      const G = girl();
      const t = pick([0, 1, 2, 3]);
      if (t === 0) return {
        type: 'number', text: `בכל קופסה יש ${n} עפרונות. כמה עפרונות יש ב-${g} קופסאות?`, answer: g * n,
        distractors: cleanDistractors(g * n, [g + n, g * n + n, g * n - g], 3),
        hint: 'קבוצות שוות שחוזרות כמה פעמים ← כפל.',
        explain: steps(`${g} קופסאות, ${n} בכל אחת.`, 'כמה בסך הכול?', `קבוצות שוות ← כפל: ${m(g + ' × ' + n + ' = ' + g * n)}`, `יש ${g * n} עפרונות.`)
      };
      if (t === 1) return {
        type: 'number', text: `${G} חילקה ${g * n} סוכריות <b>שווה בשווה</b> בין ${g} חברות. כמה סוכריות קיבלה כל חברה?`, answer: n,
        distractors: cleanDistractors(n, [g * n - g, g * n * g, n + 1, g], 3),
        hint: '"שווה בשווה" ← חילוק.',
        explain: steps(`${g * n} סוכריות, ${g} חברות.`, 'כמה לכל אחת?', `חלוקה שווה ← חילוק: ${m(g * n + ' : ' + g + ' = ' + n)}`, `כל חברה קיבלה ${n} סוכריות.`, m(n + ' × ' + g + ' = ' + g * n))
      };
      if (t === 2) return {
        type: 'number', text: `מחברת עולה ${n} ש"ח. כמה עולות ${g} מחברות?`, answer: g * n,
        distractors: cleanDistractors(g * n, [g + n, g * n + 1, n], 3),
        hint: 'מחיר של אחת × כמה קונים.',
        explain: steps(`אחת ב-${n} ש"ח, קונים ${g}.`, 'כמה כל המחברות?', `${m(n + ' × ' + g + ' = ' + g * n)}`, `${g} מחברות עולות ${g * n} ש"ח.`)
      };
      return {
        type: 'number', text: `בכיתה ${g * n} תלמידים. מסדרים אותם בקבוצות של ${g}. כמה קבוצות יהיו?`, answer: n,
        distractors: cleanDistractors(n, [g * n - g, g * n + g, g], 3),
        hint: 'כמה פעמים נכנס ' + g + ' ב-' + g * n + '? ← חילוק.',
        explain: steps(`${g * n} תלמידים, ${g} בכל קבוצה.`, 'כמה קבוצות?', `${m(g * n + ' : ' + g + ' = ' + n)}`, `יהיו ${n} קבוצות.`)
      };
    },

    which_op(level) {
      const a = rand(3, 9), b = rand(2, 8);
      const list = [
        ['חיבור', `לדני ${a} כדורים, וקיבל עוד ${b}. כמה יש לו עכשיו?`],
        ['חיבור', `בכיתה ${a * 3} בנות ו-${b * 2} בנים. כמה ילדים בכיתה?`],
        ['חיסור', `היו ${a * b} עוגיות. אכלו ${b}. כמה נשארו?`],
        ['חיסור', `ספר של ${a * 20} עמודים. קראתי ${b * 10}. כמה עמודים נשארו לקרוא?`],
        ['כפל', `${a} שקיות, בכל שקית ${b} תפוחים. כמה תפוחים יש?`],
        ['כפל', `כרטיס עולה ${a} ש"ח. כמה עולים ${b} כרטיסים?`],
        ['חילוק', `${a * b} מדבקות מחולקות שווה בין ${b} ילדים. כמה לכל ילד?`],
        ['חילוק', `${a * b} ביצים, ${b} בכל תבנית. כמה תבניות?`]
      ];
      const [op, story] = pick(list);
      const why = { 'חיבור': 'מצרפים כמויות – הכמות גדלה', 'חיסור': 'מורידים / מחפשים מה נשאר או הפרש', 'כפל': 'קבוצות שוות שחוזרות', 'חילוק': 'מחלקים שווה בשווה / כמה קבוצות' };
      return {
        type: 'choice', text: `${story}<br><b>איזו פעולה צריך?</b>`, answer: op, choices: ['חיבור', 'חיסור', 'כפל', 'חילוק'],
        hint: 'האם מצרפים? מורידים? יש קבוצות שוות? מחלקים?',
        explain: `<p><b>${op}</b> – כי ${why[op]}.</p>`
      };
    },

    two_step(level) {
      const G = girl(), B = boy();
      const t = pick(level === 1 ? [0, 1] : [0, 1, 2, 3]);
      if (t === 0) {
        const n = rand(2, level === 1 ? 4 : 6), p = rand(3, level === 1 ? 9 : 15), pay = Math.ceil((n * p + rand(1, 20)) / 10) * 10;
        const ans = pay - n * p;
        return {
          type: 'number', text: `${G} קנתה ${n} מחברות ב-${p} ש"ח כל אחת. היא שילמה ${pay} ש"ח. כמה עודף קיבלה?`, answer: ans,
          distractors: cleanDistractors(ans, [n * p, pay - p, pay - n - p], 3),
          hint: 'שני שלבים: קודם כמה עלו כל המחברות, ואחר כך כמה עודף.',
          explain: steps(`${n} מחברות, ${p} ש"ח כל אחת, שילמה ${pay}.`, 'כמה עודף?', `שלב 1: ${m(n + ' × ' + p + ' = ' + n * p)} (המחיר). שלב 2: ${m(pay + ' − ' + n * p + ' = ' + ans)}`, `${G} קיבלה ${ans} ש"ח עודף.`)
        };
      }
      if (t === 1) {
        const a = rand(10, 40), b = rand(5, 20), c = rand(3, a + b - 1);
        const ans = a + b - c;
        return {
          type: 'number', text: `באוטובוס היו ${a} נוסעים. בתחנה עלו ${b} ו<b>ירדו</b> ${c}. כמה נוסעים יש עכשיו?`, answer: ans,
          distractors: cleanDistractors(ans, [a + b + c, a - b + c, a + b], 3),
          hint: 'קודם מוסיפים את מי שעלה, אחר כך מורידים את מי שירד.',
          explain: steps(`${a} נוסעים, עלו ${b}, ירדו ${c}.`, 'כמה עכשיו?', `${m(a + ' + ' + b + ' = ' + (a + b))}, ואז ${m((a + b) + ' − ' + c + ' = ' + ans)}`, `יש ${ans} נוסעים.`)
        };
      }
      if (t === 2) {
        const each = rand(3, 8), kids = rand(3, 6), extra = rand(2, 9);
        const ans = each * kids + extra;
        return {
          type: 'number', text: `${B} חילק סוכריות ל-${kids} חברים, ${each} לכל אחד, ונשארו לו עוד ${extra}. כמה סוכריות היו לו בהתחלה?`, answer: ans,
          distractors: cleanDistractors(ans, [each * kids, each + kids + extra, each * kids - extra], 3),
          hint: 'כמה חילק בסך הכול? ואז מוסיפים מה שנשאר.',
          explain: steps(`${kids} חברים × ${each}, נשארו ${extra}.`, 'כמה בהתחלה?', `${m(kids + ' × ' + each + ' = ' + each * kids)}, ${m(each * kids + ' + ' + extra + ' = ' + ans)}`, `היו לו ${ans} סוכריות.`)
        };
      }
      const price = rand(4, 12), q1 = rand(2, 5), q2 = rand(2, 5);
      const ans = price * (q1 + q2);
      return {
        type: 'number', text: `כרטיס לסרט עולה ${price} ש"ח. ${G} קנתה ${q1} כרטיסים ו${B} קנה ${q2}. כמה שילמו יחד?`, answer: ans,
        distractors: cleanDistractors(ans, [price + q1 + q2, price * q1, price * q1 * q2], 3),
        hint: 'אפשר לחשב כמה כרטיסים יחד, ואז לכפול במחיר.',
        explain: steps(`מחיר ${price}, ${q1} ו-${q2} כרטיסים.`, 'כמה שילמו יחד?', `${m(q1 + ' + ' + q2 + ' = ' + (q1 + q2))} כרטיסים, ${m((q1 + q2) + ' × ' + price + ' = ' + ans)}`, `שילמו ${ans} ש"ח.`)
      };
    },

    // חילוק עם שארית – מה עושים עם השארית?
    remainder(level) {
      const per = rand(3, level === 1 ? 5 : 9), full = rand(3, level === 1 ? 6 : 12), r = rand(1, per - 1);
      const total = per * full + r;
      if (Math.random() < 0.5) return {
        type: 'number', text: `${total} ילדים נוסעים לטיול במכוניות. בכל מכונית ${per} ילדים. <b>כמה מכוניות צריך</b> כדי שכולם ייסעו?`, answer: full + 1,
        distractors: cleanDistractors(full + 1, [full, r, total - per], 3),
        hint: `${m(total + ' : ' + per)} – יש שארית. האם אפשר להשאיר ילדים בבית? 😉`,
        explain: steps(`${total} ילדים, ${per} במכונית.`, 'כמה מכוניות?', `${m(total + ' : ' + per + ' = ' + full)} ושארית ${r}`, `צריך ${full + 1} מכוניות – עוד מכונית בשביל ${r} הילדים שנשארו!`)
      };
      return {
        type: 'number', text: `יש ${total} עוגיות. אורזים ${per} עוגיות בכל קופסה. <b>כמה קופסאות מלאות</b> אפשר להכין?`, answer: full,
        distractors: cleanDistractors(full, [full + 1, r, per], 3),
        hint: `${m(total + ' : ' + per)} – מה עושים עם העוגיות שנשארו? הן לא ממלאות קופסה.`,
        explain: steps(`${total} עוגיות, ${per} בקופסה.`, 'כמה קופסאות מלאות?', `${m(total + ' : ' + per + ' = ' + full)} ושארית ${r}`, `אפשר להכין ${full} קופסאות מלאות (ו-${r} עוגיות נשארות בחוץ).`)
      };
    }
  };

  const lesson = [
    {
      title: 'בעיה מילולית = סיפור עם שאלה 📖',
      html: `<p>בבעיה מילולית החשבון "מתחבא" בתוך סיפור. התפקיד שלנו: <b>להבין את הסיפור</b> ולמצוא את התרגיל.</p>
        <div class="example">לנועה 12 מדבקות. היא קיבלה עוד 5. כמה יש לה עכשיו?</div>
        <p>📌 יודעים: 12, ועוד 5 &nbsp; ❓ שואלים: כמה עכשיו &nbsp; 🧮 ${m('12 + 5 = 17')} &nbsp; 💬 לנועה 17 מדבקות.</p>`
    },
    {
      title: 'ארבע הפעולות – מתי משתמשים? 🧭',
      html: `<table class="cmp"><tr><th>פעולה</th><th>מתי?</th><th>מילים שעוזרות</th></tr>
        <tr><td>➕ חיבור</td><td>מצרפים, הכמות גדלה</td><td>עוד, יחד, בסך הכול</td></tr>
        <tr><td>➖ חיסור</td><td>מורידים, מה נשאר, הפרש</td><td>נשאר, נתן, בכמה יותר/פחות</td></tr>
        <tr><td>✖️ כפל</td><td>קבוצות שוות חוזרות</td><td>בכל אחד, כל אחת, פי</td></tr>
        <tr><td>➗ חילוק</td><td>מחלקים שווה / כמה קבוצות</td><td>שווה בשווה, לכל אחד</td></tr></table>
        <p>⚠️ מילים עוזרות, אבל <b>תמיד</b> חושבים על הסיפור – לפעמים "יותר" דווקא מוביל לחיסור!</p>`,
      quiz: { q: '5 שקיות ובכל אחת 4 תפוחים. איזו פעולה?', options: ['כפל', 'חיבור', 'חיסור', 'חילוק'], answer: 'כפל' }
    },
    {
      title: 'בעיה עם שני שלבים 🪜',
      html: `<div class="example">קניתי 3 ארטיקים ב-4 ש"ח כל אחד. שילמתי 20 ש"ח. כמה עודף?</div>
        <ol class="steps"><li>שלב 1 – כמה עלו הארטיקים? ${m('3 × 4 = 12')}</li><li>שלב 2 – כמה עודף? ${m('20 − 12 = 8')}</li></ol>
        <p>💬 קיבלתי 8 ש"ח עודף.</p>`,
      quiz: { q: 'היו 10 ציפורים. עפו 3 ונחתו 5. כמה עכשיו?', options: ['12', '18', '8', '2'], answer: '12' }
    },
    {
      title: 'שארית – לחשוב על הסיפור! 🚗',
      html: `<p>${m('14 : 4 = 3')} ושארית 2. מה התשובה? תלוי בסיפור:</p>
        <ul><li>14 ילדים, 4 במכונית – כמה מכוניות? <b>4</b> (גם ל-2 הנותרים צריך מכונית!)</li>
        <li>14 עוגיות, 4 בקופסה – כמה קופסאות מלאות? <b>3</b></li></ul>`
    },
    {
      title: 'סיכום 🏁',
      html: `<ul class="summary"><li>📖 קוראים פעמיים</li><li>📌 מה יודעים? ❓ מה שואלים?</li><li>🧭 בוחרים פעולה לפי הסיפור</li>
        <li>💬 עונים במשפט שלם</li><li>✅ בודקים: האם התשובה הגיונית?</li></ul>`
    }
  ];

  const method = [
    {
      title: '5 צעדים לכל בעיה מילולית 👣',
      html: `<ol class="steps big-steps"><li>📖 <b>קוראים</b> את הבעיה פעמיים.</li><li>📌 <b>מסמנים</b> מה יודעים (המספרים ומה הם אומרים).</li>
        <li>❓ <b>מבינים</b> מה שואלים.</li><li>🧮 <b>בוחרים פעולה</b> ומחשבים (אם צריך – בשלבים, בדף העזר 📝).</li>
        <li>💬 <b>עונים במשפט</b> ו<b>בודקים</b> שזה הגיוני.</li></ol>`
    },
    {
      title: 'דוגמה',
      html: `<div class="example">לתמר 45 ש"ח. היא קנתה ספר ב-28 ש"ח ומחברת ב-9 ש"ח. כמה כסף נשאר לה?</div>
        <ol class="steps reveal"><li>📖 קראנו פעמיים 👀</li><li>📌 יש 45, קנתה ב-28 וב-9.</li><li>❓ כמה נשאר?</li>
        <li>🧮 ${m('28 + 9 = 37')} ← ${m('45 − 37 = 8')}</li><li>💬 לתמר נשארו 8 ש"ח. ✅ ${m('8 + 37 = 45')} ✔️</li></ol>`
    }
  ];

  const alternatives = [
    {
      title: 'מציירים את הסיפור 🎨', style: 'visual',
      slides: [{
        title: 'ציור עוזר להבין',
        html: `<div class="example">לרון 3 שקיות, בכל שקית 4 כדורים. כמה כדורים?</div>
          <div class="groups"><div class="group">⚽⚽⚽⚽</div><div class="group">⚽⚽⚽⚽</div><div class="group">⚽⚽⚽⚽</div></div>
          <p>רואים 3 קבוצות שוות ← כפל: ${m('3 × 4 = 12')}</p><p>💡 לא בטוחים מה לעשות? מציירים בדף העזר 📝 – עיגולים, קווים, מה שעוזר!</p>`
      }]
    },
    {
      title: 'מספרים קטנים קודם 🔍', style: 'steps',
      slides: [{
        title: 'מחליפים במספרים קלים',
        html: `<p>מספרים גדולים מבלבלים? מחליפים אותם במספרים קטנים ופותרים:</p>
          <div class="example">"ל${pick(GIRLS)} 348 ש"ח. מחברת עולה 12 ש"ח. כמה מחברות אפשר לקנות?"</div>
          <p>אותו סיפור עם מספרים קטנים: 10 ש"ח, מחברת ב-2 ש"ח ← כמה מחברות? 5, כי ${m('10 : 2')} ← <b>חילוק</b>!</p>
          <p>עכשיו אותה פעולה עם המספרים האמיתיים: ${m('348 : 12 = 29')}</p>`
      }]
    },
    {
      title: 'מודל פסים 🟦', style: 'line',
      slides: [{
        title: 'חלק, חלק ושלם',
        html: `<p>בכל בעיית חיבור/חיסור יש <b>שני חלקים</b> ו<b>שלם</b>:</p>
          <div class="bar-row"><span class="bar-label">השלם</span><div class="bar"><div class="bar-box c1" style="min-width:120px">?</div><div class="bar-box c2" style="min-width:70px">5</div></div></div>
          <ul><li>יודעים את שני החלקים? ← <b>מחברים</b>.</li><li>יודעים את השלם וחלק אחד? ← <b>מחסרים</b>.</li></ul>`
      }]
    },
    {
      title: 'מספרים כסיפור מהחיים 🛒', style: 'story',
      slides: [{
        title: 'מדמיינים שזה קורה לי',
        html: `<p>מדמיינים שאני בסיפור: "יש לי 20 ש"ח בכיס, אני קונה גלידה ב-7…"</p>
          <p>מה קורה לכסף שלי? <b>הוא קטן</b> ← חיסור: ${m('20 − 7 = 13')}</p>
          <p>"קונה 3 גלידות ב-7 כל אחת"? אני משלם 7, ועוד 7, ועוד 7 ← כפל: ${m('3 × 7 = 21')}</p>`
      }]
    }
  ];

  MG.registerTopic({
    id: 'word', title: 'בעיות מילוליות', subtitle: 'למתחילים – מהסיפור לתרגיל', icon: '📖', grade: 'ה',
    skills: {
      which_op: { name: 'איזו פעולה?', icon: '🧭', alt: 0, parentTip: 'בקשו לספר את הסיפור במילים שלה/שלו ולצייר אותו, לפני שמחשבים.' },
      add_sub: { name: 'חיבור וחיסור', icon: '➕', alt: 2, parentTip: 'שאלו: "הכמות גדלה או קטנה?" ושימו לב לבעיות שבהן "יותר" מוביל לחיסור.' },
      mul_div: { name: 'כפל וחילוק', icon: '✖️', alt: 0, parentTip: 'חפשו "קבוצות שוות" – אם יש, זה כפל או חילוק. ציירו את הקבוצות.' },
      two_step: { name: 'בעיות בשני שלבים', icon: '🪜', alt: 1, parentTip: 'שאלו: "מה צריך לדעת קודם?" כתבו כל שלב בשורה נפרדת.' },
      remainder: { name: 'שארית – מה עושים?', icon: '🚗', alt: 3, parentTip: 'דמיינו את המצב באמת: האם ילדים יכולים להישאר בלי מכונית?' }
    },
    generate(skill, level) { const q = generators[skill](level); q.skill = skill; q.level = level; return q; },
    lesson, method, alternatives,
    testPlan: [['which_op', 1], ['add_sub', 1], ['mul_div', 1], ['which_op', 2], ['add_sub', 2], ['mul_div', 2],
      ['two_step', 1], ['remainder', 1], ['add_sub', 3], ['two_step', 2], ['remainder', 2], ['two_step', 3]]
  });
})();
