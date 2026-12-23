// =====================================================
// דף עזר – דף משבצות לחישובים (אצבע / עכבר / עט)
// =====================================================
(function () {
  let panel = null, layer = null, canvas, ctx, strokes = [], cur = null, color = '#2d3436', erasing = false, qHtml = '';
  const CELL = 26;

  function build() {
    panel = document.createElement('div');
    panel.className = 'scratch hidden';
    panel.innerHTML = `
      <div class="sc-head">
        <b>📝 דף עזר</b>
        <div class="sc-tools">
          <button class="sc-color on" data-c="#2d3436" style="--c:#2d3436" title="שחור"></button>
          <button class="sc-color" data-c="#1e6fd9" style="--c:#1e6fd9" title="כחול"></button>
          <button class="sc-color" data-c="#e84393" style="--c:#e84393" title="ורוד"></button>
          <button class="sc-btn" data-t="eraser" title="מחק">🧽</button>
          <button class="sc-btn" data-t="undo" title="ביטול">↩️</button>
          <button class="sc-btn" data-t="clear" title="דף חדש">🗑️</button>
          <button class="sc-btn close" data-t="close" title="סגירה">✖</button>
        </div>
      </div>
      <div class="sc-q"></div>
      <div class="sc-wrap"><canvas></canvas></div>`;
    document.body.appendChild(panel);
    canvas = panel.querySelector('canvas');
    ctx = canvas.getContext('2d');
    panel.querySelectorAll('.sc-color').forEach(b => b.addEventListener('click', () => {
      color = b.dataset.c; erasing = false;
      panel.querySelectorAll('.sc-color, .sc-btn').forEach(x => x.classList.toggle('on', x === b));
    }));
    panel.querySelectorAll('.sc-btn').forEach(b => b.addEventListener('click', () => {
      const t = b.dataset.t;
      if (t === 'eraser') { erasing = !erasing; b.classList.toggle('on', erasing); }
      if (t === 'undo') { strokes.pop(); redraw(); }
      if (t === 'clear') { strokes = []; redraw(); }
      if (t === 'close') api.close();
    }));
    const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId);
      cur = { color: erasing ? 'erase' : color, w: erasing ? 22 : 3, pts: [pos(e)] };
      strokes.push(cur); redraw();
    });
    canvas.addEventListener('pointermove', e => { if (cur) { cur.pts.push(pos(e)); redraw(); } });
    const end = () => { cur = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    window.addEventListener('resize', () => { if (!panel.classList.contains('hidden')) resize(); });
  }
  function resize() {
    const wrap = panel.querySelector('.sc-wrap');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = wrap.clientWidth * dpr; canvas.height = wrap.clientHeight * dpr;
    canvas.style.width = wrap.clientWidth + 'px'; canvas.style.height = wrap.clientHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }
  function redraw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    // משבצות כמו במחברת חשבון
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cfe3f7'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0.5; x < w; x += CELL) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = 0.5; y < h; y += CELL) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
    // השכבה של הציור נפרדת – כך המחק לא מוחק את המשבצות
    const dpr = window.devicePixelRatio || 1;
    if (!layer) layer = document.createElement('canvas');
    layer.width = canvas.width; layer.height = canvas.height;
    const l = layer.getContext('2d');
    l.setTransform(dpr, 0, 0, dpr, 0, 0);
    l.lineCap = 'round'; l.lineJoin = 'round';
    strokes.forEach(st => {
      l.globalCompositeOperation = st.color === 'erase' ? 'destination-out' : 'source-over';
      l.strokeStyle = st.color === 'erase' ? '#000' : st.color;
      l.lineWidth = st.w;
      l.beginPath();
      st.pts.forEach(([x, y], i) => (i ? l.lineTo(x, y) : l.moveTo(x, y)));
      if (st.pts.length === 1) l.lineTo(st.pts[0][0] + 0.1, st.pts[0][1]);
      l.stroke();
    });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0); ctx.restore();
  }

  const api = {
    open(html) {
      if (!panel) build();
      if (html !== undefined) qHtml = html;
      panel.querySelector('.sc-q').innerHTML = qHtml || '<span class="muted">כאן אפשר לחשב, לצייר ולנסות 🙂</span>';
      panel.classList.remove('hidden');
      document.body.classList.add('scratch-open');
      resize();
    },
    close() {
      if (!panel) return;
      panel.classList.add('hidden');
      document.body.classList.remove('scratch-open');
    },
    toggle() { if (panel && !panel.classList.contains('hidden')) api.close(); else api.open(); },
    // שאלה חדשה ← דף חדש
    newQuestion(html) {
      qHtml = html; strokes = [];
      if (panel && !panel.classList.contains('hidden')) { panel.querySelector('.sc-q').innerHTML = qHtml; redraw(); }
    }
  };
  MG.scratch = api;
})();
