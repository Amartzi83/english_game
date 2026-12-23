// =====================================================
// מחשבון נפתח – ליד דף העזר. אפשר לגרור אותו מהכותרת.
// במבחנים הוא נעול (שם מחשבים לבד).
// =====================================================
(function () {
  let panel = null, expr = '', shown = '0', locked = false, usedNow = false, justDone = false;
  const OPS = { '+': '+', '-': '−', '*': '×', '/': '÷' };

  // חישוב בטוח: מספרים ו-+ − × ÷ עם סדר פעולות (קודם כפל וחילוק)
  function evaluate(s) {
    const toks = s.match(/\d+\.?\d*|\.\d+|[-+*/]/g);
    if (!toks) return null;
    const nums = [], ops = [];
    let expectNum = true, neg = false;
    for (const t of toks) {
      if (expectNum) {
        if (t === '-') { neg = !neg; continue; }
        if (OPS[t]) return null;
        nums.push(neg ? -parseFloat(t) : parseFloat(t)); neg = false; expectNum = false;
      } else { ops.push(t); expectNum = true; }
    }
    if (expectNum) ops.pop(); // סימן בסוף – מתעלמים
    // שלב 1: כפל וחילוק
    const n2 = [nums[0]], o2 = [];
    for (let i = 0; i < ops.length; i++) {
      const b = nums[i + 1];
      if (ops[i] === '*') n2[n2.length - 1] *= b;
      else if (ops[i] === '/') { if (b === 0) return 'div0'; n2[n2.length - 1] /= b; }
      else { o2.push(ops[i]); n2.push(b); }
    }
    let r = n2[0];
    o2.forEach((o, i) => { r = o === '+' ? r + n2[i + 1] : r - n2[i + 1]; });
    return Math.round(r * 1e9) / 1e9; // בלי 0.30000000000000004
  }
  const pretty = s => s.replace(/[-+*/]/g, c => ` ${OPS[c]} `);

  function build() {
    panel = document.createElement('div');
    panel.className = 'calc hidden';
    panel.setAttribute('dir', 'ltr');
    const keys = [['C', 'c'], ['⌫', 'del'], ['÷', '/'], ['×', '*'],
      ['7'], ['8'], ['9'], ['−', '-'],
      ['4'], ['5'], ['6'], ['+', '+'],
      ['1'], ['2'], ['3'], ['=', '='],
      ['0'], ['.']];
    panel.innerHTML = `
      <div class="calc-head" dir="rtl"><b>🧮 מחשבון</b><span class="muted small">אפשר לגרור ✥</span><button class="calc-x" title="סגירה">✖</button></div>
      <div class="calc-screen"><div class="calc-expr"></div><div class="calc-val">0</div></div>
      <div class="calc-keys">${keys.map(([l, k]) => `<button class="ck ${/[-+*/=]/.test(k || '') ? 'op' : ''} ${k === '=' ? 'eq' : ''} ${l === '0' ? 'zero' : ''} ${k === 'c' ? 'clr' : ''}" data-k="${k || l}">${l}</button>`).join('')}</div>`;
    document.body.appendChild(panel);
    panel.querySelectorAll('.ck').forEach(b => b.addEventListener('click', () => press(b.dataset.k)));
    panel.querySelector('.calc-x').addEventListener('click', () => api.close());
    // גרירה מהכותרת
    const head = panel.querySelector('.calc-head');
    let drag = null;
    head.addEventListener('pointerdown', e => {
      if (e.target.closest('.calc-x')) return;
      const r = panel.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      head.setPointerCapture(e.pointerId);
    });
    head.addEventListener('pointermove', e => {
      if (!drag) return;
      const x = Math.min(Math.max(0, e.clientX - drag.dx), innerWidth - panel.offsetWidth);
      const y = Math.min(Math.max(0, e.clientY - drag.dy), innerHeight - 60);
      Object.assign(panel.style, { left: x + 'px', top: y + 'px', bottom: 'auto', right: 'auto' });
    });
    const end = () => { drag = null; };
    head.addEventListener('pointerup', end); head.addEventListener('pointercancel', end);
    document.addEventListener('keydown', e => {
      if (!panel || panel.classList.contains('hidden')) return;
      const k = e.key === 'Enter' ? '=' : e.key === 'Backspace' ? 'del' : e.key === 'Escape' ? 'c' : e.key === 'x' ? '*' : e.key;
      if (/^[0-9.+\-*/=]$/.test(k) || k === 'del' || k === 'c') {
        // המקלדת שייכת למחשבון רק כשהמשתמש לוחץ בתוכו; אחרת היא של התשובה
        if (!panel.contains(document.activeElement)) return;
        e.preventDefault(); e.stopPropagation(); press(k);
      }
    }, true);
  }
  function render() {
    panel.querySelector('.calc-expr').textContent = expr ? pretty(expr) : '';
    panel.querySelector('.calc-val').textContent = shown;
  }
  function press(k) {
    if (k === 'c') { expr = ''; shown = '0'; justDone = false; }
    else if (k === 'del') { if (justDone) { expr = ''; shown = '0'; justDone = false; } else { expr = expr.slice(0, -1); shown = expr ? pretty(expr) : '0'; } }
    else if (k === '=') {
      if (!expr) return render();
      const r = evaluate(expr);
      usedNow = true;
      if (r === 'div0') { shown = 'אי אפשר לחלק ב-0'; expr = ''; }
      else if (r === null || !isFinite(r)) { shown = 'שגיאה'; expr = ''; }
      else { const was = pretty(expr) + ' ='; shown = String(r); expr = String(r); justDone = true; render(); panel.querySelector('.calc-expr').textContent = was; return; }
    } else {
      const isOp = /[-+*/]/.test(k);
      if (justDone && !isOp) expr = ''; // מספר חדש אחרי "=" מתחיל חישוב חדש
      justDone = false;
      if (isOp && /[+*/]$/.test(expr) && k !== '-') expr = expr.slice(0, -1); // החלפת סימן
      if (k === '.') { const last = expr.split(/[-+*/]/).pop(); if (last.includes('.')) return; if (!last) expr += '0'; }
      if (expr.length < 24) expr += k;
      shown = pretty(expr);
    }
    render();
  }

  const api = {
    open() {
      if (locked) { alert('במבחן מחשבים לבד 💪 אפשר להיעזר בדף העזר 📝'); return; }
      if (!panel) build();
      panel.classList.remove('hidden');
      render();
    },
    close() { if (panel) panel.classList.add('hidden'); },
    toggle() { if (panel && !panel.classList.contains('hidden')) api.close(); else api.open(); },
    lock(v) { locked = !!v; if (locked) api.close(); document.body.classList.toggle('calc-locked', locked); },
    // האם השתמשו במחשבון מאז השאלה הקודמת
    takeUsed() { const u = usedNow; usedNow = false; return u; },
    newQuestion() { usedNow = false; },
    _eval: evaluate
  };
  MG.calc = api;
})();
