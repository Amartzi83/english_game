// =====================================================
// נושא: מבנה עשרוני
// =====================================================
(function () {
  const { rand, pick, m, frac, dec, cleanDistractors } = MG.util;
  const PLACES = ['עשרות', 'אחדות', 'עשיריות', 'מאיות', 'אלפיות'];
  const VAL = { 'עשרות': 10, 'אחדות': 1, 'עשיריות': 0.1, 'מאיות': 0.01, 'אלפיות': 0.001 };
  // מסיחים עשרוניים (מחרוזות)
  function dd(ans, list) {
    const out = [];
    for (const x of list) {
      const s = dec(x);
      if (parseFloat(s) > 0 && Math.abs(parseFloat(s) - parseFloat(ans)) > 1e-9 && !out.includes(s)) out.push(s);
    }
    let k = 1;
    while (out.length < 3) { const s = dec(parseFloat(ans) + k * 0.1); if (!out.includes(s)) out.push(s); k++; }
    return out.slice(0, 3);
  }
  // טבלת מקומות
  function placeTable(num) {
    const [i, f = ''] = String(num).split('.');
    const ip = i.padStart(2, ' ').slice(-2), fp = f.padEnd(3, ' ');
    const cell = c => `<td>${c.trim()}</td>`;
    return `<table class="ptab" dir="ltr"><tr><th>עשרות</th><th>אחדות</th><th class="dot"></th><th>עשיריות</th><th>מאיות</th><th>אלפיות</th></tr>
      <tr>${cell(ip[0])}${cell(ip[1])}<td class="dot">.</td>${cell(fp[0])}${cell(fp[1])}${cell(fp[2])}</tr></table>`;
  }

  const generators = {
    // ערך המקום של ספרה
    place_value(level) {
      let num, digits, pos;
      do {
        const tens = level === 3 ? rand(1, 9) : 0;
        const ones = rand(0, 9), d1 = rand(0, 9), d2 = rand(0, 9), d3 = level >= 2 ? rand(1, 9) : null;
        digits = [tens || null, ones, d1, d2, d3];
        num = (tens ? String(tens) : '') + ones + '.' + d1 + d2 + (d3 !== null ? d3 : '');
        const cand = [];
        digits.forEach((d, k) => { if (d && digits.filter(x => x === d).length === 1) cand.push(k); });
        pos = cand.length ? pick(cand.filter(k => k >= 1)) : undefined;
      } while (pos === undefined);
      const digit = digits[pos], place = PLACES[pos];
      const opts = level === 3 ? PLACES : PLACES.slice(1, level === 1 ? 4 : 5);
      if (level >= 2 && Math.random() < 0.5) {
        const v = dec(digit * VAL[place]);
        return {
          type: 'decimal', text: `כמה שווה הספרה <b>${digit}</b> במספר <b dir="ltr">${num}</b>?`, answer: v,
          distractors: dd(v, [digit, digit * 10, digit * 0.1 * (VAL[place] === 0.1 ? 0.1 : 10), digit * 0.001]),
          hint: 'מצאו באיזה מקום הספרה נמצאת – אחדות? עשיריות? מאיות?',
          explain: `<ol class="steps"><li>הספרה ${digit} נמצאת במקום ה<b>${place}</b>.</li><li>לכן היא שווה ${digit} ${place} = <b dir="ltr">${v}</b></li></ol>${placeTable(num)}`
        };
      }
      return {
        type: 'choice', text: `במספר <b dir="ltr">${num}</b>, באיזה מקום נמצאת הספרה <b>${digit}</b>?`,
        answer: place, choices: MG.util.shuffle(opts.includes(place) ? opts : opts.concat(place)),
        hint: 'הספרה הראשונה אחרי הנקודה – עשיריות, השנייה – מאיות, השלישית – אלפיות.',
        explain: `<ol class="steps"><li>אחרי הנקודה העשרונית: עשיריות ← מאיות ← אלפיות.</li><li>הספרה ${digit} נמצאת במקום ה<b>${place}</b>.</li></ol>${placeTable(num)}`
      };
    },

    // שבר עשרוני ← מספר עשרוני
    frac_to_dec(level) {
      let n, d, w = 0;
      if (level === 1) { d = 10; n = rand(1, 9); if (Math.random() < 0.5) w = rand(1, 9); }
      else if (level === 2) { d = 100; n = rand(1, 99); if (n % 10 === 0) n += 3; if (Math.random() < 0.3) n = rand(1, 9); }
      else { d = pick([100, 1000]); n = d === 100 ? rand(1, 99) : rand(1, 999); if (n % 10 === 0) n++; w = rand(0, 12); }
      const v = dec(w + n / d);
      return {
        type: 'decimal', text: `כתבו כמספר עשרוני: ${m(frac(n, d, w))}`, answer: v,
        distractors: dd(v, [w + n / 10, w + n / 1000, n + w / 10, w + n / (d * 10)]),
        hint: `המכנה ${d} ← ${d === 10 ? 'ספרה אחת' : d === 100 ? 'שתי ספרות' : 'שלוש ספרות'} אחרי הנקודה.`,
        explain: `<ol class="steps"><li>מכנה ${d} = ${d === 10 ? 'עשיריות' : d === 100 ? 'מאיות' : 'אלפיות'} ← ${String(d).length - 1} ספרות אחרי הנקודה.</li>
          <li>${n < d / 10 ? `שימו ❤️: ${n} ${d === 100 ? 'מאיות' : 'אלפיות'} – צריך להוסיף 0 אחרי הנקודה!` : `כותבים את ${n} אחרי הנקודה.`}</li>
          <li>${m(frac(n, d, w) + ' = ' + v)}</li></ol>${placeTable(v)}`
      };
    },

    // מספר עשרוני ← שבר
    dec_to_frac(level) {
      const d = level === 1 ? 10 : level === 2 ? 100 : pick([100, 1000]);
      let n = d === 10 ? rand(1, 9) : d === 100 ? rand(1, 99) : rand(1, 999);
      if (n % 10 === 0) n++;
      const w = level === 3 ? rand(1, 9) : 0;
      const v = dec(w + n / d);
      const top = w * d + n;
      return {
        type: 'number', text: `השלימו: ${m(v + ' = ' + frac('?', d))}`, answer: top,
        distractors: cleanDistractors(top, [n, top * 10, Math.round(top / 10) || top + 2, w + n], 3),
        hint: `${v} – כמה ${d === 10 ? 'עשיריות' : d === 100 ? 'מאיות' : 'אלפיות'} יש בו?`,
        explain: `<ol class="steps"><li>מורידים את הנקודה וסופרים ${d === 10 ? 'עשיריות' : d === 100 ? 'מאיות' : 'אלפיות'}: ב-${v} יש <b>${top}</b>.</li>
          ${w ? `<li>(כל שלם = ${d} ${d === 100 ? 'מאיות' : 'אלפיות'}, אז ${w} שלמים = ${w * d}, ועוד ${n})</li>` : ''}
          <li>${m(v + ' = ' + frac(top, d))}</li></ol>`
      };
    },

    // השוואה וסידור
    compare(level) {
      if (level < 3) {
        let a, b;
        do {
          const x = rand(1, 9);
          a = dec(x / 10);
          b = dec((x - (level === 1 ? 1 : rand(0, 1))) / 10 + rand(1, 9) / 100 + (level === 2 ? rand(0, 9) / 1000 : 0));
        } while (a === b);
        const big = parseFloat(a) > parseFloat(b) ? a : b;
        const pair = MG.util.shuffle([a, b]);
        return {
          type: 'choice', text: `איזה מספר גדול יותר?`, answer: big, choices: pair.concat(['הם שווים']),
          hint: 'משווים ספרה-ספרה משמאל: קודם אחדות, אחר כך עשיריות… אפשר להוסיף אפסים בסוף כדי שיהיה אותו אורך.',
          explain: `<ol class="steps"><li>משלימים אפסים: ${pair.map(x => `<b dir="ltr">${x.padEnd(5, '0')}</b>`).join(' , ')}</li>
            <li>משווים לפי הסדר: עשיריות, ואז מאיות…</li><li>הגדול: <b dir="ltr">${big}</b></li>
            <li>⚠️ "יותר ספרות" לא אומר "יותר גדול"!</li></ol>`
        };
      }
      const nums = [];
      while (nums.length < 4) {
        const w = rand(0, 2);
        const s = dec(pick([w + rand(1, 9) / 10, w + rand(1, 99) / 100, w + rand(1, 999) / 1000]));
        if (!nums.includes(s)) nums.push(s);
      }
      const big = nums.reduce((a, b) => (parseFloat(a) > parseFloat(b) ? a : b));
      return {
        type: 'choice', text: `מי <b>הגדול ביותר</b>?`, answer: big, choices: MG.util.shuffle(nums),
        hint: 'קודם משווים את השלמים. אם שווים – עשיריות, ואז מאיות.',
        explain: `<ol class="steps"><li>מסדרים מהקטן לגדול: ${nums.slice().sort((a, b) => a - b).map(x => `<b dir="ltr">${x}</b>`).join(' < ')}</li></ol>`
      };
    },

    // הרכבה ופירוק
    compose(level) {
      const w = rand(level === 3 ? 10 : 1, level === 3 ? 60 : 9), a = rand(1, 9), b = rand(0, 9), c = level >= 2 ? rand(1, 9) : 0;
      const zeroTrap = level >= 2 && Math.random() < 0.5;
      const t = zeroTrap ? 0 : a;
      const v = dec(w + t / 10 + b / 100 + c / 1000);
      const parts = [`${w} אחדות`];
      if (t) parts.push(`${t} עשיריות`);
      if (b) parts.push(`${b} מאיות`);
      if (c) parts.push(`${c} אלפיות`);
      const text = Math.random() < 0.5
        ? `כתבו כמספר: ${parts.join(', ')}`
        : `חשבו: ${m([w, t / 10, b / 100, c / 1000].filter(x => x).map(dec).join(' + '))}`;
      return {
        type: 'decimal', text, answer: v,
        distractors: dd(v, [w + b / 10 + c / 100, w + t / 10 + b / 10 + c / 100, w + (t + b + c) / 10, w + t / 10 + c / 100]),
        hint: 'שימו כל ספרה בבית שלה בטבלה. מקום ריק ← 0!',
        explain: `<ol class="steps"><li>מכניסים לטבלת המקומות:</li></ol>${placeTable(v)}<p>התשובה: <b dir="ltr">${v}</b>${zeroTrap ? ' – אין עשיריות, לכן כותבים 0 במקומן!' : ''}</p>`
      };
    },

    // כפל וחילוק ב-10, 100, 1000
    times10(level) {
      const k = level === 1 ? 10 : level === 2 ? pick([10, 100]) : pick([100, 1000]);
      const mul = level === 1 ? Math.random() < 0.7 : Math.random() < 0.5;
      const x = dec(rand(1, 999) / pick([10, 100]));
      const v = mul ? dec(parseFloat(x) * k) : dec(parseFloat(x) / k);
      const z = String(k).length - 1;
      return {
        type: 'decimal', text: `חשבו: ${m(x + (mul ? ' × ' : ' : ') + k)}`, answer: v,
        distractors: dd(v, mul ? [parseFloat(x) / k, parseFloat(x) * k * 10, parseFloat(x) * k / 100 || 1] : [parseFloat(x) * k, parseFloat(x) / k / 10, parseFloat(x) / k * 100]),
        hint: `${mul ? 'כפל' : 'חילוק'} ב-${k} ← הנקודה זזה ${z} ${z === 1 ? 'מקום' : 'מקומות'} ${mul ? 'ימינה (המספר גדל)' : 'שמאלה (המספר קטן)'}.`,
        explain: `<ol class="steps"><li>ב-${k} יש ${z} אפסים ← הנקודה זזה ${z} ${z === 1 ? 'מקום' : 'מקומות'}.</li>
          <li>${mul ? 'כפל ← המספר גדל ← הנקודה זזה ימינה ➡️' : 'חילוק ← המספר קטן ← הנקודה זזה שמאלה ⬅️'}</li>
          <li>${m(x + (mul ? ' × ' : ' : ') + k + ' = ' + v)}</li></ol>`
      };
    }
  };

  const lesson = [
    {
      title: 'הבית של הספרות 🏠',
      html: `<p>לכל ספרה יש "מקום" – והמקום קובע כמה היא שווה. <b>הנקודה העשרונית</b> מפרידה בין השלמים לחלקים:</p>
        ${placeTable('23.456')}
        <ul><li>מימין לנקודה (בכיוון הכתיבה של המספר: אחריה) – <b>עשיריות, מאיות, אלפיות</b>.</li>
        <li>כל מקום שמאלה גדול פי 10 מהמקום שאחריו.</li></ul>`
    },
    {
      title: 'עשיריות, מאיות, אלפיות 🔟',
      html: `<ul><li>${m('0.1 = ' + frac(1, 10))} – עשירית (שלם חתוך ל-10)</li>
          <li>${m('0.01 = ' + frac(1, 100))} – מאית (שלם חתוך ל-100)</li>
          <li>${m('0.001 = ' + frac(1, 1000))} – אלפית</li></ul>
        <div class="example">💰 כמו בכסף: שקל = 100 אגורות.<br>${m('3.25')} ש"ח = 3 שקלים, 2 מטבעות של 10 אגורות, ו-5 אגורות.</div>`,
      quiz: { q: 'כמה זה 7/100 כמספר עשרוני?', options: ['0.07', '0.7', '7.0', '0.007'], answer: '0.07' }
    },
    {
      title: 'משבר עשרוני למספר עשרוני ✍️',
      html: `<p>מספר האפסים במכנה = מספר הספרות אחרי הנקודה.</p>
        <ul><li>${m(frac(3, 10) + ' = 0.3')}</li><li>${m(frac(45, 100) + ' = 0.45')}</li><li>${m(frac(5, 100) + ' = 0.05')} ⚠️ צריך 0 במקום העשיריות!</li><li>${m(frac(7, 1000, 2) + ' = 2.007')}</li></ul>`,
      quiz: { q: 'כמה זה 2 ו-3/10?', options: ['2.3', '2.03', '23', '0.23'], answer: '2.3' }
    },
    {
      title: 'מי גדול יותר? ⚖️',
      html: `<p>⚠️ מלכודת: <b>0.5</b> או <b>0.45</b>? רבים חושבים ש-0.45 גדול כי "45 גדול מ-5". לא נכון!</p>
        <p>מוסיפים 0 בסוף (זה לא משנה את המספר): ${m('0.5 = 0.50')}</p>
        <p class="big">${m('0.50 > 0.45')}</p>
        <p>משווים לפי הסדר: שלמים ← עשיריות ← מאיות ← אלפיות.</p>`,
      quiz: { q: 'מי גדול יותר?', options: ['0.8', '0.75', 'הם שווים'], answer: '0.8' }
    },
    {
      title: 'כפל וחילוק ב-10, 100, 1000 🚀',
      html: `<p>כופלים ב-10? כל ספרה עוברת למקום גדול פי 10 – <b>הנקודה זזה מקום אחד ימינה</b>.</p>
        <ul><li>${m('3.45 × 10 = 34.5')}</li><li>${m('3.45 × 100 = 345')}</li><li>${m('3.45 : 10 = 0.345')} (חילוק – הנקודה זזה שמאלה)</li></ul>
        <p>💡 כמה אפסים יש ב-10/100/1000 – כך זזה הנקודה.</p>`,
      quiz: { q: '0.6 × 100 = ?', options: ['60', '6', '0.006', '600'], answer: '60' }
    },
    {
      title: 'סיכום 🏁',
      html: `<ul class="summary"><li>🏠 אחרי הנקודה: עשיריות, מאיות, אלפיות</li>
        <li>✍️ אפסים במכנה = ספרות אחרי הנקודה</li><li>⚖️ משווים מקום אחרי מקום – אפשר להוסיף אפסים בסוף</li>
        <li>🚀 ×10 ← הנקודה ימינה, :10 ← שמאלה</li></ul>`
    }
  ];

  const method = [
    {
      title: 'השיטה: טבלת המקומות 👣',
      html: `<ol class="steps big-steps"><li>🔎 <b>מזהים</b> מה יש: כמה שלמים, עשיריות, מאיות, אלפיות.</li>
        <li>🏠 <b>מכניסים לטבלה</b> – כל ספרה בבית שלה. בית ריק ← 0.</li>
        <li>✍️ <b>קוראים/כותבים</b> מהטבלה.</li><li>✅ <b>בודקים</b>: האם המספר הגיוני? (למשל 0.5 = חצי)</li></ol>`
    },
    {
      title: 'דוגמה: 4 אחדות ו-6 אלפיות',
      html: `<ol class="steps reveal"><li>🔎 יש 4 אחדות, 0 עשיריות, 0 מאיות, 6 אלפיות.</li>
        <li>🏠 ${placeTable('4.006')}</li><li>✍️ <b dir="ltr">4.006</b></li><li>✅ לא 4.6! הספרה 6 צריכה להיות במקום השלישי אחרי הנקודה.</li></ol>`
    },
    {
      title: 'דוגמה: השוואה',
      html: `<div class="example">מי גדול יותר: 1.3 או 1.29?</div>
        <ol class="steps reveal"><li>🔎 אותו מספר שלמים (1).</li><li>🏠 משלימים: 1.30 ו-1.29</li>
        <li>✍️ עשיריות: 3 מול 2 ← <b>1.3 גדול יותר</b></li><li>✅ 1.3 ש"ח = 130 אגורות, 1.29 ש"ח = 129 אגורות ✔️</li></ol>`
    }
  ];

  const alternatives = [
    {
      title: 'שקלים ואגורות 💰', style: 'story',
      slides: [{
        title: 'כסף עשרוני',
        html: `<p>שקל = 100 אגורות. לכן:</p><ul><li>0.1 ש"ח = 10 אגורות (מטבע של עשר אגורות)</li><li>0.01 ש"ח = אגורה אחת</li></ul>
          <p>${m('2.35')} ש"ח = 🪙🪙 + 3 מטבעות של 10 אג' + 5 אגורות</p>
          <p>מה יותר: 0.5 ש"ח (50 אגורות) או 0.45 ש"ח (45 אגורות)? כמובן 0.5! 😉</p>`,
        quiz: { q: 'כמה אגורות הן 0.07 ש"ח?', options: ['7', '70', '0.7', '700'], answer: '7' }
      }]
    },
    {
      title: 'ריבוע המאה 🟩', style: 'visual',
      slides: [{
        title: 'צובעים מאיות',
        html: `<p>ריבוע גדול = שלם, מחולק ל-100 משבצות. כל עמודה = עשירית, כל משבצת = מאית.</p>
          <div class="grid100">${Array.from({ length: 100 }, (_, k) => `<i class="${k % 10 < 3 ? 'c1' : (k % 10 === 3 && Math.floor(k / 10) < 5 ? 'c2' : '')}"></i>`).join('')}</div>
          <p>3 עמודות + 5 משבצות = <b dir="ltr">0.35</b> = ${m(frac(35, 100))}</p>`
      }]
    },
    {
      title: 'סרגל ומטר 📏', style: 'line',
      slides: [{
        title: 'מטר, ס"מ, מ"מ',
        html: `<p>מטר = 100 ס"מ = 1000 מ"מ.</p><ul><li>0.1 מטר = 10 ס"מ</li><li>0.01 מטר = 1 ס"מ</li><li>0.001 מטר = 1 מ"מ</li></ul>
          <p>גובה של ילדה: <b dir="ltr">1.42</b> מטר = מטר אחד ו-42 ס"מ.</p>
          <p>על קו המספרים בין 0 ל-1 יש 10 קפיצות של 0.1 – ובין כל שתיים עוד 10 קפיצות קטנות של 0.01.</p>`,
        quiz: { q: '1.05 מטר = ?', options: ['מטר ו-5 ס"מ', 'מטר ו-50 ס"מ', '105 מטר', 'מטר ו-0.5 ס"מ'], answer: 'מטר ו-5 ס"מ' }
      }]
    },
    {
      title: 'טבלה וכללים 🧩', style: 'steps',
      slides: [{
        title: 'שלושה כללי זהב',
        html: `<ol class="steps big-steps"><li>תמיד מתחילים <b>מהנקודה</b>: הספרה הראשונה אחריה – עשיריות.</li>
          <li><b>בית ריק = 0</b>. אסור לדלג.</li><li>אפסים <b>בסוף</b> (אחרי הנקודה) לא משנים כלום: 0.5 = 0.50 = 0.500</li></ol>
          ${placeTable('0.507')}`
      }]
    }
  ];

  MG.registerTopic({
    id: 'decimals', title: 'מבנה עשרוני', subtitle: 'עשיריות, מאיות ואלפיות', icon: '🔢', grade: 'ה',
    skills: {
      place_value: { name: 'ערך המקום', icon: '🏠', alt: 3, parentTip: 'ציירו טבלת מקומות (אחדות | עשיריות | מאיות) והכניסו ספרה-ספרה.' },
      frac_to_dec: { name: 'משבר לעשרוני', icon: '✍️', alt: 0, parentTip: 'השתמשו בכסף: 7/100 של שקל = 7 אגורות = 0.07.' },
      dec_to_frac: { name: 'מעשרוני לשבר', icon: '🔁', alt: 1, parentTip: 'כמה מאיות יש ב-0.35? צבעו 35 משבצות בריבוע של 10×10.' },
      compare: { name: 'השוואה וסידור', icon: '⚖️', alt: 0, parentTip: 'המירו לאגורות: 0.5 ש"ח = 50 אג׳ לעומת 0.45 ש"ח = 45 אג׳.' },
      compose: { name: 'הרכבה ופירוק', icon: '🧱', alt: 3, parentTip: 'הזכירו: מקום ריק בטבלה מקבל 0 (4 אחדות ו-6 אלפיות = 4.006).' },
      times10: { name: 'כפל וחילוק ב-10/100/1000', icon: '🚀', alt: 2, parentTip: 'מטרים לס"מ: 1.5 מ׳ × 100 = 150 ס"מ. הנקודה "קופצת" לפי מספר האפסים.' }
    },
    generate(skill, level) { const q = generators[skill](level); q.skill = skill; q.level = level; return q; },
    lesson, method, alternatives,
    testPlan: [['place_value', 1], ['frac_to_dec', 1], ['compare', 1], ['times10', 1], ['dec_to_frac', 1], ['compose', 1],
      ['frac_to_dec', 2], ['compare', 2], ['place_value', 2], ['compose', 2], ['times10', 2], ['compare', 3]]
  });
})();
