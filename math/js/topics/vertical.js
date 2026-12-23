// =====================================================
// נושא: כפל במאונך
// =====================================================
(function () {
  const { rand, pick, m, vertical, cleanDistractors } = MG.util;

  // הסבר צעד-צעד לכפל במספר חד-ספרתי
  function stepsOne(top, b) {
    const digits = String(top).split('').reverse().map(Number);
    const names = ['האחדות', 'העשרות', 'המאות', 'האלפים'];
    let carry = 0, out = [], carries = '';
    const lines = [];
    digits.forEach((d, i) => {
      const p = d * b + carry;
      const write = i === digits.length - 1 ? p : p % 10;
      lines.push(`<li>${names[i]}: ${m(d + ' × ' + b + (carry ? ' + ' + carry + ' (זוכרים)' : '') + ' = ' + p)} ← ${i === digits.length - 1 ? `כותבים <b>${p}</b>` : `כותבים <b>${p % 10}</b>${p >= 10 ? `, זוכרים <b>${Math.floor(p / 10)}</b>` : ''}`}</li>`);
      carries = (i < digits.length - 1 && p >= 10 ? Math.floor(p / 10) : ' ') + carries;
      carry = Math.floor(p / 10);
      out.unshift(write);
    });
    return { lines: lines.join(''), carries: carries.replace(/^ +/, '') };
  }
  function carriesStr(top, b) {
    const digits = String(top).split('').reverse().map(Number);
    let carry = 0, s = '';
    digits.forEach((d, i) => { const p = d * b + carry; carry = Math.floor(p / 10); s = (i < digits.length - 1 && carry ? carry : ' ') + s; });
    return s + ' ';
  }

  function oneDigit(top, b) {
    const ans = top * b;
    const st = stepsOne(top, b);
    // מסיח נפוץ: שכחו את ה"זוכרים"
    const noCarry = Number(String(top).split('').map(d => (d * b) % 10).join(''));
    const concat = Number(String(top).split('').map(d => d * b).join(''));
    return {
      type: 'number', vertical: [top, b], text: 'פתרו במאונך:', answer: ans,
      distractors: cleanDistractors(ans, [noCarry, concat, ans + 10, ans - 10, top + b], 3),
      hint: `מתחילים מהאחדות (מימין): ${m(top % 10 + ' × ' + b)}. אם יוצא יותר מ-9 – כותבים את האחדות וזוכרים את העשרות.`,
      explain: `<ol class="steps">${st.lines}</ol>${vertical(top, b, { result: ans, carries: carriesStr(top, b) })}`
    };
  }

  const generators = {
    two_by_one(level) {
      let top, b;
      do { top = rand(11, 99); b = rand(level === 3 ? 6 : 2, 9); }
      while (level === 1 ? ((top % 10) * b >= 10 || Math.floor(top / 10) * b >= 10) : (top % 10) * b < 10);
      return oneDigit(top, b);
    },
    three_by_one(level) {
      let top, b;
      if (level === 1) { do { top = rand(101, 999); b = rand(2, 4); } while (String(top).split('').some(d => d * b >= 10)); }
      else if (level === 2) { top = rand(101, 999); b = rand(3, 9); }
      else { top = rand(1, 9) * 100 + rand(1, 9); b = rand(4, 9); if (Math.random() < 0.5) top = rand(1, 9) * 1000 + rand(10, 999); }
      return oneDigit(top, b);
    },
    // כפל בעשרות ובמאות עגולות
    by_tens(level) {
      let a, b;
      if (level === 1) { a = rand(2, 9) * 10; b = rand(2, 9); }
      else if (level === 2) { a = rand(2, 9) * pick([10, 100]); b = rand(2, 9) * 10; }
      else { a = rand(11, 49) * 10; b = rand(2, 9) * pick([10, 100]); }
      const ans = a * b;
      const za = String(a).match(/0*$/)[0].length, zb = String(b).match(/0*$/)[0].length;
      const ca = a / 10 ** za, cb = b / 10 ** zb;
      return {
        type: 'number', text: `חשבו בראש: ${m(a + ' × ' + b)}`, answer: ans,
        distractors: cleanDistractors(ans, [ans / 10, ans * 10, ca * cb, ans + 100], 3),
        hint: `כופלים בלי האפסים: ${m(ca + ' × ' + cb)}, ואז מוסיפים את כל האפסים בסוף.`,
        explain: `<ol class="steps"><li>מורידים אפסים: ${m(ca + ' × ' + cb + ' = ' + ca * cb)}</li>
          <li>סופרים אפסים: ${za + zb} ← מוסיפים אותם: <b>${ans}</b></li></ol>`
      };
    },
    two_by_two(level) {
      let top, b;
      if (level === 1) { top = rand(12, 49); b = rand(11, 19); }
      else if (level === 2) { top = rand(12, 99); b = rand(12, 99); }
      else { top = rand(102, 499); b = rand(12, 59); }
      if (b % 10 === 0) b++;
      const ans = top * b, u = b % 10, t = Math.floor(b / 10);
      const p1 = top * u, p2 = top * t * 10;
      return {
        type: 'number', vertical: [top, b], text: 'פתרו במאונך (כדאי להיעזר בדף העזר 📝):', answer: ans,
        distractors: cleanDistractors(ans, [p1 + top * t, p1 + p2 + 10, p1 + p2 - 100, top * (u + t)], 3),
        hint: `שתי שורות: ${m(top + ' × ' + u)}, ואז ${m(top + ' × ' + t * 10)} (מתחילים ב-0 בשורה השנייה), ובסוף מחברים.`,
        explain: `<ol class="steps">
          <li>שורה 1: ${m(top + ' × ' + u + ' = ' + p1)}</li>
          <li>שורה 2: כופלים ב-${t} עשרות ← כותבים <b>0</b> מימין, ואז ${m(top + ' × ' + t + ' = ' + top * t)} ← <b>${p2}</b></li>
          <li>מחברים: ${m(p1 + ' + ' + p2 + ' = ' + ans)}</li>
          <li>⚠️ טעות נפוצה: לשכוח את ה-0 בשורה השנייה (${m(p1 + ' + ' + top * t + ' = ' + (p1 + top * t))} – לא נכון).</li></ol>
          ${vertical(top, b, { rows: [p1, p2], result: ans })}`
      };
    },
    // אומדן ובדיקת סבירות
    estimate(level) {
      const top = rand(level === 1 ? 21 : 31, level === 3 ? 389 : 98), b = level === 3 ? rand(12, 39) : rand(3, 9);
      const ans = top * b;
      const wrong = Math.random() < 0.5;
      const shown = wrong ? pick([ans + 100, ans - 100 > 0 ? ans - 100 : ans + 200, Math.round(ans / 10), ans * 10]) : ans;
      const ra = Math.round(top / 10) * 10 * (top >= 100 ? 1 : 1), rb = b >= 10 ? Math.round(b / 10) * 10 : b;
      const est = ra * rb;
      return {
        type: 'choice', text: `${g2()} פתרה: ${m(top + ' × ' + b + ' = ' + shown)}. האם זה נכון?`,
        answer: wrong ? 'לא נכון' : 'נכון', choices: ['נכון', 'לא נכון'],
        hint: `עגלו: ${m(top + ' ≈ ' + ra)}${rb !== b ? `, ${m(b + ' ≈ ' + rb)}` : ''}. כמה זה בערך? ובדקו גם את ספרת האחדות!`,
        explain: `<ol class="steps"><li>אומדן: ${m(ra + ' × ' + rb + ' = ' + est)} – התשובה צריכה להיות קרובה ל-${est}.</li>
          <li>ספרת האחדות: ${m((top % 10) + ' × ' + (b % 10) + ' = ' + (top % 10) * (b % 10))} ← התשובה מסתיימת ב-${ans % 10}.</li>
          <li>התשובה הנכונה: ${m(top + ' × ' + b + ' = ' + ans)} ← ${wrong ? 'מה שנכתב <b>לא נכון</b>' : 'מה שנכתב <b>נכון</b> ✔️'}</li></ol>`
      };
    }
  };
  const g2 = () => pick(['נועה', 'תמר', 'מאיה', 'יעל', 'שירה', 'ליה']);

  const lesson = [
    {
      title: 'למה כפל במאונך? 🧮',
      html: `<p>${m('7 × 6')} אנחנו יודעים מלוח הכפל. אבל ${m('47 × 6')}? 🤔</p>
        <p>בכפל במאונך מפרקים את התרגיל ל<b>תרגילים קטנים</b> מלוח הכפל – ספרה אחרי ספרה, <b>מימין לשמאל</b> (מהאחדות).</p>
        ${vertical(47, 6)}`
    },
    {
      title: 'צעד 1: האחדות',
      html: `${vertical(47, 6, { result: 2, carries: '4 ' })}
        <p>${m('7 × 6 = 42')}. ב"אחדות" יש מקום לספרה אחת בלבד:</p>
        <ul><li>כותבים <b>2</b> בשורת התשובה מתחת לאחדות.</li><li><b>זוכרים 4</b> – כותבים אותו קטן למעלה, מעל העשרות.</li></ul>`
    },
    {
      title: 'צעד 2: העשרות',
      html: `${vertical(47, 6, { result: 282, carries: '4 ' })}
        <p>${m('4 × 6 = 24')}, ועוד ה-4 שזכרנו: ${m('24 + 4 = 28')}</p>
        <p>כותבים <b>28</b>. התשובה: <b class="big">${m('47 × 6 = 282')}</b></p>
        <p>✅ בדיקה באומדן: ${m('50 × 6 = 300')} – קרוב ל-282 ✔️</p>`,
      quiz: { q: 'כמה זה 23 × 4?', options: ['92', '812', '82', '27'], answer: '92' }
    },
    {
      title: 'כופלים במספר דו-ספרתי 🔢🔢',
      html: `${vertical(34, 26, { rows: [204, 680], result: 884 })}
        <ol class="steps"><li>שורה 1: ${m('34 × 6 = 204')}</li>
        <li>שורה 2: עכשיו ה-2 הוא <b>20</b>! כותבים <b>0</b> מימין, ואז ${m('34 × 2 = 68')} ← <b>680</b></li>
        <li>מחברים את השורות: ${m('204 + 680 = 884')}</li></ol>`
    },
    {
      title: 'טיפ: כפל באפסים 0️⃣',
      html: `<p>${m('30 × 400')}? כופלים בלי אפסים ומוסיפים את כולם בסוף:</p>
        <p class="big">${m('3 × 4 = 12')} ← 3 אפסים ← ${m('12000')}</p>`,
      quiz: { q: '50 × 20 = ?', options: ['1000', '100', '10000', '70'], answer: '1000' }
    },
    {
      title: 'סיכום 🏁',
      html: `<ul class="summary"><li>➡️ מתחילים מימין – מהאחדות</li><li>✍️ כותבים ספרה אחת, <b>זוכרים</b> את השאר</li>
        <li>➕ מוסיפים את מה שזכרנו לכפל הבא</li><li>🔢 כופל דו-ספרתי: שתי שורות, בשנייה מתחילים ב-0, ומחברים</li><li>✅ בודקים באומדן</li></ul>`
    }
  ];

  const method = [
    {
      title: 'השיטה 👣',
      html: `<ol class="steps big-steps"><li>📐 <b>מסדרים</b> במאונך – אחדות מתחת לאחדות.</li>
        <li>➡️ <b>כופלים</b> מימין לשמאל, ספרה אחרי ספרה.</li><li>🧠 <b>זוכרים</b> ומוסיפים לצעד הבא.</li>
        <li>✅ <b>בודקים</b> באומדן (עיגול לעשרות).</li></ol>
        <p>📝 אפשר לפתוח את <b>דף העזר</b> ולפתור יחד איתי!</p>`
    },
    {
      title: 'דוגמה: 365 × 4',
      html: `${vertical(365, 4)}
        <ol class="steps reveal"><li>אחדות: ${m('5 × 4 = 20')} ← כותבים 0, זוכרים 2</li>
        <li>עשרות: ${m('6 × 4 = 24')}, ${m('24 + 2 = 26')} ← כותבים 6, זוכרים 2</li>
        <li>מאות: ${m('3 × 4 = 12')}, ${m('12 + 2 = 14')} ← כותבים 14</li>
        <li>✅ ${m('365 × 4 = 1460')}. אומדן: ${m('400 × 4 = 1600')} – קרוב ✔️ ${vertical(365, 4, { result: 1460, carries: '22 ' })}</li></ol>`
    },
    {
      title: 'דוגמה: 52 × 13',
      html: `${vertical(52, 13)}
        <ol class="steps reveal"><li>שורה 1: ${m('52 × 3 = 156')}</li><li>שורה 2: 0 מימין, ${m('52 × 1 = 52')} ← 520</li>
        <li>מחברים: ${m('156 + 520 = 676')}</li><li>✅ אומדן: ${m('50 × 13 = 650')} ✔️ ${vertical(52, 13, { rows: [156, 520], result: 676 })}</li></ol>`
    }
  ];

  const alternatives = [
    {
      title: 'מפרקים לחלקים 🧩', style: 'steps',
      slides: [{
        title: 'פירוק לעשרות ואחדות',
        html: `<p>${m('47 × 6')}: מפרקים את 47 ל-40 ו-7, כופלים כל אחד ומחברים:</p>
          <ul><li>${m('40 × 6 = 240')}</li><li>${m('7 × 6 = 42')}</li></ul>
          <p class="big">${m('240 + 42 = 282')}</p><p>זה בדיוק מה שהמאונך עושה – רק בקיצור! ה"זוכרים 4" הוא ה-40 מתוך 42.</p>`,
        quiz: { q: '23 × 3 = 20×3 + 3×3 = ?', options: ['69', '66', '29', '60'], answer: '69' }
      }]
    },
    {
      title: 'מודל המלבן 🟪', style: 'visual',
      slides: [{
        title: 'כפל כשטח',
        html: `<p>מציירים מלבן ${m('34 × 26')} ומחלקים לפי עשרות ואחדות:</p>
          <table class="area" dir="ltr"><tr><th>×</th><th>30</th><th>4</th></tr>
          <tr><th>20</th><td>600</td><td>80</td></tr><tr><th>6</th><td>180</td><td>24</td></tr></table>
          <p>מחברים את כל המשבצות: ${m('600 + 80 + 180 + 24 = 884')}</p>`
      }]
    },
    {
      title: 'שטרות ומטבעות 💵', style: 'story',
      slides: [{
        title: 'כסף בכיס',
        html: `<p>יש לי 47 ש"ח: 4 שטרות של 10 ו-7 מטבעות של 1. לחברה יש <b>פי 6</b>.</p>
          <ul><li>מטבעות: ${m('7 × 6 = 42')} מטבעות – מחליפים 40 מהם ב-4 שטרות! נשארים 2 מטבעות.</li>
          <li>שטרות: ${m('4 × 6 = 24')} שטרות, ועוד 4 שהחלפנו = 28 שטרות של 10.</li></ul>
          <p class="big">28 שטרות + 2 מטבעות = 282 ש"ח</p><p>ה"זוכרים" = המטבעות שהחלפנו לשטרות 😉</p>`
      }]
    },
    {
      title: 'קפיצות על הקו 📏', style: 'line',
      slides: [{
        title: 'קפיצות גדולות וקטנות',
        html: `<p>${m('47 × 6')} = 6 קפיצות של 47. קופצים קודם 6 קפיצות של 40, ואז 6 קפיצות של 7:</p>
          <div class="numline" dir="ltr"><span>0</span><span class="jump">➜ 6×40</span><span>240</span><span class="jump">➜ 6×7</span><span class="land">282 🐸</span></div>`
      }]
    }
  ];

  MG.registerTopic({
    id: 'vertical', title: 'כפל במאונך', subtitle: 'כופלים ספרה אחרי ספרה', icon: '🧮', grade: 'ה',
    skills: {
      two_by_one: { name: 'דו-ספרתי × חד-ספרתי', icon: '2️⃣', alt: 0, parentTip: 'שבו עם דף משבצות: אחדות מתחת לאחדות. ודאו שכותבים את ה"זוכרים" קטן למעלה.' },
      three_by_one: { name: 'תלת-ספרתי × חד-ספרתי', icon: '3️⃣', alt: 2, parentTip: 'שימו לב לאפס באמצע (405 × 7): 0 × 7 = 0, ועוד מה שזכרנו.' },
      by_tens: { name: 'כפל בעשרות ומאות', icon: '0️⃣', alt: 0, parentTip: 'כופלים בלי האפסים ומוסיפים את כולם בסוף: 30 × 40 → 3 × 4 = 12 → 1200.' },
      two_by_two: { name: 'כפל בדו-ספרתי', icon: '🔢', alt: 1, parentTip: 'ציירו מודל מלבן (30+4)×(20+6). הזכירו את ה-0 בשורה השנייה.' },
      estimate: { name: 'אומדן ובדיקה', icon: '✅', alt: 0, parentTip: 'שאלו "בערך כמה?" לפני הפתרון: 48 × 6 ≈ 50 × 6 = 300.' }
    },
    generate(skill, level) { const q = generators[skill](level); q.skill = skill; q.level = level; return q; },
    lesson, method, alternatives,
    testPlan: [['by_tens', 1], ['two_by_one', 1], ['two_by_one', 2], ['estimate', 1], ['three_by_one', 1], ['by_tens', 2],
      ['three_by_one', 2], ['two_by_one', 3], ['estimate', 2], ['two_by_two', 1], ['two_by_two', 2], ['three_by_one', 3]]
  });
})();
