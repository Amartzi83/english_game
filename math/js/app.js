// =====================================================
// מנוע המשחק – פרופילים, דמות מלווה, שיעורים, תרגול, מבחן
// =====================================================
(function () {
  const U = MG.util;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const AVATARS = [
    { id: 'fox', e: '🦊', name: 'פוקסי' }, { id: 'unicorn', e: '🦄', name: 'קשתית' },
    { id: 'panda', e: '🐼', name: 'פנדי' }, { id: 'cat', e: '🐱', name: 'מיצי' },
    { id: 'dragon', e: '🐲', name: 'דרקוני' }, { id: 'robot', e: '🤖', name: 'רובי' },
    { id: 'owl', e: '🦉', name: 'ינשופי' }, { id: 'dolphin', e: '🐬', name: 'דולפי' },
    { id: 'bunny', e: '🐰', name: 'ארנבי' }, { id: 'penguin', e: '🐧', name: 'פינגי' }
  ];
  const SHOP = [
    { id: 'bow', e: '🎀', slot: 'head', price: 8, name: 'סרט' },
    { id: 'cap', e: '🧢', slot: 'head', price: 12, name: 'כובע מצחייה' },
    { id: 'hat', e: '🎩', slot: 'head', price: 15, name: 'כובע קוסם' },
    { id: 'party', e: '🥳', slot: 'head', price: 20, name: 'כובע מסיבה' },
    { id: 'crown', e: '👑', slot: 'head', price: 40, name: 'כתר' },
    { id: 'nerd', e: '👓', slot: 'face', price: 10, name: 'משקפיים' },
    { id: 'shades', e: '🕶️', slot: 'face', price: 18, name: 'משקפי שמש' },
    { id: 'heart', e: '💖', slot: 'side', price: 12, name: 'לב' },
    { id: 'star', e: '🌟', slot: 'side', price: 20, name: 'כוכב זוהר' },
    { id: 'rainbow', e: '🌈', slot: 'side', price: 35, name: 'קשת' },
    { id: 'rocket', e: '🚀', slot: 'side', price: 50, name: 'רקטה' }
  ];
  const STATIONS = [
    { id: 'lesson', n: 1, icon: '📖', name: 'שיעור', desc: 'מכירים את הנושא עם דוגמאות' },
    { id: 'method', n: 2, icon: '🧭', name: 'שיטת פתרון', desc: 'צעד אחר צעד איך פותרים' },
    { id: 'practice', n: 3, icon: '🎮', name: 'תרגול במשחק', desc: 'משחקים ומתרגלים' },
    { id: 'test', n: 4, icon: '📝', name: 'מבחן', desc: 'מקל לקשה – רואים שהבנתי' }
  ];

  // ---------------- שמירה ----------------
  const KEY = 'mathgame.v1';
  let S = load();
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.profiles)) return d;
    } catch (e) { /* ignore */ }
    return { profiles: [], current: null, sound: true };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
  function me() { return S.profiles.find(p => p.id === S.current); }
  function tp(topic) {
    const p = me();
    p.topics = p.topics || {};
    if (!p.topics[topic.id]) p.topics[topic.id] = { lesson: false, method: false, altIndex: 0, practice: 0, tests: [], speedBest: 0, skills: {} };
    return p.topics[topic.id];
  }
  function sk(topic, skill) {
    const t = tp(topic);
    if (!t.skills[skill]) t.skills[skill] = { c: 0, w: 0, recent: [], level: 1, streak: 0, wrongStreak: 0 };
    return t.skills[skill];
  }
  function record(topic, skill, ok, weight, info) {
    logAnswer(topic.id, skill, ok, info);
    const s = sk(topic, skill);
    if (ok) {
      s.c++; s.recent.push(1); s.streak++; s.wrongStreak = 0;
      if (s.streak >= 3 && s.level < 3) { s.level++; s.streak = 0; }
    } else {
      s.w++; for (let i = 0; i < (weight || 1); i++) s.recent.push(0);
      s.streak = 0; s.wrongStreak++;
      if (s.wrongStreak >= 2 && s.level > 1) { s.level--; s.wrongStreak = 0; }
    }
    s.recent = s.recent.slice(-10);
    save();
  }
  // יומן תשובות לדוח ההורים: מתי, כמה זמן לקח, ואם נכון
  function logAnswer(tid, skill, ok, info) {
    const p = me(); if (!p) return;
    p.log = p.log || [];
    p.log.push({ t: Date.now(), tp: tid, sk: skill, ok: ok ? 1 : 0, ms: info && info.ms ? Math.round(info.ms) : 0, src: (info && info.src) || 'practice' });
    if (MG.calc && MG.calc.takeUsed()) p.log[p.log.length - 1].calc = 1;
    if (p.log.length > 4000) p.log = p.log.slice(-4000);
  }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  // זמן פעיל באפליקציה: נספר רק כשהמסך גלוי והייתה פעילות בדקה וחצי האחרונות
  let lastAct = Date.now();
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastAct = Date.now(); }, true));
  setInterval(() => {
    const p = me();
    if (!p || document.hidden || Date.now() - lastAct > 90000) return;
    p.usage = p.usage || {};
    const k = dayKey();
    p.usage[k] = (p.usage[k] || 0) + 15;
    save();
  }, 15000);
  function recentAcc(s) {
    const r = s.recent.slice(-6);
    return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null;
  }
  function weakSkills(topic) {
    return Object.keys(topic.skills).filter(id => {
      const s = tp(topic).skills[id];
      return s && s.recent.length >= 3 && recentAcc(s) < 0.7;
    });
  }
  // בחירת מיומנות משוקללת – מיומנויות חלשות מופיעות יותר
  function pickSkill(topic, only) {
    let ids = only && only.length ? only : Object.keys(topic.skills);
    const al = ids.filter(id => skillAllowed(topic, id));
    if (al.length) ids = al;
    const weights = ids.map(id => {
      const s = tp(topic).skills[id];
      if (!s || !s.recent.length) return 2;
      const wrong = s.recent.slice(-6).filter(x => !x).length;
      return 1 + wrong * 1.5;
    });
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < ids.length; i++) { r -= weights[i]; if (r <= 0) return ids[i]; }
    return ids[0];
  }
  // ---------------- תרגילים עד 100 ----------------
  // ההורה יכול לכבות באזור ההורים. במבנה עשרוני לא מגבילים (שם 1000 הוא מקום של ספרה, לא חישוב).
  function capOn() { return S.cap100 !== false; }
  function qMax(q) {
    const txt = String(q.text || '').replace(/<[^>]+>/g, ' ');
    const nums = (txt.match(/\d+(\.\d+)?/g) || []).map(Number);
    if (typeof q.answer === 'number') nums.push(q.answer);
    if (q.vertical) nums.push(q.vertical[0] * q.vertical[1]);
    return nums.length ? Math.max.apply(null, nums) : 0;
  }
  // נושאים שהחומר שלהם עובר את 100 (מספרים גדולים, שברים להכנה למבחן) לא מוגבלים
  const capExempt = topic => topic.id === 'decimals' || topic.noCap;
  const blockedCache = {};
  // מיומנות שאי אפשר לתרגל בה בלי לעבור את 100 (למשל דו-ספרתי × דו-ספרתי)
  function skillAllowed(topic, skill) {
    if (!capOn() || capExempt(topic)) return true;
    const k = topic.id + '|' + skill;
    if (!(k in blockedCache)) {
      let ok = false;
      for (let i = 0; i < 60 && !ok; i++) ok = qMax(topic.generate(skill, 1)) <= 100;
      blockedCache[k] = !ok;
    }
    return !blockedCache[k];
  }
  function gen(topic, skill, level) {
    if (!capOn() || capExempt(topic)) return topic.generate(skill, level);
    if (!skillAllowed(topic, skill)) {
      const al = Object.keys(topic.skills).filter(id => skillAllowed(topic, id));
      if (al.length) skill = U.pick(al);
    }
    for (let lv = level; lv >= 1; lv--) {
      for (let k = 0; k < 50; k++) { const q = topic.generate(skill, lv); if (qMax(q) <= 100) return q; }
    }
    return topic.generate(skill, 1);
  }
  function newQ(html) { MG.scratch.newQuestion(html); if (MG.calc) MG.calc.newQuestion(); }
  MG._gen = gen; MG._skillAllowed = skillAllowed;

  function addStars(n) { const p = me(); p.stars = (p.stars || 0) + n; save(); updateTopbar(); }

  // ---------------- סגנון למידה: איזו דרך הסבר עובדת לכל ילד/ה ----------------
  const STYLES = {
    visual: { name: 'ציורים ופסים', icon: '🎨' },
    story: { name: 'סיפורים מהחיים', icon: '🍪' },
    line: { name: 'קו המספרים וקפיצות', icon: '📏' },
    steps: { name: 'כללים ופירוק לשלבים', icon: '🧩' }
  };
  function styleStats(p) { p = p || me(); p.styles = p.styles || {}; return p.styles; }
  function styleRecord(style, ok) {
    if (!style || !STYLES[style]) return;
    const st = styleStats();
    st[style] = st[style] || { yes: 0, no: 0 };
    st[style][ok ? 'yes' : 'no']++;
    save();
  }
  // ציון: כמה פעמים ההסבר הזה עזר (עם "החלקה" כדי שלא נסיק מסקנות מפעם אחת)
  function styleScore(style, p) {
    const x = styleStats(p)[style];
    return x ? (x.yes + 1) / (x.yes + x.no + 2) : 0.5;
  }
  // הסגנון המועדף – רק כשיש מספיק עדות
  function bestStyle(p) {
    const st = styleStats(p);
    let best = null;
    Object.keys(STYLES).forEach(k => {
      const x = st[k];
      if (x && x.yes >= 1 && styleScore(k, p) >= 0.6 && (!best || styleScore(k, p) > styleScore(best, p))) best = k;
    });
    return best;
  }
  function altForStyle(topic, style) { return topic.alternatives.find(a => a.style === style); }


  // ---------------- לשון פנייה ----------------
  const g = (f, m) => (me() && me().gender === 'm' ? m : f);
  const N = () => U.esc(me() ? me().name : '');
  const MSG = {
    correct: () => U.pick([
      `כל הכבוד, ${N()}! 🎉`, `${g('מדהימה', 'מדהים')}! 🌟`, `בול! ${g('את אלופה', 'אתה אלוף')}! 🏆`,
      'יפה מאוד! ככה ממשיכים 💪', 'וואו, איזה ראש! 🧠', `תשובה נכונה! ${g('את חכמה', 'אתה חכם')} 😎`,
      'יש! נכון! ✨', `${g('את', 'אתה')} פשוט ${g('תותחית', 'תותח')}! 🚀`
    ]),
    wrong: () => U.pick([
      `לא נורא, ${N()}! טעויות עוזרות ללמוד 💛`, `כמעט! ${g('בואי', 'בוא')} נראה ביחד איך פותרים 🤓`,
      'זה בסדר לטעות – ככה המוח גדל 🌱', `${g('את', 'אתה')} בכיוון! עוד קצת 🙂`, 'גם אלופים טועים לפעמים. ננסה להבין 💪'
    ]),
    tryAgain: () => U.pick([`${g('נסי', 'נסה')} שוב, ${g('את', 'אתה')} ${g('יכולה', 'יכול')}! 💪`, 'עוד ניסיון אחד – הסתכלו ברמז 💡', 'קרוב! תחשבו שוב 🤔']),
    streak: n => `${n} ברצף! 🔥 ${g('את', 'אתה')} על גל!`
  };

  // ---------------- צלילים ----------------
  let actx = null;
  function tone(freq, dur, type, delay, vol) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), gn = actx.createGain();
      const t0 = actx.currentTime + (delay || 0);
      o.type = type || 'sine'; o.frequency.value = freq;
      gn.gain.setValueAtTime(vol || 0.15, t0);
      gn.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(gn); gn.connect(actx.destination);
      o.start(t0); o.stop(t0 + dur);
    } catch (e) { /* ignore */ }
  }
  const SFX = {
    ok() { tone(523, 0.15, 'triangle'); tone(659, 0.15, 'triangle', 0.1); tone(784, 0.25, 'triangle', 0.2); },
    bad() { tone(220, 0.25, 'sine', 0, 0.12); tone(196, 0.3, 'sine', 0.15, 0.1); },
    click() { tone(880, 0.05, 'square', 0, 0.04); },
    win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', i * 0.12)); },
    pop() { tone(1200, 0.08, 'square', 0, 0.06); }
  };

  // ---------------- קונפטי ----------------
  function confetti() {
    const c = document.createElement('canvas');
    c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight;
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const colors = ['#ff5d8f', '#ffd23f', '#3bceac', '#4d96ff', '#9b5de5', '#ff8c42'];
    const ps = Array.from({ length: 140 }, () => ({
      x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5,
      vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, s: 6 + Math.random() * 6,
      r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, col: U.pick(colors)
    }));
    const t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, c.width, c.height);
      ps.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.col; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      });
      if (t - t0 < 3200) requestAnimationFrame(frame); else c.remove();
    })(t0);
  }

  // ---------------- דמות מלווה ----------------
  function avatarOf(p) { return AVATARS.find(a => a.id === (p && p.avatar)) || AVATARS[0]; }
  function avatarHTML(p, cls) {
    const a = avatarOf(p);
    const eq = (p && p.equipped) || {};
    const acc = slot => {
      const it = SHOP.find(s => s.id === eq[slot]);
      return it ? `<span class="acc acc-${slot}">${it.e}</span>` : '';
    };
    return `<span class="avatar ${cls || ''}"><span class="av-body">${a.e}</span>${acc('head')}${acc('face')}${acc('side')}</span>`;
  }
  let sayTimer = null;
  function say(html, mood, keep) {
    const b = $('#buddy');
    if (!me()) { b.classList.add('hidden'); return; }
    b.classList.remove('hidden');
    $('.buddy-av', b).innerHTML = avatarHTML(me());
    const bubble = $('.bubble', b);
    bubble.innerHTML = html;
    bubble.classList.remove('hide');
    b.classList.remove('happy', 'sad', 'wow', 'think');
    void b.offsetWidth;
    if (mood) b.classList.add(mood);
    clearTimeout(sayTimer);
    if (!keep) sayTimer = setTimeout(() => bubble.classList.add('hide'), 6000);
  }
  function hideBuddy() { $('#buddy').classList.add('hidden'); }

  // ---------------- מסגרת מסכים ----------------
  let keyHandler = null;
  let timers = [];
  function clearTimers() { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; }
  function screen(html, cls) {
    clearTimers(); keyHandler = null;
    if (MG.scratch) MG.scratch.close();
    if (MG.calc) { MG.calc.lock(false); MG.calc.close(); }
    const el = $('#screen');
    el.className = 'screen ' + (cls || '');
    el.innerHTML = html;
    el.scrollTop = 0; window.scrollTo(0, 0);
    updateTopbar();
    return el;
  }
  function on(sel, fn, root) { $$(sel, root).forEach(el => el.addEventListener('click', e => { SFX.click(); fn(e, el); })); }
  function updateTopbar() {
    const p = me();
    const tb = $('#topbar');
    if (!p) { tb.classList.add('hidden'); return; }
    tb.classList.remove('hidden');
    $('#tb-name').innerHTML = avatarHTML(p, 'mini') + ' ' + U.esc(p.name);
    $('#tb-stars').textContent = '⭐ ' + (p.stars || 0);
    $('#tb-sound').textContent = S.sound ? '🔊' : '🔇';
  }
  document.addEventListener('keydown', e => { if (keyHandler) keyHandler(e); });

  // ---------------- פרופילים ----------------
  // בחירת הילד/ה נעשית במסך הראשי של Home School
  function screenProfiles() {
    S.current = null; save(); hideBuddy();
    location.href = '../';
  }

  function screenCreate() {
    hideBuddy();
    let avatar = null, gender = 'f';
    const el = screen(`
      <div class="hero"><div class="logo">🧮✨</div><h1>הרפתקאות החשבון</h1>
      <p>שלום! בואו נכיר 😊</p></div>
      <div class="panel">
        <label class="lbl">איך קוראים לך?</label>
        <input id="name" class="input" maxlength="14" placeholder="השם שלי" autocomplete="off">
        <label class="lbl">אני…</label>
        <div class="seg"><button class="segbtn on" data-g="f">👧 בת</button><button class="segbtn" data-g="m">👦 בן</button></div>
        <label class="lbl">בחרו חבר/ה שילווה אתכם במסע:</label>
        <div class="grid avatars">
          ${AVATARS.map(a => `<button class="avpick" data-id="${a.id}"><span class="av-e">${a.e}</span><span>${a.name}</span></button>`).join('')}
        </div>
        <button class="btn primary big" id="go" disabled>יוצאים לדרך! 🚀</button>
        ${S.profiles.length ? '<button class="btn ghost" id="back">חזרה</button>' : ''}
      </div>`);
    const check = () => { $('#go').disabled = !($('#name').value.trim() && avatar); };
    $('#name').addEventListener('input', check);
    on('.segbtn', (e, b) => { gender = b.dataset.g; $$('.segbtn').forEach(x => x.classList.toggle('on', x === b)); }, el);
    on('.avpick', (e, b) => { avatar = b.dataset.id; $$('.avpick').forEach(x => x.classList.toggle('on', x === b)); check(); }, el);
    on('#back', () => screenProfiles(), el);
    on('#go', () => {
      const p = { id: 'p' + Date.now(), name: $('#name').value.trim(), gender, avatar, stars: 0, owned: [], equipped: {}, topics: {}, created: Date.now() };
      S.profiles.push(p); S.current = p.id; save();
      if (S.inbox) { addAssignment(p, S.inbox); S.inbox = null; save(); }
      screenHome(true, true);
    }, el);
  }

  // ---------------- מסך בית ----------------
  function topicProgress(topic) {
    const t = tp(topic);
    return [t.lesson, t.method, t.practice > 0, t.tests.length > 0].filter(Boolean).length;
  }
  function screenHome(greet, isNew) {
    const p = me();
    if (greet) { p.sessions = (p.sessions || 0) + 1; p.lastSeen = Date.now(); save(); }
    const a = avatarOf(p);
    const el = screen(`
      ${assignBanner()}
      <h2 class="title">${g('בחרי', 'בחר')} נושא ללמידה 📚</h2>
      <div class="grid topics">
        ${MG.topics.map(t => {
          const pr = topicProgress(t);
          return `<button class="card topic" data-id="${t.id}">
            <div class="t-icon">${t.icon}</div><div class="t-title">${t.title}</div>
            <div class="muted">${t.subtitle}</div>
            <div class="pbar"><i style="width:${pr * 25}%"></i></div><div class="muted small">${pr}/4 תחנות</div>
          </button>`;
        }).join('')}
        <div class="card topic soon"><div class="t-icon">🔒</div><div class="t-title">נושאים נוספים</div><div class="muted">בקרוב…</div></div>
      </div>
      <div class="row center">
        <button class="btn" id="shop">🛍️ חנות הפרסים</button>
        <button class="btn ghost" id="switch">🔄 החלפת שחקן</button>
      </div>`);
    on('.topic[data-id]', (e, b) => screenTopic(MG.topics.find(t => t.id === b.dataset.id)), el);
    on('#shop', () => screenShop(), el);
    on('[data-assign]', (e, b) => runAssigned(me().assign.find(a => a.id === b.dataset.assign)), el);
    on('#switch', () => screenProfiles(), el);
    if (!isNew && (p.assign || []).some(a => a.status === 'pending')) { say(`📬 ${N()}, אבא/אמא שלחו לך מבחן! הוא מחכה למעלה 👆`, 'wow', true); return; }
    if (isNew) say(`נעים מאוד, ${N()}! אני ${a.name} ${a.e}<br>אני ${g('אלווה אותך', 'אלווה אותך')} בכל המסע. ${g('בחרי', 'בחר')} נושא ונתחיל!`, 'wow', true);
    else if (greet) say(U.pick([`איזה כיף שחזרת, ${N()}! 😃`, `היי ${N()}! מוכנים להרפתקה? 🚀`, `שלום ${N()}! היום נהיה ${g('גאונית', 'גאון')} 🧠`]), 'happy');
  }

  // ---------------- מסך נושא ----------------
  function stationDone(topic, id) {
    const t = tp(topic);
    if (id === 'lesson') return t.lesson;
    if (id === 'method') return t.method;
    if (id === 'practice') return t.practice > 0;
    if (id === 'test') return t.tests.length > 0;
  }
  function screenTopic(topic) {
    const t = tp(topic);
    const weak = weakSkills(topic);
    const best = t.tests.length ? Math.max(...t.tests.map(x => x.pct)) : null;
    const el = screen(`
      <div class="crumbs"><button class="link" id="home">🏠 נושאים</button> › ${topic.title}</div>
      <h2 class="title">${topic.icon} ${topic.title} <span class="muted">– ${topic.subtitle}</span></h2>
      <div class="stations">
        ${STATIONS.map(s => `<button class="card station ${stationDone(topic, s.id) ? 'done' : ''}" data-id="${s.id}">
          <div class="st-n">${stationDone(topic, s.id) ? '✔' : s.n}</div>
          <div class="st-icon">${s.icon}</div><div class="st-name">${s.name}</div><div class="muted small">${s.desc}</div>
          ${s.id === 'test' && best !== null ? `<div class="small">שיא: ${best}%</div>` : ''}
        </button>`).join('')}
      </div>
      ${topic.sheet ? `<a class="btn primary big sheet-btn" href="${topic.sheet}">📄 ${topic.sheetName || 'דף עבודה'}</a>` : ''}
      ${weak.length ? `<div class="panel weak">
        <h3>💪 כדאי לחזק:</h3>
        ${weak.map(id => `<div class="weak-row"><span>${topic.skills[id].icon} ${topic.skills[id].name}</span>
          <span><button class="btn small" data-alt="${id}">🤔 הסבר בדרך אחרת</button>
          <button class="btn small primary" data-focus="${id}">🎯 תרגול ממוקד</button></span></div>`).join('')}
      </div>` : ''}
      <div class="panel">
        <h3>📊 המיומנויות שלי</h3>
        ${skillsTable(topic)}
      </div>`);
    on('#home', () => screenHome(), el);
    on('.station', (e, b) => {
      const id = b.dataset.id;
      if (id === 'lesson') startLesson(topic);
      if (id === 'method') startMethod(topic);
      if (id === 'practice') screenPracticeMenu(topic);
      if (id === 'test') screenTestIntro(topic);
    }, el);
    on('[data-alt]', (e, b) => {
      explainFlow(topic, () => screenTopic(topic), { prefer: topic.skills[b.dataset.alt].alt || 0, skill: b.dataset.alt });
    }, el);
    on('[data-focus]', (e, b) => startRocket(topic, [b.dataset.focus]), el);
    if (weak.length) say(`${N()}, ראיתי שכדאי לחזק את <b>${topic.skills[weak[0]].name}</b>. ננסה הסבר אחר או תרגול ממוקד? 💪`, 'think');
    else if (!t.lesson) say(`מתחילים בתחנה 1 – השיעור! 📖`, 'happy');
    else if (!t.method) say(`עכשיו תחנה 2 – איך פותרים צעד אחר צעד 🧭`, 'happy');
    else if (!t.practice) say(`זמן לשחק ולתרגל! 🎮`, 'happy');
    else if (!t.tests.length) say(`${g('מוכנה', 'מוכן')} למבחן? אני ${g('בטוח', 'בטוח')} שכן! 📝`, 'happy');
    else say(`${g('את', 'אתה')} ${g('יכולה', 'יכול')} תמיד לתרגל עוד ולשפר את השיא 🏆`, 'happy');
  }
  function skillsTable(topic) {
    return `<div class="skills">` + Object.keys(topic.skills).map(id => {
      const s = tp(topic).skills[id];
      const acc = s ? recentAcc(s) : null;
      const lv = s ? s.level : 1;
      return `<div class="skill-row"><span>${topic.skills[id].icon} ${topic.skills[id].name}</span>
        <span class="lvl" title="רמה">${'★'.repeat(lv)}${'☆'.repeat(3 - lv)}</span>
        <span class="pbar sm"><i style="width:${acc === null ? 0 : Math.round(acc * 100)}%" class="${acc !== null && acc < 0.7 ? 'low' : ''}"></i></span>
        <span class="muted small">${acc === null ? 'עוד לא תרגלנו' : Math.round(acc * 100) + '%'}</span></div>`;
    }).join('') + '</div>';
  }

  // ---------------- מציג שקופיות (שיעור / שיטה / הסבר חלופי) ----------------
  function slideViewer(slides, opts) {
    let i = 0;
    const el = screen(`
      <div class="crumbs"><button class="link" id="back">‹ חזרה</button> › ${opts.crumb}</div>
      <div class="slide-wrap">
        <div class="dots">${slides.map((_, k) => `<i data-k="${k}"></i>`).join('')}</div>
        <div class="card slide"><h2 class="s-title"></h2><div class="s-body"></div></div>
        <div class="row between">
          <button class="btn" id="prev">→ הקודם</button>
          <button class="btn primary" id="next">הבא ←</button>
        </div>
      </div>`);
    on('#back', () => opts.onBack(), el);
    const render = () => {
      const s = slides[i];
      $('.s-title', el).innerHTML = s.title;
      const body = $('.s-body', el);
      body.innerHTML = s.html + (s.quiz ? quizHTML(s.quiz) : '');
      $$('.dots i', el).forEach((d, k) => d.className = k === i ? 'on' : k < i ? 'past' : '');
      $('#prev', el).style.visibility = i === 0 ? 'hidden' : 'visible';
      $('#next', el).textContent = i === slides.length - 1 ? 'סיימתי ✔' : 'הבא ←';
      // צעדים שנחשפים בהדרגה
      const rev = $$('.reveal > li', body);
      if (rev.length) {
        rev.forEach((li, k) => { if (k > 0) li.classList.add('hidden-step'); });
        const btn = document.createElement('button');
        btn.className = 'btn small reveal-btn'; btn.textContent = '👣 הצעד הבא';
        $('.reveal', body).after(btn);
        btn.addEventListener('click', () => {
          SFX.click();
          const nx = rev.find(li => li.classList.contains('hidden-step'));
          if (nx) { nx.classList.remove('hidden-step'); nx.classList.add('pop-in'); }
          if (!rev.some(li => li.classList.contains('hidden-step'))) btn.remove();
        });
      }
      if (s.quiz) bindQuiz(body, s.quiz);
      if (s.onShow) s.onShow(body);
      if (opts.onSlide) opts.onSlide(i, s);
    };
    on('#prev', () => { if (i > 0) { i--; render(); } }, el);
    on('#next', () => { if (i < slides.length - 1) { i++; render(); } else opts.onDone(); }, el);
    render();
  }
  function quizHTML(q) {
    return `<div class="quiz"><div class="q-title">🧩 בדקו את עצמכם: ${signLTR(q.q)}</div>
      <div class="q-opts">${U.shuffle(q.options).map(o => `<button class="btn qopt" data-v="${U.esc(o)}">${signLTR(o)}</button>`).join('')}</div></div>`;
  }
  function bindQuiz(root, q) {
    on('.qopt', (e, b) => {
      if (b.dataset.v === q.answer) {
        b.classList.add('right'); SFX.ok(); say(MSG.correct(), 'happy');
        $$('.qopt', root).forEach(x => x.disabled = true);
      } else {
        b.classList.add('wrong'); b.disabled = true; SFX.bad(); say(MSG.tryAgain(), 'think');
      }
    }, root);
  }

  // שאלת "הבנתי / לא הבנתי"
  function askUnderstood(topic, opts) {
    const el = screen(`
      <div class="center ask">
        <div class="ask-av">${avatarHTML(me(), 'huge')}</div>
        <h2>${N()}, ${g('הבנת', 'הבנת')} את ${opts.what}?</h2>
        <div class="row center">
          <button class="btn primary big" id="yes">👍 הבנתי!</button>
          <button class="btn big" id="no">🤔 לא הבנתי עד הסוף</button>
        </div>
        <button class="link" id="again">🔁 לראות שוב</button>
      </div>`);
    say('זה בסדר גמור לא להבין בפעם הראשונה. לכל דבר במתמטיקה יש כמה דרכים! 💛', 'think', true);
    on('#yes', () => { SFX.ok(); opts.onYes(); }, el);
    on('#no', () => opts.onNo(), el);
    on('#again', () => opts.onAgain(), el);
  }
  // רצף הסברים חלופיים: כל "לא הבנתי" מביא הסבר בדרך שעוד לא הוצגה.
  // כשנגמרות הדרכים – שואלים אם צריך עזרה.
  function explainFlow(topic, onDone, opts) {
    opts = opts || {};
    const t = tp(topic);
    const all = topic.alternatives.map((_, k) => k);
    let order;
    if (opts.prefer !== undefined) order = [opts.prefer].concat(all.filter(k => k !== opts.prefer));
    else {
      // מתחילים כל פעם מדרך אחרת, כדי שלא יקבלו תמיד את אותו הסבר ראשון
      const st = (t.altIndex || 0) % all.length;
      order = all.slice(st).concat(all.slice(0, st));
      t.altIndex = (st + 1) % all.length; save();
    }
    if (opts.exclude !== undefined) order = order.filter(k => k !== opts.exclude);
    // הדרך שהכי עובדת לילד/ה הזה/ו – קודם
    const pref = opts.prefer;
    order.sort((x, y) => {
      const d = styleScore(topic.alternatives[y].style) - styleScore(topic.alternatives[x].style);
      if (Math.abs(d) > 0.05) return d;
      return (y === pref) - (x === pref);
    });
    let pos = 0;
    const showOne = () => {
      const alt = topic.alternatives[order[pos]];
      say(pos === 0 ? `${g('בואי', 'בוא')} ננסה להסביר בדרך אחרת: <b>${alt.title}</b>`
        : `אין בעיה! הנה דרך <b>חדשה לגמרי</b>: <b>${alt.title}</b> 💡`, 'wow');
      const isMine = bestStyle() === alt.style;
      const slides = alt.slides.map((sl, k) => k === 0
        ? Object.assign({}, sl, { title: `<span class="alt-count">דרך ${pos + 1} מתוך ${order.length}</span>${isMine ? ' <span class="alt-count mine">✨ השיטה שלך</span>' : ''}<br>${sl.title}` }) : sl);
      slideViewer(slides, {
        crumb: `${topic.title} › דרך אחרת: ${alt.title}`,
        onBack: () => screenTopic(topic),
        onDone: () => askUnderstood(topic, {
          what: 'ההסבר הזה',
          onYes: () => { styleRecord(alt.style, true); say(`מעולה! ${g('ידעתי שתביני', 'ידעתי שתבין')} 🎉`, 'happy'); addStars(2); onDone(); },
          onAgain: () => showOne(),
          onNo: () => {
            styleRecord(alt.style, false);
            pos++;
            if (pos < order.length) return showOne();
            askHelp(topic, {
              reason: 'כל ההסברים',
              skill: opts.skill,
              title: `${N()}, ניסינו ${order.length} דרכים שונות 💛`,
              onExplain: null,
              onContinue: () => screenPracticeMenu(topic)
            });
          }
        })
      });
    };
    showOne();
  }

  // ---------------- "צריך/ה עזרה?" ----------------
  function modal(html) {
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal">${html}</div>`;
    document.body.appendChild(bg);
    return { el: bg, close: () => bg.remove() };
  }
  function logHelp(topic, skill, reason, choice) {
    const t = tp(topic);
    t.help = t.help || [];
    t.help.push({ date: Date.now(), skill: skill || null, reason, choice });
    t.help = t.help.slice(-30);
    save();
  }
  // opts: { reason, skill, title, onExplain, onEasier, onContinue }
  function askHelp(topic, opts) {
    const skName = opts.skill ? topic.skills[opts.skill].name : topic.title;
    const prevKey = keyHandler; keyHandler = null;
    const m = modal(`
      <div class="avatar-wrap">${avatarHTML(me(), 'big')}</div>
      <h2>${opts.title || `${N()}, נראה ש"<b>${skName}</b>" עוד קצת מאתגר 💛`}</h2>
      <p>זה ממש בסדר! ${g('צריכה', 'צריך')} עזרה?</p>
      <div class="help-opts">
        <button class="btn primary" data-c="parent">🙋 כן – לקרוא לאבא או לאמא</button>
        ${opts.onExplain ? '<button class="btn" data-c="explain">🧑‍🏫 כן – הסבר בדרך אחרת</button>' : ''}
        ${opts.onEasier ? '<button class="btn" data-c="easier">🐢 כן – תרגילים קלים יותר</button>' : ''}
        <button class="btn ghost" data-c="no">💪 לא, ${g('אני רוצה', 'אני רוצה')} להמשיך לנסות</button>
      </div>`);
    say(`${g('את לא לבד', 'אתה לא לבד')}! ביחד נצליח 🤗`, 'think');
    const done = (fn) => { m.close(); keyHandler = prevKey; if (fn) fn(); };
    on('[data-c]', (e, b) => {
      const c = b.dataset.c;
      logHelp(topic, opts.skill, opts.reason, c);
      if (c === 'explain') return done(opts.onExplain);
      if (c === 'easier') { say(`נתחיל מתרגילים קלים ונעלה לאט לאט 🐢➡️🚀`, 'happy'); return done(opts.onEasier); }
      if (c === 'no') { say(`${g('אהבתי את ההתמדה', 'אהבתי את ההתמדה')}! ${g('את', 'אתה')} ${g('גיבורה', 'גיבור')} 💪`, 'happy'); return done(opts.onContinue); }
      // קריאה להורה
      const tip = opts.skill && topic.skills[opts.skill].parentTip;
      m.el.querySelector('.modal').innerHTML = `
        <div class="big-emoji">🙋</div>
        <h2>${g('קראי', 'קרא')} לאבא או לאמא ו${g('הראי', 'הראה')} להם את המסך</h2>
        <div class="parent-box"><b>👨‍👩‍👧 להורה:</b> ${N()} ${g('ביקשה', 'ביקש')} עזרה ב<b>${skName}</b>.
          ${tip ? `<br>💡 <b>איך אפשר לעזור:</b> ${tip}` : ''}
          <br>📊 פירוט ההתקדמות נמצא ב"אזור הורים".</div>
        <div class="help-opts"><button class="btn primary" id="hdone">✔ סיימנו, ממשיכים</button></div>`;
      $('#hdone', m.el).addEventListener('click', () => { SFX.click(); done(opts.onContinue); });
    }, m.el);
  }

  // מוסיף לשיעור שקופית "בשיטה שלך" – לפי הדרך שעבדה הכי טוב לילד/ה
  function withMyStyle(topic, slides) {
    const st = bestStyle();
    const alt = st && altForStyle(topic, st);
    if (!alt) return { slides, altIndex: undefined };
    const extra = alt.slides.map((sl, k) => Object.assign({}, sl, {
      title: (k === 0 ? `<span class="alt-count mine">✨ בשיטה שלך: ${STYLES[st].icon} ${STYLES[st].name}</span><br>` : '') + sl.title
    }));
    return { slides: slides.concat(extra), altIndex: topic.alternatives.indexOf(alt) };
  }
  // כפתור "הסבר בשיטה שלי" אחרי טעות בתרגול
  function styleHelpBtn(topic) {
    const st = bestStyle();
    return `<button class="btn small" id="stylehelp">${st ? `${STYLES[st].icon} הסבר בשיטה שלי` : '🧑‍🏫 הסבר בדרך אחרת'}</button>`;
  }
  function bindStyleHelp(root, topic) {
    const b = $('#stylehelp', root);
    if (!b) return;
    b.addEventListener('click', () => {
      SFX.click();
      const ordered = topic.alternatives.slice().sort((x, y) => styleScore(y.style) - styleScore(x.style));
      let i = 0;
      const show = () => {
        const alt = ordered[i];
        const prevKey = keyHandler; keyHandler = null;
        const md = modal(`<div class="modal-slide"><h2>${STYLES[alt.style] ? STYLES[alt.style].icon : ''} ${alt.slides[0].title}</h2>${alt.slides[0].html}</div>
          <div class="row center"><button class="btn primary" data-a="yes">👍 הבנתי</button>
          ${i < ordered.length - 1 ? '<button class="btn" data-a="no">🤔 עוד דרך</button>' : ''}<button class="btn ghost" data-a="close">סגירה</button></div>`);
        on('[data-a]', (e, x) => {
          md.close(); keyHandler = prevKey;
          if (x.dataset.a === 'yes') { styleRecord(alt.style, true); say(MSG.correct(), 'happy'); }
          if (x.dataset.a === 'no') { styleRecord(alt.style, false); i++; show(); }
        }, md.el);
      };
      show();
    });
  }
  function startLesson(topic) {
    say(`${g('מוכנה', 'מוכן')}? מתחילים את השיעור! ${g('לחצי', 'לחץ')} "הבא" כדי להתקדם 👉`, 'happy');
    const mine = withMyStyle(topic, topic.lesson);
    slideViewer(mine.slides, {
      crumb: `${topic.title} › שיעור`,
      onBack: () => screenTopic(topic),
      onDone: () => askUnderstood(topic, {
        what: 'השיעור',
        onYes: () => { const t = tp(topic); t.lesson = true; save(); addStars(3); confetti(); say(`יופי! קיבלת 3 ⭐. עכשיו לתחנה 2 – שיטת הפתרון!`, 'happy'); screenTopic(topic); },
        onAgain: () => startLesson(topic),
        onNo: () => explainFlow(topic, () => { const t = tp(topic); t.lesson = true; save(); screenTopic(topic); }, { exclude: mine.altIndex })
      })
    });
  }
  function startMethod(topic) {
    say(`בכל דוגמה ${g('לחצי', 'לחץ')} על "👣 הצעד הבא" כדי לגלות את הפתרון צעד אחר צעד`, 'happy');
    const mine = withMyStyle(topic, topic.method);
    slideViewer(mine.slides, {
      crumb: `${topic.title} › שיטת פתרון`,
      onBack: () => screenTopic(topic),
      onDone: () => askUnderstood(topic, {
        what: 'שיטת הפתרון',
        onYes: () => { const t = tp(topic); t.method = true; save(); addStars(3); confetti(); say(`${g('אלופה', 'אלוף')}! עכשיו בואו נשחק ונתרגל 🎮`, 'happy'); screenTopic(topic); },
        onAgain: () => startMethod(topic),
        onNo: () => explainFlow(topic, () => { const t = tp(topic); t.method = true; save(); screenTopic(topic); }, { exclude: mine.altIndex })
      })
    });
  }

  // ---------------- תרגול ----------------
  function screenPracticeMenu(topic) {
    const t = tp(topic);
    const weak = weakSkills(topic);
    const el = screen(`
      <div class="crumbs"><button class="link" id="back">‹ ${topic.title}</button> › תרגול</div>
      <h2 class="title">🎮 ${g('בחרי', 'בחר')} משחק</h2>
      <div class="grid games">
        <button class="card game" id="rocket"><div class="g-icon">🚀</div><div class="t-title">מסע הרקטה</div>
          <div class="muted">ענו נכון 10 פעמים כדי להגיע לירח! עם רמזים והסברים.</div></button>
        <button class="card game" id="speed"><div class="g-icon">🎈</div><div class="t-title">פיצוץ בלונים – 60 שניות</div>
          <div class="muted">כמה תשובות נכונות תספיקו? השיא שלך: ${t.speedBest || 0}</div></button>
        ${weak.length ? `<button class="card game focus" id="focus"><div class="g-icon">🎯</div><div class="t-title">תרגול ממוקד</div>
          <div class="muted">על מה שכדאי לחזק: ${weak.map(id => topic.skills[id].name).join(', ')}</div></button>` : ''}
      </div>
      <div class="panel"><h3>או ${g('בחרי', 'בחר')} מיומנות לתרגול:</h3>
        <div class="chips">${Object.keys(topic.skills).filter(id => skillAllowed(topic, id)).map(id => `<button class="chip" data-skill="${id}">${topic.skills[id].icon} ${topic.skills[id].name}</button>`).join('')}</div>
      </div>`);
    on('#back', () => screenTopic(topic), el);
    on('#rocket', () => startRocket(topic), el);
    on('#speed', () => startSpeed(topic), el);
    on('#focus', () => startRocket(topic, weak), el);
    on('[data-skill]', (e, b) => startRocket(topic, [b.dataset.skill]), el);
    if (weak.length) say(`במשחקים אתן יותר שאלות על <b>${topic.skills[weak[0]].name}</b> – ככה מתחזקים! 💪`, 'think');
  }

  // ---------------- קלט תשובות: מספר / עשרוני / שבר / מאונך / בחירה ----------------
  function encAns(q, v) { return q.type === 'fraction' ? U.fracKey(v) : String(v); }
  function decAns(q, s) {
    if (q.type === 'fraction') { const [w, n, d] = s.split('|').map(Number); return { w, n, d }; }
    if (q.type === 'number') return Number(s);
    return s;
  }
  // < and > flip inside right-to-left Hebrew text, so a sign on its own is always shown left-to-right
  // Text with no Hebrew (signs, exercises like 2,994 − 1,656, mixed numbers) is shown left-to-right, so nothing gets reversed
  const signLTR = c => (/^[<>=]$/.test(String(c)) ? `<span dir="ltr">${U.esc(c)}</span>`
    : /[\u0590-\u05FF]/.test(String(c)) ? c : `<span dir="ltr">${c}</span>`);
  function fmtAns(q, v) {
    if (v === undefined || v === null) return '';
    if (/^[<>=]$/.test(String(v))) return signLTR(v);
    if (q.type === 'fraction') return U.frac(v);
    if (q.type === 'decimal') return `<span dir="ltr">${U.esc(v)}</span>`;
    if (q.type === 'roman') return `<b class="roman" dir="ltr">${U.esc(v)}</b>`;
    if (typeof v === 'number' && Math.abs(v) >= 10000) return `<span dir="ltr">${v.toLocaleString('en-US')}</span>`;
    return U.esc(String(v));
  }
  function isRight(q, v) {
    if (q.check) return q.check(v);
    if (q.type === 'choice') return v === q.answer;
    if (q.type === 'number') return Number(v) === q.answer;
    if (q.type === 'decimal') return Math.abs(parseFloat(v) - parseFloat(q.answer)) < 1e-9;
    if (q.type === 'fraction') return U.fracEq(v, q.answer);
    if (q.type === 'roman') return String(v).toUpperCase() === q.answer;
    return false;
  }
  function keypadHTML(q) {
    // ספרות רומיות: מקלדת של I V X L, והתשובה נכתבת ישר למשבצת הריקה בטבלה (כמו בחוברת)
    if (q.type === 'roman') {
      return `<div class="answer-display roman" id="disp" dir="ltr">&nbsp;</div><div class="keypad roman-keys" dir="ltr">
        ${['I', 'V', 'X', 'L'].map(k => `<button class="key" data-k="${k}">${k}</button>`).join('')}
        <button class="key del" data-k="del">⌫</button><button class="key ok wide" data-k="ok">✔ בדיקה</button></div>`;
    }
    let disp;
    if (q.type === 'fraction') {
      disp = `<div class="answer-display frac-in" dir="ltr">
        <button class="slot w" data-s="w" title="שלמים"></button>
        <span class="fs"><button class="slot n" data-s="n"></button><button class="slot d" data-s="d"></button></span></div>
        <div class="muted small center">${q.wantMixed ? 'כתבו שלמים (משמאל), מונה (למעלה) ומכנה (למטה)' : 'לוחצים על משבצת כדי לבחור אותה · ⇅ עובר למשבצת הבאה · שלמים – אם יש'}</div>`;
    } else if (q.vertical) {
      disp = U.vertical(q.vertical[0], q.vertical[1], { carryInputs: true, answerRow: true }) +
        '<div class="muted small center">✍️ כותבים מהאחדות – מימין לשמאל, כמו במחברת. אפשר ללחוץ למעלה כדי לרשום "זוכרים".</div>';
    } else disp = `<div class="answer-display" id="disp" dir="ltr">&nbsp;</div>`;
    const extra = q.type === 'decimal' ? '<button class="key" data-k=".">.</button>'
      : q.type === 'fraction' ? '<button class="key nxt" data-k="next">⇅</button>' : '<span></span>';
    return `${disp}<div class="keypad" dir="ltr">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="key" data-k="${n}">${n}</button>`).join('')}
        ${extra}<button class="key" data-k="0">0</button><button class="key del" data-k="del">⌫</button>
        <button class="key ok wide" data-k="ok">✔ בדיקה</button>
      </div>`;
  }
  function bindKeypad(root, q, onSubmit) {
    let press;
    if (q.type === 'fraction') {
      const st = { w: '', n: '', d: '' }, order = ['w', 'n', 'd'];
      let act = 'n';
      const upd = () => $$('.slot', root).forEach(b => { b.textContent = st[b.dataset.s]; b.classList.toggle('on', b.dataset.s === act); });
      $$('.slot', root).forEach(b => b.addEventListener('click', () => { act = b.dataset.s; upd(); }));
      press = k => {
        if (k === 'next') act = order[(order.indexOf(act) + 1) % 3];
        else if (k === 'del') { if (st[act]) st[act] = st[act].slice(0, -1); else act = order[Math.max(order.indexOf(act) - 1, 0)]; }
        else if (k === 'ok') {
          if (st.n && st.d && +st.d > 0) onSubmit({ w: +st.w || 0, n: +st.n, d: +st.d }, () => { st.w = st.n = st.d = ''; act = 'n'; upd(); });
          else if (st.w && !st.n) onSubmit({ w: +st.w, n: 0, d: 1 }, () => { st.w = ''; upd(); });
          else if (st.n && !st.d) { act = 'd'; say('חסר המכנה – המספר שלמטה 👇', 'think'); }
          return upd();
        } else if (k !== '.' && st[act].length < 3) st[act] += k;
        upd();
      };
      upd();
    } else if (q.vertical) {
      let val = '';
      const cells = $$('#vans .vc', root);
      const upd = () => cells.forEach((c, i) => { c.textContent = val[val.length - cells.length + i] || ''; });
      $$('.cbtn', root).forEach(b => b.addEventListener('click', () => {
        const v = b.textContent === '' ? 1 : (+b.textContent + 1) % 10;
        b.textContent = v === 0 ? '' : v;
      }));
      press = k => {
        if (k === 'del') val = val.slice(1);
        else if (k === 'ok') { if (val) onSubmit(parseInt(val, 10), () => { val = ''; upd(); }); return; }
        else if (/\d/.test(k) && val.length < cells.length) val = k + val;
        upd();
      };
    } else if (q.type === 'roman') {
      let val = '';
      const disp = $('#disp', root);
      const upd = () => { disp.innerHTML = val || '&nbsp;'; document.querySelectorAll('.rslot').forEach(c => { c.textContent = val || '?'; c.classList.toggle('filled', !!val); }); };
      press = k => {
        if (k === 'del') val = val.slice(0, -1);
        else if (k === 'ok') { if (val) onSubmit(val, () => { val = ''; upd(); }); return; }
        else if (/^[IVXL]$/.test(k) && val.length < 8) val += k;
        upd();
      };
    } else {
      let val = '';
      const disp = $('#disp', root);
      const upd = () => { disp.innerHTML = val || '&nbsp;'; };
      press = k => {
        if (k === 'del') val = val.slice(0, -1);
        else if (k === 'ok') { if (val && val !== '.') onSubmit(q.type === 'decimal' ? val : parseInt(val, 10), () => { val = ''; upd(); }); return; }
        else if (k === '.') { if (q.type === 'decimal' && !val.includes('.')) val = (val || '0') + '.'; }
        else if (k === 'next') { /* ignore */ }
        else if (val.length < 7) val += k;
        upd();
      };
    }
    $$('.key', root).forEach(b => b.addEventListener('click', () => { SFX.click(); press(b.dataset.k); }));
    keyHandler = e => {
      if (e.target && e.target.tagName === 'TEXTAREA') return;
      if (q.type === 'roman' && /^[ivxlIVXL]$/.test(e.key)) return press(e.key.toUpperCase());
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === '.' || e.key === ',') press('.');
      else if (e.key === '/' || e.key === 'Tab' || e.key === 'ArrowDown') { e.preventDefault(); press('next'); }
      else if (e.key === 'Backspace') press('del');
      else if (e.key === 'Enter') press('ok');
    };
  }
  function answerArea(q, mode) {
    if (q.type === 'choice') {
      return `<div class="choices">${q.choices.map(c => `<button class="btn choice" data-v="${U.esc(c)}">${signLTR(c)}</button>`).join('')}</div>`;
    }
    if (mode === 'balloons') {
      const opts = U.shuffle([q.answer].concat(q.distractors.slice(0, 3)));
      const cols = ['#ff5d8f', '#4d96ff', '#ffd23f', '#3bceac', '#9b5de5', '#ff8c42'];
      return (q.vertical ? U.vertical(q.vertical[0], q.vertical[1]) : '') +
        `<div class="balloons ${q.type === 'fraction' ? 'fr-balloons' : ''}">${opts.map((o, k) => `<button class="balloon" data-v="${U.esc(encAns(q, o))}" style="--c:${cols[k % cols.length]};--d:${k * 0.3}s"><span>${fmtAns(q, o)}</span></button>`).join('')}</div>`;
    }
    return keypadHTML(q);
  }
  // מחבר את אזור התשובה: onAnswer(value, button|null, reset|null)
  function bindAnswer(root, q, mode, onAnswer) {
    if (q.type === 'choice' || mode === 'balloons') {
      $$('[data-v]', root).forEach(b => b.addEventListener('click', () => {
        if (mode === 'balloons') SFX.pop(); else SFX.click();
        onAnswer(decAns(q, b.dataset.v), b, null);
      }));
    } else bindKeypad(root, q, (v, reset) => onAnswer(v, null, reset));
  }

  // אחרי תרגול: "איך היה?" – ומתאימים את הסבב הבא. עולים ברמה לאט, צעד אחד בכל פעם.
  function applyFeel(topic, f, usedSkills, pct, onlySkills) {
    const t = tp(topic);
    t.feel = (t.feel || []).concat({ t: Date.now(), f, pct }).slice(-30);
    const lv = id => sk(topic, id);
    const acc = id => { const a = recentAcc(lv(id)); return a === null ? 1 : a; };
    let msg, only = onlySkills, intro;
    if (f === 1) {
      if (pct < 50) {
        msg = `${g('שמחה', 'שמח')} שהרגיש קל! 🙂 היו עוד כמה טעויות, אז נשאר באותה רמה עוד סבב – ואם ילך טוב, נעלה.`;
        intro = 'אותה רמה – הפעם נקרא כל שאלה לאט ✅';
      } else {
        // עולים מדרגה אחת – בכל המיומנויות שתורגלו והצליחו
        let up = 0;
        usedSkills.forEach(id => { const s = lv(id); if (s.level < 3 && acc(id) >= 0.6) { s.level++; s.streak = 0; up++; } });
        msg = up ? `מעולה! 🚀 הסבב הבא יהיה קצת יותר מאתגר.` : `וואו, ${g('את', 'אתה')} כבר ברמה הכי גבוהה! 🏆 ממשיכים לאתגר.`;
        intro = up ? `עלינו רמה! 📈 קצת יותר מאתגר – ${g('את', 'אתה')} ${g('יכולה', 'יכול')}!` : null;
      }
    } else if (f === 2) {
      // בינוני: אם הלך טוב – מעלים רק מיומנות אחת (הכי חזקה). לאט לאט.
      const cand = usedSkills.filter(id => lv(id).level < 3 && acc(id) >= 0.8).sort((a, b) => acc(b) - acc(a) || lv(a).level - lv(b).level);
      if (pct >= 70 && cand.length) {
        lv(cand[0]).level++; lv(cand[0]).streak = 0;
        msg = `יופי! 👍 נשאר כמעט באותה רמה, ורק ב${topic.skills[cand[0]].name} נעלה קצת.`;
      } else msg = 'יופי! 👍 נמשיך באותה רמה, ונעלה לאט לאט כשיהיה קל יותר.';
      intro = 'סבב נוסף – באותו קצב 👍';
    } else {
      // קשה: יורדים מדרגה במה שהיה קשה, ומתרגלים בדיוק את זה
      const hard = usedSkills.filter(id => acc(id) < 0.8);
      const down = hard.length ? hard : usedSkills;
      down.forEach(id => { const s = lv(id); if (s.level > 1) s.level--; s.streak = 0; s.wrongStreak = 0; });
      if (hard.length) only = hard;
      msg = `תודה שסיפרת לי 💛 הסבב הבא יהיה קצת יותר קל${hard.length ? ', ונתרגל בדיוק את מה שהיה קשה' : ''}. לאט לאט זה יהיה קל!`;
      intro = 'סבב קצת יותר קל – צעד אחרי צעד 🐢💪';
    }
    save();
    return { msg, only, intro };
  }

  // מסע הרקטה
  function startRocket(topic, onlySkills, intro) {
    const used = new Set();
    const GOAL = 10, MAX_Q = 20;
    let correct = 0, firstTry = 0, asked = 0, combo = 0, earned = 0, forceSkill = null;
    let struggle = 0, lastWrongSkill = null; // כמה שאלות ברצף לא הצליחו בניסיון הראשון
    const el = screen(`
      <div class="crumbs"><button class="link" id="back">‹ יציאה</button> › 🚀 מסע הרקטה ${onlySkills && onlySkills.length === 1 ? '– ' + topic.skills[onlySkills[0]].name : onlySkills ? '– תרגול ממוקד' : ''}</div>
      <div class="game-layout">
        <div class="track"><div class="moon">🌙</div><div class="rocket-ship" id="ship">🚀</div><div class="earth">🌍</div></div>
        <div class="game-main">
          <div class="hud"><span id="combo"></span><span>⭐ +<b id="earned">0</b></span><span><b id="cnt">0</b>/${GOAL}</span></div>
          <div class="card qcard"><div class="q-level" id="qlevel"></div><div class="q-text" id="qtext"></div>
            <button class="btn small hint-btn" id="hintbtn">💡 רמז</button> <button class="btn small hint-btn" id="scratchbtn">📝 דף עזר</button> <button class="btn small hint-btn calc-btn" id="calcbtn">🧮 מחשבון</button><div class="hint hidden" id="hint"></div></div>
          <div id="ans"></div>
          <div id="explain" class="card explain hidden"></div>
        </div>
      </div>`, 'game');
    on('#back', () => screenPracticeMenu(topic), el);
    const LV = ['', 'קל', 'בינוני', 'קשה'];
    function next() {
      if (correct >= GOAL || asked >= MAX_Q) return finish();
      let skill = forceSkill || pickSkill(topic, onlySkills);
      forceSkill = null;
      const q = gen(topic, skill, sk(topic, skill).level);
      skill = q.skill; used.add(skill);
      asked++;
      MG._q = q;
      const t0 = Date.now();
      let tries = 0;
      $('#qlevel').innerHTML = `${topic.skills[skill].icon} ${topic.skills[skill].name} · ${LV[q.level]}`;
      $('#qtext').innerHTML = q.text;
      $('#hint').innerHTML = '💡 ' + q.hint; $('#hint').classList.add('hidden');
      $('#hintbtn').classList.remove('hidden');
      $('#explain').classList.add('hidden'); $('#explain').innerHTML = '';
      const mode = Math.random() < (q.vertical ? 0.3 : 0.5) ? 'balloons' : 'keypad';
      newQ(q.text + (q.vertical ? U.vertical(q.vertical[0], q.vertical[1]) : ''));
      const ans = $('#ans');
      ans.innerHTML = answerArea(q, mode);
      const check = (v, btn, reset) => {
        const ok = isRight(q, v);
        if (ok) {
          if (tries === 0) { firstTry++; record(topic, skill, true, 1, { ms: Date.now() - t0, src: onlySkills ? 'focus' : 'practice' }); combo++; struggle = 0; } else combo = 0;
          correct++;
          const gain = tries === 0 ? (combo >= 3 ? 2 : 1) : 0;
          earned += gain; addStars(gain);
          if (btn) btn.classList.add('right', 'popped');
          SFX.ok();
          say(combo >= 3 && combo % 3 === 0 ? MSG.streak(combo) : MSG.correct(), 'happy');
          updateHud();
          lock(ans);
          timers.push(setTimeout(next, 1100));
        } else {
          tries++;
          SFX.bad();
          combo = 0; updateHud();
          if (btn) { btn.classList.add('wrong'); btn.disabled = true; }
          if (reset) reset();
          if (tries === 1) {
            record(topic, skill, false, 1, { ms: Date.now() - t0, src: onlySkills ? 'focus' : 'practice' });
            struggle++; lastWrongSkill = skill;
            $('#hint').classList.remove('hidden'); $('#hintbtn').classList.add('hidden');
            say(MSG.tryAgain(), 'think');
          } else {
            lock(ans);
            say(MSG.wrong(), 'sad');
            const ex = $('#explain');
            ex.innerHTML = `<h3>${g('בואי', 'בוא')} נבין ביחד 🤓</h3>
              <div>התשובה הנכונה: <b class="big">${fmtAns(q, q.answer)}</b></div>${q.explain}
              ${styleHelpBtn(topic)}
              <button class="btn primary" id="gotit">הבנתי, ממשיכים ←</button>`;
            ex.classList.remove('hidden');
            ex.scrollIntoView({ behavior: 'smooth', block: 'center' });
            $('#gotit').addEventListener('click', () => { SFX.click(); forceSkill = skill; next(); });
            bindStyleHelp(ex, topic);
            if (struggle >= 3) { struggle = 0; offerHelp(skill); }
          }
        }
      };
      bindAnswer(ans, q, mode, check);
    }
    function lock(ans) { $$('button', ans).forEach(b => b.disabled = true); keyHandler = null; }
    function offerHelp(skill) {
      timers.push(setTimeout(() => askHelp(topic, {
        reason: 'תרגול', skill,
        onExplain: () => explainFlow(topic, () => startRocket(topic, [skill]), { prefer: topic.skills[skill].alt || 0, skill }),
        onEasier: () => { const s2 = sk(topic, skill); s2.level = 1; s2.streak = 0; save(); },
        onContinue: null
      }), 600));
    }
    function updateHud() {
      $('#cnt').textContent = correct;
      $('#earned').textContent = earned;
      $('#combo').innerHTML = combo >= 2 ? `🔥 x${combo}` : '';
      $('#ship').style.bottom = (8 + Math.min(correct / GOAL, 1) * 74) + '%';
    }
    on('#scratchbtn', () => MG.scratch.open(), el);
    on('#calcbtn', () => MG.calc.toggle(), el);
    on('#hintbtn', () => { $('#hint').classList.remove('hidden'); $('#hintbtn').classList.add('hidden'); }, el);
    function finish() {
      const t = tp(topic); t.practice++; save();
      addStars(3); earned += 3;
      SFX.win(); confetti();
      const pct = Math.round(firstTry / asked * 100);
      screen(`<div class="center result">
        <div class="big-emoji">🌙🚀</div>
        <h2>${correct >= GOAL ? 'הגעת לירח!' : 'סיימת את המסע!'}</h2>
        <p>ענית נכון מהניסיון הראשון על <b>${firstTry}</b> מתוך ${asked} שאלות (${pct}%)</p>
        <p class="big">⭐ +${earned}</p>
        <div class="card feel" id="feel">
          <h3>איך היה לך הסבב? 🤔</h3>
          <div class="row">
            <button class="btn feel-b" data-f="1"><span class="fe">😊</span>קל</button>
            <button class="btn feel-b" data-f="2"><span class="fe">😐</span>בינוני</button>
            <button class="btn feel-b" data-f="3"><span class="fe">😓</span>קשה</button>
          </div>
          <div class="feel-msg" id="feelmsg"></div>
        </div>
        <div class="row center">
          <button class="btn" id="again">🔁 עוד סיבוב</button>
          <button class="btn" id="test">📝 למבחן</button>
          <button class="btn ghost" id="topic">חזרה לנושא</button>
        </div></div>`);
      on('[data-f]', (e, b) => {
        $$('#feel [data-f]').forEach(x => (x.disabled = true));
        b.classList.add('primary');
        const r = applyFeel(topic, +b.dataset.f, [...used], pct, onlySkills);
        $('#feelmsg').innerHTML = r.msg + '<br><span class="muted small">הסבב הבא מתחיל עוד רגע… 🚀</span>';
        say(r.msg, 'happy');
        timers.push(setTimeout(() => startRocket(topic, r.only, r.intro), 2600));
      });
      say(pct >= 80 ? `${g('את', 'אתה')} ${g('מוכנה', 'מוכן')} למבחן! 🏆` : pct >= 50 ? 'התקדמות יפה! עוד סיבוב ותהיו מקצוענים 💪' : `${g('את', 'אתה')} ${g('לומדת ומשתפרת', 'לומד ומשתפר')} בכל סיבוב 🌱 בסיבוב הבא אתן יותר שאלות על מה שקשה.`, 'wow', true);
      on('#again', () => startRocket(topic, onlySkills));
      on('#test', () => screenTestIntro(topic));
      on('#topic', () => screenTopic(topic));
    }
    say(intro ? intro : onlySkills ? 'תרגול ממוקד – ככה מתחזקים! 💪' : `${g('יוצאת', 'יוצא')} לחלל! כל תשובה נכונה מקרבת את הרקטה לירח 🌙`, 'happy');
    updateHud(); next();
  }

  // אתגר 60 שניות
  function startSpeed(topic) {
    let score = 0, combo = 0, left = 60, q = null, skill = null, qT0 = 0;
    const el = screen(`
      <div class="crumbs"><button class="link" id="back">‹ יציאה</button> › 🎈 פיצוץ בלונים</div>
      <div class="speed">
        <div class="hud"><span>⏱️ <b id="time">60</b></span><span id="combo"></span><span>🎯 <b id="score">0</b></span></div>
        <div class="timebar"><i id="tbar"></i></div>
        <div class="card qcard"><div class="q-text" id="qtext"></div></div>
        <div id="ans"></div>
      </div>`, 'game');
    on('#back', () => screenPracticeMenu(topic), el);
    function next() {
      skill = pickSkill(topic);
      q = gen(topic, skill, sk(topic, skill).level);
      MG._q = q;
      qT0 = Date.now();
      $('#qtext').innerHTML = q.text;
      $('#ans').innerHTML = answerArea(q, 'balloons');
      $$('#ans [data-v]').forEach(b => b.addEventListener('click', () => {
        if (left <= 0) return;
        const ok = isRight(q, decAns(q, b.dataset.v));
        if (ok) {
          SFX.pop(); SFX.ok(); score++; combo++; record(topic, skill, true, 1, { ms: Date.now() - qT0, src: 'speed' });
          b.classList.add('right', 'popped');
          $('#score').textContent = score;
          $('#combo').innerHTML = combo >= 2 ? `🔥 x${combo}` : '';
          if (combo % 5 === 0) say(MSG.streak(combo), 'wow');
          timers.push(setTimeout(next, 350));
        } else {
          SFX.bad(); combo = 0; $('#combo').innerHTML = '';
          record(topic, skill, false, 1, { ms: Date.now() - qT0, src: 'speed' });
          b.classList.add('wrong'); b.disabled = true;
        }
      }));
    }
    const iv = setInterval(() => {
      left--;
      $('#time').textContent = left;
      $('#tbar').style.width = (left / 60 * 100) + '%';
      if (left === 10) say('עוד 10 שניות! 🏃', 'wow');
      if (left <= 0) { clearInterval(iv); end(); }
    }, 1000);
    timers.push(iv);
    function end() {
      const t = tp(topic);
      const isBest = score > (t.speedBest || 0);
      if (isBest) t.speedBest = score;
      t.practice++; save();
      const gain = Math.ceil(score / 2) + (isBest ? 5 : 0);
      addStars(gain); SFX.win(); if (isBest) confetti();
      screen(`<div class="center result"><div class="big-emoji">🎈💥</div>
        <h2>${isBest ? 'שיא חדש! 🏆' : 'הזמן נגמר!'}</h2>
        <p>פוצצת <b>${score}</b> בלונים נכונים</p><p class="big">⭐ +${gain}</p>
        <div class="row center"><button class="btn primary" id="again">🔁 שוב</button>
        <button class="btn ghost" id="menu">למשחקים</button></div></div>`);
      say(isBest ? `שיא חדש, ${N()}! ${g('את', 'אתה')} ${g('מהירה', 'מהיר')} כמו ברק ⚡` : `כל הכבוד על המאמץ! ${g('נסי', 'נסה')} לשבור את השיא (${t.speedBest}) 💪`, 'wow', true);
      on('#again', () => startSpeed(topic));
      on('#menu', () => screenPracticeMenu(topic));
    }
    say('פוצצו את הבלון עם התשובה הנכונה! מהר! 🎈', 'wow');
    next();
  }

  // ---------------- מבחן ----------------
  function screenTestIntro(topic) {
    const el = screen(`
      <div class="crumbs"><button class="link" id="back">‹ ${topic.title}</button> › מבחן</div>
      <div class="center ask">
        <div class="big-emoji">📝</div>
        <h2>מבחן: ${topic.title}</h2>
        <p>${topic.testPlan.length} שאלות – מתחילים בקל ומתקדמים לקשה.<br>במבחן אין רמזים, אבל בסוף נראה ביחד כל טעות ונלמד ממנה.</p>
        <button class="btn primary big" id="start">${g('אני מוכנה', 'אני מוכן')}! 💪</button>
      </div>`);
    say(`אני ${g('מאמין', 'מאמין')} בך, ${N()}! קוראים לאט ובודקים כל תשובה ✅`, 'happy', true);
    on('#back', () => screenTopic(topic), el);
    on('#start', () => startTest(topic), el);
  }
  function startTest(topic) {
    const plan = topic.testPlan;
    const results = [];
    let i = 0;
    const LV = ['', 'קל 🟢', 'בינוני 🟡', 'קשה 🔴'];
    const el = screen(`
      <div class="crumbs"><button class="link" id="back">‹ יציאה מהמבחן</button></div>
      <div class="test">
        <div class="hud"><span>שאלה <b id="qn">1</b> מתוך ${plan.length}</span><span id="lv"></span></div>
        <div class="timebar"><i id="pbar" style="width:0%"></i></div>
        <div class="card qcard"><div class="q-text" id="qtext"></div>
          <button class="btn small hint-btn" id="scratchbtn">📝 דף עזר</button></div>
        <div id="ans"></div><div id="flash" class="flash"></div>
      </div>`, 'game');
    on('#back', () => { if (confirm('לצאת מהמבחן? ההתקדמות במבחן לא תישמר.')) screenTopic(topic); }, el);
    MG.calc.lock(true);
    on('#scratchbtn', () => MG.scratch.open(), el);
    function next() {
      if (i >= plan.length) return finish();
      const [skill, level] = plan[i];
      const q = gen(topic, skill, level);
      MG._q = q;
      const t0 = Date.now();
      $('#qn').textContent = i + 1;
      $('#lv').textContent = LV[q.level];
      $('#pbar').style.width = (i / plan.length * 100) + '%';
      $('#qtext').innerHTML = q.text;
      const ans = $('#ans');
      ans.innerHTML = answerArea(q, 'keypad');
      newQ(q.text + (q.vertical ? U.vertical(q.vertical[0], q.vertical[1]) : ''));
      const submit = (v) => {
        const ok = isRight(q, v);
        results.push({ q, given: v, ok });
        record(topic, q.skill, ok, ok ? 1 : 2, { ms: Date.now() - t0, src: 'test' });
        $$('button', ans).forEach(b => b.disabled = true); keyHandler = null;
        const f = $('#flash');
        f.textContent = ok ? '✔️' : '✖️'; f.className = 'flash show ' + (ok ? 'ok' : 'no');
        ok ? SFX.ok() : SFX.bad();
        if (ok && Math.random() < 0.5) say(MSG.correct(), 'happy');
        if (!ok) say('ממשיכים! בסוף נבין את זה ביחד 💛', 'think');
        i++;
        timers.push(setTimeout(() => { f.className = 'flash'; next(); }, 900));
      };
      bindAnswer(ans, q, 'keypad', v => submit(v));
    }
    function finish() {
      const n = results.filter(r => r.ok).length;
      const pct = Math.round(n / plan.length * 100);
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
      const t = tp(topic);
      t.tests.push({ date: Date.now(), score: n, total: plan.length, pct });
      save();
      const gain = n * 2 + (pct === 100 ? 10 : 0);
      addStars(gain);
      if (stars >= 2) { SFX.win(); confetti(); }
      // לפי מיומנות
      const bySkill = {};
      results.forEach(r => { const b = bySkill[r.q.skill] = bySkill[r.q.skill] || { ok: 0, n: 0 }; b.n++; if (r.ok) b.ok++; });
      const weakNow = Object.keys(bySkill).filter(id => bySkill[id].ok < bySkill[id].n);
      const mistakes = results.filter(r => !r.ok);
      const el2 = screen(`
        <div class="center result">
          <div class="stars3">${[1, 2, 3].map(k => `<span class="${k <= stars ? 'on' : ''}">★</span>`).join('')}</div>
          <h2>${pct}% – ${n} מתוך ${plan.length}</h2>
          <p class="big">⭐ +${gain}</p>
        </div>
        <div class="panel"><h3>📊 איך הלך בכל מיומנות</h3>
          ${Object.keys(bySkill).map(id => `<div class="skill-row"><span>${topic.skills[id].icon} ${topic.skills[id].name}</span>
            <span>${bySkill[id].ok === bySkill[id].n ? '✅' : '🔸'} ${bySkill[id].ok}/${bySkill[id].n}</span></div>`).join('')}
        </div>
        ${mistakes.length ? `<div class="panel"><h3>🔍 לומדים מהטעויות</h3>
          ${mistakes.map((r, k) => `<details class="mistake"><summary><b>${k + 1}.</b> ${r.q.text}</summary>
            <div>${g('ענית', 'ענית')}: <s>${fmtAns(r.q, r.given)}</s> · התשובה הנכונה: <b>${fmtAns(r.q, r.q.answer)}</b></div>${r.q.explain}</details>`).join('')}
        </div>` : ''}
        ${weakNow.length ? `<div class="panel weak"><h3>💪 ההמלצה שלי</h3>
          <p>בתרגול הבא אתן יותר שאלות על: <b>${weakNow.map(id => topic.skills[id].name).join(', ')}</b></p>
          <div class="row"><button class="btn primary" id="focus">🎯 תרגול ממוקד עכשיו</button>
          <button class="btn" id="alt">🤔 הסבר בדרך אחרת</button></div></div>` : ''}
        <div class="row center"><button class="btn" id="retry">🔁 מבחן חדש</button><button class="btn ghost" id="topic">חזרה לנושא</button></div>`);
      const msg = pct === 100 ? `מושלם!!! ${N()}, ${g('את', 'אתה')} ${g('אלופת', 'אלוף')} ה"פי"! 👑`
        : pct >= 80 ? `תוצאה מצוינת, ${N()}! ${g('הבנת', 'הבנת')} את החומר 🎉`
          : pct >= 60 ? `יפה מאוד! עוד קצת תרגול על מה שסימנתי ו${g('תהיי', 'תהיה')} ${g('מקצוענית', 'מקצוען')} 💪`
            : `${g('את', 'אתה')} בדרך הנכונה, ${N()} 🌱 ${g('בואי', 'בוא')} נעבור על הטעויות ונתרגל – ככה כולם לומדים!`;
      say(msg, stars >= 2 ? 'wow' : 'think', true);
      if (pct < 50) timers.push(setTimeout(() => askHelp(topic, {
        reason: 'מבחן', skill: weakNow[0],
        title: `${N()}, המבחן הזה היה מאתגר 💛`,
        onExplain: () => explainFlow(topic, () => screenTopic(topic), { prefer: topic.skills[weakNow[0]].alt || 0, skill: weakNow[0] }),
        onEasier: () => { weakNow.forEach(id => { sk(topic, id).level = 1; }); save(); startRocket(topic, weakNow); },
        onContinue: null
      }), 2200));
      on('#focus', () => startRocket(topic, weakNow), el2);
      on('#alt', () => explainFlow(topic, () => screenTopic(topic), { prefer: topic.skills[weakNow[0]].alt || 0, skill: weakNow[0] }), el2);
      on('#retry', () => screenTestIntro(topic), el2);
      on('#topic', () => screenTopic(topic), el2);
    }
    next();
  }

  // ---------------- חנות ----------------
  function screenShop() {
    const p = me();
    p.owned = p.owned || []; p.equipped = p.equipped || {};
    const el = screen(`
      <div class="crumbs"><button class="link" id="home">🏠 בית</button> › חנות הפרסים</div>
      <div class="center"><div class="shop-av">${avatarHTML(p, 'huge')}</div>
      <p>יש לך <b>⭐ ${p.stars || 0}</b> כוכבים. ${g('קני', 'קנה')} אביזרים ל${avatarOf(p).name}!</p></div>
      <div class="grid shop">
        ${SHOP.map(it => {
          const own = p.owned.includes(it.id), eq = p.equipped[it.slot] === it.id;
          return `<button class="card item ${own ? 'own' : ''} ${eq ? 'eq' : ''}" data-id="${it.id}">
            <div class="it-e">${it.e}</div><div>${it.name}</div>
            <div class="small">${eq ? '✔ בשימוש (לחצו להוריד)' : own ? 'לחצו ללבוש' : '⭐ ' + it.price}</div></button>`;
        }).join('')}
      </div>
      <div class="center"><button class="btn ghost" id="avatar">🔁 החלפת דמות</button></div>`);
    on('#home', () => screenHome(), el);
    on('#avatar', () => screenChangeAvatar(), el);
    on('.item', (e, b) => {
      const it = SHOP.find(s => s.id === b.dataset.id);
      if (p.owned.includes(it.id)) {
        p.equipped[it.slot] = p.equipped[it.slot] === it.id ? null : it.id;
        save(); screenShop(); say('איך אני נראה? 😍', 'wow');
      } else if ((p.stars || 0) >= it.price) {
        p.stars -= it.price; p.owned.push(it.id); p.equipped[it.slot] = it.id;
        save(); SFX.win(); screenShop(); say(`תודה, ${N()}! אני ממש אוהב את ה${it.name}! 🥰`, 'wow');
      } else {
        SFX.bad(); say(`חסרים עוד ${it.price - (p.stars || 0)} כוכבים. ${g('תרגלי', 'תרגל')} ו${g('תאספי', 'תאסוף')} עוד! ⭐`, 'think');
      }
    }, el);
  }
  function screenChangeAvatar() {
    const p = me();
    const el = screen(`
      <div class="crumbs"><button class="link" id="back">‹ חנות</button> › החלפת דמות</div>
      <div class="grid avatars">${AVATARS.map(a => `<button class="avpick ${p.avatar === a.id ? 'on' : ''}" data-id="${a.id}"><span class="av-e">${a.e}</span><span>${a.name}</span></button>`).join('')}</div>`);
    on('#back', () => screenShop(), el);
    on('.avpick', (e, b) => { p.avatar = b.dataset.id; save(); HS.setAvatar(p.id, p.avatar); say(`היי! אני ${avatarOf(p).name}! 👋`, 'wow'); screenShop(); }, el);
  }

  // ---------------- אזור הורים ----------------
  // כניסה להורים בשני שלבים: קוד מתחלף במילים באנגלית, ואז Find the rabbit
  function screenParentsGate() {
    hideBuddy();
    const back = () => (PARENT_KID ? (location.href = '../#parents') : me() ? screenHome() : screenProfiles());
    let code = MG.gateCode();
    const el = screen(`
      <div class="crumbs"><button class="link" id="back">‹ חזרה</button> › אזור הורים</div>
      <div class="panel center gate">
        <div class="gate-steps"><span class="on">1</span><i></i><span>2</span></div>
        <h3>🔒 כניסת הורים</h3>
        <p>הקלידו את המספר שכתוב במילים:</p>
        <div class="code-words" dir="ltr" id="words">${code.words}</div>
        <input class="input code-in" id="pg" inputmode="numeric" autocomplete="off" dir="ltr" maxlength="4" placeholder="• • •">
        <button class="btn primary" id="ok">המשך ←</button>
        <p class="muted small" id="gmsg"></p>
      </div>`);
    on('#back', back, el);
    const go = () => {
      if ($('#pg').value.trim() === code.digits) return rabbitStep();
      SFX.bad();
      code = MG.gateCode();  // קוד חדש אחרי טעות
      $('#words').textContent = code.words;
      $('#pg').value = '';
      $('#gmsg').textContent = 'לא נכון – הנה קוד חדש 🙂';
    };
    on('#ok', go, el);
    $('#pg').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    $('#pg').focus();

    function rabbitStep() {
      SFX.ok();
      let misses = 0;
      const el2 = screen(`
        <div class="crumbs"><button class="link" id="back">‹ חזרה</button> › אזור הורים</div>
        <div class="panel center gate">
          <div class="gate-steps"><span class="done">✔</span><i></i><span class="on">2</span></div>
          <h3 dir="ltr">🐰 Find the rabbit</h3>
          <p>סמנו את הארנב 👇</p>
          <div class="rabbit-field"></div>
          <p class="muted small" id="rmsg"></p>
        </div>`);
      on('#back', back, el2);
      const start = () => MG.findRabbit(el2, () => { SFX.win(); HS.setParentOk(); screenParents(); }, () => {
        SFX.bad(); misses++;
        $('#rmsg').textContent = 'זה לא ארנב 😉';
        if (misses >= 2) { misses = 0; $('#rmsg').textContent = 'ננסה שוב – הדמויות הוחלפו'; setTimeout(start, 600); }
      });
      start();
    }
  }
  // דוח התקדמות להורה – מה הבין/ה, מה צריך חיזוק, ואיזו דרך מתאימה
  function parentDetails(p) {
    const G = (f, m) => (p.gender === 'm' ? m : f);
    const date = ts => new Date(ts).toLocaleDateString('he-IL');
    const st = styleStats(p);
    const tried = Object.keys(STYLES).filter(k => st[k]);
    const best = bestStyle(p);
    const styleHtml = `<div class="rep-box"><h4>🎨 איך ${U.esc(p.name)} ${G('לומדת', 'לומד')} הכי טוב</h4>
      ${tried.length ? `${best ? `<p>✨ הדרך שהכי עובדת: <b>${STYLES[best].icon} ${STYLES[best].name}</b>. המשחק מציג ${G('לה', 'לו')} אותה ראשונה, מוסיף אותה לשיעורים ומציע אותה אחרי טעות.</p>` : '<p>עדיין לא ברור איזו דרך הכי מתאימה – צריך עוד כמה הסברים.</p>'}
        <table class="ptable"><tr><th>דרך הסבר</th><th>"הבנתי"</th><th>"לא הבנתי"</th></tr>
        ${tried.map(k => `<tr class="${k === best ? 'goodrow' : ''}"><td>${STYLES[k].icon} ${STYLES[k].name}</td><td>${st[k].yes}</td><td>${st[k].no}</td></tr>`).join('')}</table>`
        : `<p class="muted">עוד אין מספיק מידע. המשחק לומד את זה כש${U.esc(p.name)} ${G('לוחצת', 'לוחץ')} "לא הבנתי" ו${G('מקבלת', 'מקבל')} הסברים בדרכים שונות, או "הסבר בשיטה שלי" אחרי טעות.</p>`}</div>`;
    const topics = MG.topics.map(t => {
      const d = (p.topics || {})[t.id];
      if (!d) return `<div class="rep-topic"><h4>${t.icon} ${t.title}</h4><p class="muted">עוד לא ${G('התחילה', 'התחיל')}.</p></div>`;
      const good = [], mid = [], weak = [], none = [];
      Object.keys(t.skills).forEach(id => {
        const s = d.skills[id];
        if (!s || s.recent.length < 3) return none.push(id);
        const acc = recentAcc(s);
        (acc >= 0.8 ? good : acc >= 0.6 ? mid : weak).push(id);
      });
      const nm = ids => ids.map(id => `${t.skills[id].icon} ${t.skills[id].name}`).join(' · ');
      const tests = d.tests || [];
      const trend = tests.length >= 2 ? (tests[tests.length - 1].pct > tests[0].pct ? `📈 שיפור: מ-${tests[0].pct}% ל-${tests[tests.length - 1].pct}%` : tests[tests.length - 1].pct < tests[0].pct ? `📉 ירידה: מ-${tests[0].pct}% ל-${tests[tests.length - 1].pct}%` : '➡️ יציב') : '';
      const rec = weak.length ? `כדאי לשבת יחד על <b>${t.skills[weak[0]].name}</b>. 💡 ${t.skills[weak[0]].parentTip || ''}`
        : !d.lesson && !tests.length ? 'להתחיל מהשיעור (תחנה 1).' : !tests.length ? `${G('מוכנה', 'מוכן')} לנסות את המבחן.` : good.length === Object.keys(t.skills).length ? `🏆 ${G('שולטת', 'שולט')} בנושא! אפשר לעבור לנושא הבא.` : 'להמשיך לתרגל – הכיוון טוב.';
      const sks = Object.keys(t.skills).map(id => {
        const s = d.skills[id];
        if (!s) return `<tr><td>${t.skills[id].name}</td><td colspan="3" class="muted">לא תורגל</td></tr>`;
        const acc = recentAcc(s);
        return `<tr class="${acc !== null && acc < 0.7 ? 'lowrow' : acc >= 0.8 ? 'goodrow' : ''}"><td>${t.skills[id].name}</td><td>${s.c} ✔ / ${s.w} ✖</td><td>${acc === null ? '-' : Math.round(acc * 100) + '%'}</td><td>${'★'.repeat(s.level)}</td></tr>`;
      }).join('');
      return `<div class="rep-topic"><h4>${t.icon} ${t.title}</h4>
        <p class="small">שיעור ${d.lesson ? '✅' : '—'} · שיטה ${d.method ? '✅' : '—'} · סבבי תרגול: ${d.practice} · מבחנים: ${tests.length ? tests.map(x => `${date(x.date)} <b>${x.pct}%</b>`).join(', ') : 'עוד לא'} ${trend}</p>
        ${good.length ? `<p class="rep-good">✅ <b>${G('הבינה', 'הבין')} טוב:</b> ${nm(good)}</p>` : ''}
        ${mid.length ? `<p class="rep-mid">🟡 <b>בדרך:</b> ${nm(mid)}</p>` : ''}
        ${weak.length ? `<p class="rep-weak">🔸 <b>צריך חיזוק:</b> ${nm(weak)}</p>` : ''}
        ${none.length ? `<p class="muted small">⏳ עוד מעט תרגול ב: ${nm(none)}</p>` : ''}
        ${d.help && d.help.length ? `<p class="small">🙋 <b>בקשות עזרה:</b> ${d.help.slice(-5).reverse().map(h => `${date(h.date)} – ${h.skill && t.skills[h.skill] ? t.skills[h.skill].name : 'הנושא כולו'} (${{ parent: 'קרא/ה להורה', explain: 'הסבר נוסף', easier: 'תרגילים קלים', no: 'המשיך/ה לבד' }[h.choice] || h.choice})`).join(' · ')}</p>` : ''}
        <p class="rep-rec">👉 <b>המלצה:</b> ${rec}</p>
        <details><summary class="small">פירוט מלא</summary><table class="ptable"><tr><th>מיומנות</th><th>תשובות</th><th>דיוק אחרון</th><th>רמה</th></tr>${sks}</table></details>
      </div>`;
    }).join('');
    return { styleHtml, topicsHtml: topics };
  }
  // ======================================================
  // ניתוח עבודה להורים: זמן, כמות, טעויות, ניחוש, שליטה ושיפור
  // ======================================================
  const accOf = arr => (arr.length ? arr.filter(e => e.ok).length / arr.length : null);
  const pct = x => (x === null ? '—' : Math.round(x * 100) + '%');
  function fmtDur(sec) {
    const m = Math.round(sec / 60);
    if (m < 1) return sec > 0 ? 'פחות מדקה' : '0 דק׳';
    if (m < 60) return m + ' דק׳';
    return Math.floor(m / 60) + ' ש׳ ' + (m % 60 ? (m % 60) + ' דק׳' : '');
  }
  const DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  function analyze(p) {
    const log = p.log || [];
    const usage = p.usage || {};
    const totalSec = Object.values(usage).reduce((a, b) => a + b, 0);
    const week = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = dayKey(d);
      week.push({ k, label: i === 0 ? 'היום' : DAYS[d.getDay()], date: d.toLocaleDateString('he-IL'), min: Math.round((usage[k] || 0) / 60) });
    }
    const weekSec = week.reduce((a, d) => a + (usage[d.k] || 0), 0);
    const activeDays = new Set(Object.keys(usage).filter(k => usage[k] >= 60).concat(log.map(e => dayKey(new Date(e.t))))).size;
    const correct = log.filter(e => e.ok).length;
    // מנחש או עושה? (בלי משחק המהירות – שם ממהרים בכוונה)
    const timed = log.filter(e => e.src !== 'speed' && e.ms > 0);
    const fast = timed.filter(e => e.ms < 3000), slow = timed.filter(e => e.ms >= 3000);
    const fa = accOf(fast), sa = accOf(slow);
    const fastShare = timed.length ? fast.length / timed.length : 0;
    const msSorted = timed.map(e => e.ms).sort((a, b) => a - b);
    const median = msSorted.length ? msSorted[Math.floor(msSorted.length / 2)] / 1000 : 0;
    const spam = log.filter(e => e.src === 'speed' && !e.ok && e.ms < 1200).length;
    const G = (f, m) => (p.gender === 'm' ? m : f);
    let guess;
    if (timed.length < 10) guess = { lv: 'unknown', icon: '⏳', title: 'עוד אין מספיק נתונים', text: 'צריך לפחות 10 תשובות כדי להעריך.' };
    else if (fastShare >= 0.35 && (fa === null || fa < 0.5)) guess = { lv: 'guess', icon: '🎲', title: `נראה ש${U.esc(p.name)} ${G('מנחשת', 'מנחש')} הרבה`, text: `${Math.round(fastShare * 100)}% מהתשובות ניתנו תוך פחות מ-3 שניות, ורק ${pct(fa)} מהן נכונות (לעומת ${pct(sa)} כש${G('חושבת', 'חושב')}). כדאי לעודד לקרוא את השאלה ולהשתמש בדף העזר.` };
    else if (fastShare >= 0.15 && fa !== null && sa !== null && fa < sa - 0.25) guess = { lv: 'some', icon: '⚡', title: `לפעמים ${G('ממהרת', 'ממהר')}`, text: `בתשובות מהירות (פחות מ-3 שניות) הדיוק ${pct(fa)}, וכש${G('לוקחת', 'לוקח')} זמן לחשוב – ${pct(sa)}. ההבנה קיימת; כדאי להאט.` };
    else guess = { lv: 'ok', icon: '✅', title: `${G('עובדת', 'עובד')} ברצינות`, text: `זמן ממוצע (חציוני) לתשובה: ${median.toFixed(1)} שניות. ${G('קוראת', 'קורא')} ו${G('חושבת', 'חושב')} לפני שעונה.` };
    if (spam >= 8) guess.text += ` במשחק הבלונים היו ${spam} לחיצות שגויות מהירות מאוד (ניחוש במשחק המהירות – זה פחות מדאיג).`;
    // לפי נושא
    const topics = MG.topics.map(t => {
      const es = log.filter(e => e.tp === t.id);
      const n = es.length;
      const recentA = accOf(es.slice(-20));
      let state;
      if (n < 6) state = n ? { k: 'new', label: '⏳ מעט נתונים' } : { k: 'none', label: '— לא התחיל/ה' };
      else if (recentA >= 0.85 && n >= 15) state = { k: 'master', label: '🏆 שולט/ת' };
      else if (recentA >= 0.7) state = { k: 'good', label: '✅ יודע/ת טוב' };
      else state = { k: 'weak', label: '🔸 צריך חיזוק' };
      let trend = { k: 'na', label: '' };
      if (n >= 16) {
        const half = Math.floor(n / 2);
        const d = accOf(es.slice(half)) - accOf(es.slice(0, half));
        trend = d >= 0.12 ? { k: 'up', label: `📈 שיפור (+${Math.round(d * 100)}%)` } : d <= -0.12 ? { k: 'down', label: `📉 ירידה (${Math.round(d * 100)}%)` } : { k: 'flat', label: '➡️ יציב' };
      }
      const sec = es.reduce((a, e) => a + Math.min(e.ms || 0, 120000), 0) / 1000;
      return { t, n, wrong: es.filter(e => !e.ok).length, acc: accOf(es), recentA, state, trend, sec };
    });
    const calcN = log.filter(e => e.calc).length;
    if (calcN) guess.text += ` 🧮 המחשבון שימש ב-${calcN} תרגילים (${Math.round(calcN / log.length * 100)}% מהתשובות).`;
    return { totalSec, weekSec, week, activeDays, answered: log.length, correct, wrong: log.length - correct, guess, median, topics };
  }
  function weekChart(week) {
    const max = Math.max(1, ...week.map(d => d.min));
    const today = week[week.length - 1];
    const peak = week.reduce((a, b) => (b.min > a.min ? b : a));
    return `<div class="wchart" role="img" aria-label="דקות באפליקציה ב-7 הימים האחרונים: ${week.map(d => `${d.label} ${d.min}`).join(', ')}">
      ${week.map(d => `<div class="wcol" title="${d.date}: ${d.min} דקות">
        <span class="wval">${(d === today || (d === peak && d.min > 0)) ? d.min : ''}</span>
        <span class="wbar" style="height:${d.min ? Math.max(4, d.min / max * 100) : 0}%"></span>
        <span class="wlab">${d.label}</span></div>`).join('')}
    </div>`;
  }
  function kpi(icon, val, label, sub) {
    return `<div class="kpi"><div class="kpi-i">${icon}</div><div class="kpi-v">${val}</div><div class="kpi-l">${label}</div>${sub ? `<div class="kpi-s">${sub}</div>` : ''}</div>`;
  }
  // מה הילד/ה אמר/ה בסוף סבבי תרגול (קל / בינוני / קשה)
  function feelSummary(p) {
    const FE = { 1: '😊 קל', 2: '😐 בינוני', 3: '😓 קשה' };
    const rows = MG.topics.map(t => {
      const f = ((p.topics || {})[t.id] || {}).feel || [];
      if (!f.length) return '';
      const last = f.slice(-5);
      return `<li>${t.icon} ${t.title}: ${last.map(x => `<span title="${new Date(x.t).toLocaleDateString('he-IL')} · ${x.pct}% נכון בניסיון ראשון">${FE[x.f]}</span>`).join(' ← ')}</li>`;
    }).filter(Boolean);
    return rows.length ? `<div class="rep-feel"><b>💬 איך הרגיש בסוף התרגול</b> <span class="muted small">(5 האחרונים, מהישן לחדש)</span><ul>${rows.join('')}</ul></div>` : '';
  }
  function parentReport(p) {
    const A = analyze(p);
    const G = (f, m) => (p.gender === 'm' ? m : f);
    const fixG = s => s.replace('ת/ה', G('ה', '')).replace('שולט/ת', G('שולטת', 'שולט')).replace('יודע/ת', G('יודעת', 'יודע')).replace('התחיל/ה', G('התחילה', 'התחיל'));
    const list = arr => arr.map(x => `${x.t.icon} ${x.t.title}`).join(' · ');
    const master = A.topics.filter(x => x.state.k === 'master'), good = A.topics.filter(x => x.state.k === 'good');
    const weak = A.topics.filter(x => x.state.k === 'weak'), up = A.topics.filter(x => x.trend.k === 'up'), down = A.topics.filter(x => x.trend.k === 'down');
    const old = parentDetails(p);
    return `
      <div class="kpis">
        ${kpi('⏱️', fmtDur(A.totalSec), 'זמן באפליקציה', `השבוע: ${fmtDur(A.weekSec)}`)}
        ${kpi('📅', A.activeDays, 'ימי פעילות', p.lastSeen ? `אחרון: ${new Date(p.lastSeen).toLocaleDateString('he-IL')}` : '')}
        ${kpi('🧮', A.answered, 'תרגילים', `${A.correct} נכונים`)}
        ${kpi('✖️', A.wrong, 'טעויות', A.answered ? `${Math.round(A.wrong / A.answered * 100)}% מהתשובות` : '')}
      </div>
      <div class="rep-box guess g-${A.guess.lv}"><h4>${A.guess.icon} מנחש/ת או באמת פותר/ת? – ${A.guess.title}</h4><p>${A.guess.text}</p></div>
      <div class="rep-box"><h4>⏱️ דקות באפליקציה – 7 הימים האחרונים</h4>${weekChart(A.week)}</div>
      <div class="rep-box"><h4>📚 מצב לפי נושא</h4>
        <table class="ptable"><tr><th>נושא</th><th>תרגילים</th><th>טעויות</th><th>דיוק אחרון</th><th>מצב</th><th>מגמה</th></tr>
        ${A.topics.map(x => `<tr class="st-${x.state.k}"><td>${x.t.icon} ${x.t.title}</td><td>${x.n}</td><td>${x.wrong}</td><td>${x.n ? pct(x.recentA) : '—'}</td><td>${fixG(x.state.label)}</td><td>${x.trend.label}</td></tr>`).join('')}
        </table>
        ${master.length ? `<p class="rep-good">🏆 <b>${G('שולטת', 'שולט')} היטב:</b> ${list(master)}</p>` : ''}
        ${good.length ? `<p class="rep-good">✅ <b>${G('יודעת', 'יודע')} טוב:</b> ${list(good)}</p>` : ''}
        ${up.length ? `<p class="rep-mid">📈 <b>רואים שיפור:</b> ${list(up)}</p>` : ''}
        ${weak.length ? `<p class="rep-weak">🔸 <b>עדיין צריך חיזוק:</b> ${list(weak)}</p>` : ''}
        ${down.length ? `<p class="rep-weak">📉 <b>ירידה לאחרונה:</b> ${list(down)}</p>` : ''}
        ${feelSummary(p)}
        <p class="muted small">"דיוק אחרון" = 20 התשובות האחרונות בנושא. "מגמה" משווה את החצי הראשון של התשובות לחצי השני.</p>
      </div>
      ${old.styleHtml}
      ${assignedSection(p)}
      <details class="more"><summary>🔎 פירוט מלא לפי נושא ומיומנות</summary>${old.topicsHtml}</details>`;
  }

  // ======================================================
  // מבחנים שההורה שולח
  // ======================================================
  const LEVELS = { 1: 'קל 🟢', 2: 'בינוני 🟡', 3: 'קשה 🔴', mix: 'מדורג – מקל לקשה 📶' };
  const enc64 = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const dec64 = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
  const baseUrl = () => location.href.split('#')[0];
  function plainQ(q) {
    let t = (q.text || '').replace(/<span class="fr" dir="ltr">(?:<span class="fw">(\d+)<\/span>)?<span class="fs"><span class="fn">([^<]*)<\/span><span class="fd">([^<]*)<\/span><\/span><\/span>/g,
      (m0, w, n, d) => `${w ? w + ' ' : ''}${n}/${d}`).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (q.vertical) t += ` ${q.vertical[0]} × ${q.vertical[1]}`;
    return t.slice(0, 180);
  }
  function plainAns(q, v) {
    if (v === undefined || v === null) return '';
    if (q.type === 'fraction') return `${v.w ? v.w + ' ' : ''}${v.n ? v.n + '/' + v.d : (v.w ? '' : '0')}`.trim();
    return String(v);
  }
  function buildPlan(topicIds, level, count) {
    const topics = topicIds.map(id => MG.topics.find(t => t.id === id)).filter(Boolean);
    const offs = {};
    topics.forEach(t => { offs[t.id] = U.rand(0, Object.keys(t.skills).length - 1); });
    const items = [];
    for (let i = 0; i < count; i++) {
      const t = topics[i % topics.length];
      const skills = Object.keys(t.skills);
      const skill = skills[(offs[t.id] + Math.floor(i / topics.length)) % skills.length];
      const lv = level === 'mix' ? (i < count / 3 ? 1 : i < (2 * count) / 3 ? 2 : 3) : +level;
      items.push({ tid: t.id, skill, lv });
    }
    return level === 'mix' ? items : U.shuffle(items);
  }
  function newAssignment(spec) {
    return Object.assign({ status: 'pending', created: Date.now() }, spec);
  }
  function addAssignment(p, spec) {
    p.assign = p.assign || [];
    if (p.assign.some(a => a.id === spec.id)) return false;
    p.assign.push(newAssignment(spec));
    save();
    return true;
  }
  function assignTitle(spec) {
    return spec.title || `מבחן: ${spec.topics.map(id => (MG.topics.find(t => t.id === id) || {}).title).join(', ')}`;
  }
  // באנר בבית: מבחן שמחכה לילד/ה
  function assignBanner() {
    const p = me();
    const pend = (p.assign || []).filter(a => a.status === 'pending');
    if (!pend.length) return '';
    return pend.map(a => `<div class="card assign-banner">
      <div class="ab-icon">📬</div>
      <div class="ab-text"><b>${g('יש לך', 'יש לך')} מבחן מאבא/אמא!</b><br>${U.esc(assignTitle(a))} · ${a.count} שאלות · ${LEVELS[a.level]}</div>
      <button class="btn primary" data-assign="${a.id}">להתחיל ✏️</button></div>`).join('');
  }
  function runAssigned(a) {
    const items = buildPlan(a.topics, a.level, a.count);
    const results = [];
    let i = 0;
    const started = Date.now();
    const LV = ['', 'קל 🟢', 'בינוני 🟡', 'קשה 🔴'];
    const el = screen(`
      <div class="crumbs"><button class="link" id="back">‹ יציאה</button> › 📬 ${U.esc(assignTitle(a))}</div>
      <div class="test">
        <div class="hud"><span>שאלה <b id="qn">1</b> מתוך ${items.length}</span><span id="lv"></span></div>
        <div class="timebar"><i id="pbar" style="width:0%"></i></div>
        <div class="card qcard"><div class="q-level" id="qtopic"></div><div class="q-text" id="qtext"></div>
          <button class="btn small hint-btn" id="scratchbtn">📝 דף עזר</button></div>
        <div id="ans"></div><div id="flash" class="flash"></div>
      </div>`, 'game');
    on('#back', () => { if (confirm('לצאת? המבחן יחכה לך כאן ותוכל/י להתחיל מחדש.')) screenHome(); }, el);
    MG.calc.lock(true);
    on('#scratchbtn', () => MG.scratch.open(), el);
    say(`מבחן מאבא/אמא! ${g('קראי', 'קרא')} כל שאלה בעיון. אני ${g('מאמין', 'מאמין')} בך 💪`, 'happy');
    function next() {
      if (i >= items.length) return finish();
      const it = items[i];
      const topic = MG.topics.find(t => t.id === it.tid);
      const q = gen(topic, it.skill, it.lv);
      MG._q = q;
      const t0 = Date.now();
      $('#qn').textContent = i + 1;
      $('#lv').textContent = LV[q.level];
      $('#qtopic').textContent = `${topic.icon} ${topic.title}`;
      $('#pbar').style.width = (i / items.length * 100) + '%';
      $('#qtext').innerHTML = q.text;
      const ans = $('#ans');
      ans.innerHTML = answerArea(q, 'keypad');
      newQ(q.text + (q.vertical ? U.vertical(q.vertical[0], q.vertical[1]) : ''));
      bindAnswer(ans, q, 'keypad', v => {
        const ok = isRight(q, v), ms = Date.now() - t0;
        results.push({ topic, q, given: v, ok, ms });
        record(topic, q.skill, ok, ok ? 1 : 2, { ms, src: 'assigned' });
        $$('button', ans).forEach(b => (b.disabled = true)); keyHandler = null;
        const f = $('#flash');
        f.textContent = ok ? '✔️' : '✖️'; f.className = 'flash show ' + (ok ? 'ok' : 'no');
        ok ? SFX.ok() : SFX.bad();
        i++;
        timers.push(setTimeout(() => { f.className = 'flash'; next(); }, 900));
      });
    }
    function finish() {
      const n = results.filter(r => r.ok).length;
      const byTopic = {}, bySkill = {};
      results.forEach(r => {
        const bt = byTopic[r.topic.id] = byTopic[r.topic.id] || [0, 0]; bt[1]++; if (r.ok) bt[0]++;
        const key = r.topic.id + '.' + r.q.skill;
        const bs = bySkill[key] = bySkill[key] || [0, 0]; bs[1]++; if (r.ok) bs[0]++;
      });
      const fast = results.filter(r => r.ms < 3000);
      const res = {
        rid: 'r' + Date.now(), aid: a.id, title: assignTitle(a), name: me().name, gender: me().gender, level: a.level,
        date: Date.now(), n, total: results.length, pct: Math.round(n / results.length * 100),
        dur: Math.round((Date.now() - started) / 1000), fast: fast.length, fastOk: fast.filter(r => r.ok).length,
        byTopic, bySkill,
        mistakes: results.filter(r => !r.ok).map(r => ({ tid: r.topic.id, sk: r.q.skill, q: plainQ(r.q), given: plainAns(r.q, r.given), ans: plainAns(r.q, r.q.answer) }))
      };
      a.status = 'done'; a.result = res; save();
      const gain = n * 2 + (res.pct === 100 ? 10 : 0);
      addStars(gain);
      if (res.pct >= 70) { SFX.win(); confetti(); }
      const stars = res.pct >= 90 ? 3 : res.pct >= 70 ? 2 : res.pct >= 50 ? 1 : 0;
      const el2 = screen(`
        <div class="center result">
          <div class="stars3">${[1, 2, 3].map(k => `<span class="${k <= stars ? 'on' : ''}">★</span>`).join('')}</div>
          <h2>${res.pct}% – ${n} מתוך ${res.total}</h2><p class="big">⭐ +${gain}</p>
        </div>
        <div class="panel">${resultDetails(res, results)}</div>
        <div class="panel center">
          <p>המבחן נשמר, ואבא/אמא יכולים לראות אותו באזור ההורים.<br>אם הם במכשיר אחר – ${g('שלחי', 'שלח')} להם את התוצאה:</p>
          <div class="row center"><button class="btn primary" id="send">📤 שליחת התוצאה לאבא/אמא</button><button class="btn ghost" id="home">🏠 הביתה</button></div>
        </div>`);
      say(res.pct >= 80 ? `${N()}, ${g('את', 'אתה')} ${g('אלופה', 'אלוף')}! אבא/אמא יהיו גאים 🏆` : `כל הכבוד על המאמץ, ${N()}! נעבור על הטעויות ונשתפר 💪`, 'wow', true);
      on('#home', () => screenHome(), el2);
      on('#send', () => shareLink(`${baseUrl()}#result=${enc64(res)}`, `התוצאה של ${me().name} במבחן: ${res.pct}%`), el2);
    }
    next();
  }
  async function shareLink(url, text) {
    try {
      if (navigator.share) await navigator.share({ title: 'הרפתקאות החשבון', text, url });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); alert('הקישור הועתק ✔ – הדביקו אותו בהודעה'); }
      else prompt('העתיקו את הקישור:', url);
    } catch (e) { /* בוטל */ }
  }
  // פירוט תוצאה (לילד/ה ולהורה). results – רק במכשיר שבו נפתר, להסברים מלאים
  function resultDetails(res, results) {
    const G = (f, m) => (res.gender === 'm' ? m : f);
    const topicRows = Object.keys(res.byTopic).map(id => {
      const t = MG.topics.find(x => x.id === id); const [ok, n] = res.byTopic[id];
      return `<div class="skill-row"><span>${t ? t.icon + ' ' + t.title : id}</span><span>${ok === n ? '✅' : ok / n >= 0.5 ? '🟡' : '🔸'} ${ok}/${n}</span></div>`;
    }).join('');
    const weakSk = Object.keys(res.bySkill).filter(k => res.bySkill[k][0] < res.bySkill[k][1]).map(k => {
      const [tid, sid] = k.split('.'); const t = MG.topics.find(x => x.id === tid);
      return t && t.skills[sid] ? `${t.skills[sid].icon} ${t.skills[sid].name}` : sid;
    });
    const guessLine = res.fast >= Math.max(3, res.total * 0.35) && res.fastOk / res.fast < 0.5
      ? `🎲 ${res.fast} תשובות ניתנו תוך פחות מ-3 שניות, ורק ${res.fastOk} מהן נכונות – נראה שהיו ניחושים.`
      : `✅ ענה/תה בקצב סביר – לא נראה ניחוש.`.replace('ענה/תה', G('ענתה', 'ענה'));
    return `<h3>📊 לפי נושא</h3>${topicRows}
      <p class="small">⏱️ זמן: ${fmtDur(res.dur)} · רמה: ${LEVELS[res.level] || ''} · ${guessLine}</p>
      ${weakSk.length ? `<p class="rep-weak">🔸 <b>לחזק:</b> ${weakSk.join(' · ')}</p>` : '<p class="rep-good">🏆 <b>אין טעויות – מצוין!</b></p>'}
      ${res.mistakes.length ? `<h3>🔍 הטעויות</h3>${res.mistakes.map((mk, k) => {
        const full = results && results.filter(r => !r.ok)[k];
        return `<details class="mistake"><summary><b>${k + 1}.</b> ${U.esc(mk.q)}</summary>
          <div>ענה/תה: <s dir="ltr">${U.esc(mk.given)}</s> · התשובה הנכונה: <b dir="ltr">${U.esc(mk.ans)}</b></div>${full ? full.q.explain : ''}</details>`.replace('ענה/תה', G('ענתה', 'ענה'));
      }).join('')}` : ''}`;
  }
  function assignedSection(p) {
    const list = (p.assign || []).slice().reverse();
    if (!list.length) return '';
    return `<div class="rep-box"><h4>📬 מבחנים ששלחתם</h4>${list.map(a => `
      <details class="mistake"><summary>${a.status === 'done' ? `✅ <b>${a.result.pct}%</b>` : '⏳ מחכה'} · ${U.esc(assignTitle(a))} · ${a.count} שאלות · ${LEVELS[a.level]} · ${new Date(a.created).toLocaleDateString('he-IL')}</summary>
        ${a.status === 'done' ? resultDetails(a.result) : `<p class="muted">עוד לא נפתר.</p><button class="btn small danger" data-unassign="${p.id}|${a.id}">ביטול המבחן</button>`}
      </details>`).join('')}</div>`;
  }
  function receivedSection() {
    const list = (S.received || []).slice().reverse();
    if (!list.length) return '';
    return `<div class="panel"><h3>📥 תוצאות שהתקבלו בקישור</h3>${list.map(r => `
      <details class="mistake"><summary><b>${U.esc(r.name)}</b> · ${r.pct}% (${r.n}/${r.total}) · ${U.esc(r.title)} · ${new Date(r.date).toLocaleDateString('he-IL')}</summary>${resultDetails(r)}</details>`).join('')}</div>`;
  }
  function builderSection() {
    return `<div class="panel builder"><h3>📝 שליחת מבחן לילדים</h3>
      <label class="lbl">נושאים (אפשר כמה):</label>
      <div class="chips" id="b-topics">${MG.topics.map(t => `<button class="chip" data-t="${t.id}">${t.icon} ${t.title}</button>`).join('')}</div>
      <label class="lbl">רמה:</label>
      <div class="chips" id="b-level">${Object.keys(LEVELS).map(k => `<button class="chip ${k === 'mix' ? 'on' : ''}" data-l="${k}">${LEVELS[k]}</button>`).join('')}</div>
      <label class="lbl">מספר שאלות:</label>
      <div class="chips" id="b-count">${[6, 10, 15, 20].map(c => `<button class="chip ${c === 10 ? 'on' : ''}" data-c="${c}">${c}</button>`).join('')}</div>
      <label class="lbl">שם המבחן (לא חובה):</label>
      <input class="input" id="b-title" maxlength="40" placeholder="למשל: חזרה לקראת המבחן בכיתה">
      ${S.profiles.length ? `<label class="lbl">למי?</label>
      <div class="chips" id="b-kids">${shownKids().map(p => `<button class="chip ${PARENT_KID ? 'on' : ''}" data-k="${p.id}">${avatarHTML(p, 'mini')} ${U.esc(p.name)}</button>`).join('')}</div>` : ''}
      <div class="row">
        ${S.profiles.length ? '<button class="btn primary" id="b-here">✔ הוספה לילדים במכשיר הזה</button>' : ''}
        <button class="btn" id="b-link">🔗 שליחה בקישור (למכשיר אחר)</button>
      </div>
      <p class="muted small">בקישור: הילד/ה פותח/ת אותו במכשיר שלו/ה, המבחן מופיע במסך הבית, ובסיום אפשר לשלוח לכם את התוצאה בחזרה בקישור.</p>
    </div>`;
  }
  function bindBuilder(el) {
    const st = { topics: [], level: 'mix', count: 10, kids: $$('#b-kids .chip.on', el).map(b => b.dataset.k) };
    $$('#b-topics .chip', el).forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.t; b.classList.toggle('on');
      st.topics = b.classList.contains('on') ? st.topics.concat(id) : st.topics.filter(x => x !== id);
    }));
    $$('#b-kids .chip', el).forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.k; b.classList.toggle('on');
      st.kids = b.classList.contains('on') ? st.kids.concat(id) : st.kids.filter(x => x !== id);
    }));
    const single = (sel, key, attr, conv) => $$(sel + ' .chip', el).forEach(b => b.addEventListener('click', () => {
      $$(sel + ' .chip', el).forEach(x => x.classList.toggle('on', x === b)); st[key] = conv(b.dataset[attr]);
    }));
    single('#b-level', 'level', 'l', x => x);
    single('#b-count', 'count', 'c', Number);
    const spec = () => {
      if (!st.topics.length) { alert('בחרו לפחות נושא אחד'); return null; }
      return { id: 'a' + Date.now() + U.rand(100, 999), topics: st.topics.slice(), level: st.level, count: st.count, title: $('#b-title', el).value.trim() };
    };
    on('#b-here', () => {
      const sp = spec(); if (!sp) return;
      if (!st.kids.length) return alert('בחרו למי לשלוח');
      st.kids.forEach(id => addAssignment(S.profiles.find(p => p.id === id), Object.assign({}, sp)));
      alert('המבחן נוסף ✔ – הוא יופיע במסך הבית של הילד/ה');
      screenParents();
    }, el);
    on('#b-link', () => {
      const sp = spec(); if (!sp) return;
      if (st.kids.length === 1) sp.to = S.profiles.find(p => p.id === st.kids[0]).name;
      shareLink(`${baseUrl()}#assign=${enc64(sp)}`, `📬 מבחן חשבון בשבילך: ${assignTitle(sp)}`);
    }, el);
    on('[data-unassign]', (e, b) => {
      const [pid, aid] = b.dataset.unassign.split('|');
      const p = S.profiles.find(x => x.id === pid);
      p.assign = (p.assign || []).filter(a => a.id !== aid); save(); screenParents();
    }, el);
  }
  // קישורים נכנסים: #assign=... (מבחן לילד/ה) או #result=... (תוצאה להורה)
  function handleIncoming() {
    const h = location.hash;
    if (!h.startsWith('#assign=') && !h.startsWith('#result=')) return false;
    let data;
    try { data = dec64(h.slice(8)); } catch (e) { data = null; }
    history.replaceState(null, '', baseUrl());
    if (!data) { alert('הקישור לא תקין 🙁'); return false; }
    if (h.startsWith('#result=')) {
      S.received = S.received || [];
      if (!S.received.some(r => r.rid === data.rid)) S.received.push(data);
      save();
      alert(`📥 התקבלה התוצאה של ${data.name}: ${data.pct}%\nהיא נמצאת באזור ההורים.`);
      screenParentsGate();
      return true;
    }
    S.inbox = data; save();
    return deliverInbox();
  }
  function deliverInbox() {
    const sp = S.inbox;
    if (!sp) return false;
    const target = sp.to && S.profiles.find(p => p.name === sp.to);
    if (target) { addAssignment(target, sp); S.inbox = null; S.current = target.id; save(); screenHome(); return true; }
    if (!S.profiles.length) return false; // יוצרים פרופיל קודם, ואז נמסור
    if (S.profiles.length === 1) { addAssignment(S.profiles[0], sp); S.inbox = null; S.current = S.profiles[0].id; save(); screenHome(); return true; }
    hideBuddy();
    const el = screen(`<div class="hero"><div class="logo">📬</div><h1>התקבל מבחן!</h1><p>${U.esc(assignTitle(sp))} · ${sp.count} שאלות</p><p>למי המבחן?</p></div>
      <div class="grid profiles">${S.profiles.map(p => `<button class="card profile" data-id="${p.id}">${avatarHTML(p, 'big')}<div class="pname">${U.esc(p.name)}</div></button>`).join('')}</div>`);
    on('.profile[data-id]', (e, b) => {
      addAssignment(S.profiles.find(p => p.id === b.dataset.id), sp); S.inbox = null; S.current = b.dataset.id; save(); screenHome();
    }, el);
    return true;
  }

  // הילד/ה שההורה בחר/ה במסך הראשי של Home School
  let PARENT_KID = null;
  function shownKids() {
    // השם והדמות מגיעים מ־Home School, כדי שהדוח יתאים למה שהילד/ה בחר/ה שם
    const kids = HS.load().kids;
    S.profiles.forEach(p => { const k = kids.find(x => x.id === p.id); if (k) Object.assign(p, { name: k.name, gender: k.gender, avatar: k.avatar }); });
    return S.profiles.filter(p => !PARENT_KID || p.id === PARENT_KID);
  }
  function screenParents() {
    S.current = null; save(); hideBuddy();
    const date = ts => new Date(ts).toLocaleDateString('he-IL');
    const kids = shownKids();
    const el = screen(`
      <div class="crumbs"><button class="link" id="back">‹ חזרה לאזור ההורים</button> › חשבון</div>
      <h2 class="title">🧮 חשבון${kids.length === 1 ? ' · ' + U.esc(kids[0].name) : ''}</h2>
      ${kids.length ? '' : '<p class="center muted">עוד לא שיחק/ה בחשבון. הדוח יופיע אחרי המשחק הראשון.</p>'}
      ${kids.map(p => `<div class="panel">
        <h3>${avatarHTML(p, 'mini')} ${U.esc(p.name)} · ⭐ ${p.stars || 0}</h3>
        ${parentReport(p)}
        ${PARENT_KID ? '' : `<button class="btn small danger" data-del="${p.id}">🗑️ מחיקת שחקן</button>`}
      </div>`).join('')}
      ${kids.length ? builderSection() : ''}
      ${receivedSection()}
      <div class="panel">
        <h3>⚙️ הגדרות תרגול</h3>
        <label class="setting"><input type="checkbox" id="cap100" ${S.cap100 !== false ? 'checked' : ''}> תרגילים עם מספרים עד 100 בלבד</label>
        <p class="muted small">כשמסומן, התרגילים והמבחנים לא עוברים את 100. בכפל במאונך יופיעו רק תרגילים שהתוצאה שלהם עד 100, והחלקים "תלת-ספרתי × חד-ספרתי" ו"דו-ספרתי × דו-ספרתי" יחכו עד שתבטלו את הסימון. במבנה עשרוני (עשיריות, מאיות, אלפיות) אין הגבלה.</p>
      </div>
      ${PARENT_KID ? '' : `<div class="panel">
        <h3>📲 העברת התקדמות למכשיר אחר</h3>
        <p class="muted small">ההתקדמות נשמרת בדפדפן של המכשיר. כדי לעבור למכשיר אחר: צרו קוד, פתחו את המשחק במכשיר השני, היכנסו לאזור ההורים והדביקו.</p>
        <div class="row"><button class="btn" id="export">📤 יצירת קוד העברה</button><button class="btn" id="import">📥 טעינת קוד</button></div>
        <textarea id="code" class="input code" rows="3" placeholder="כאן יופיע / יודבק הקוד"></textarea>
      </div>
      <div class="panel">
        <h3>🔗 שיתוף המשחק</h3>
        <p class="muted small">שלחו את הקישור לילדים – המשחק עובד בכל דפדפן, במחשב, בטאבלט ובטלפון. אפשר גם "להוסיף למסך הבית" ולהשתמש בו כמו באפליקציה.</p>
        <div class="row"><button class="btn primary" id="share">🔗 שיתוף קישור</button></div>
      </div>`}`);
    on('#back', () => { location.href = '../#parents'; }, el);
    if (kids.length) bindBuilder(el);
    const cap = $('#cap100', el);
    if (cap) cap.addEventListener('change', () => { S.cap100 = cap.checked; save(); });
    on('[data-del]', (e, b) => {
      const p = S.profiles.find(x => x.id === b.dataset.del);
      if (confirm(`למחוק את ${p.name} וכל ההתקדמות?`)) { S.profiles = S.profiles.filter(x => x !== p); save(); screenParents(); }
    }, el);
    on('#export', () => {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, profiles: S.profiles }))));
      $('#code').value = code; $('#code').select();
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(() => alert('הקוד הועתק ✔'), () => alert('סמנו את הקוד והעתיקו אותו ידנית'));
    }, el);
    on('#import', () => {
      try {
        const d = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim()))));
        if (!d || !Array.isArray(d.profiles)) throw new Error('bad');
        if (!confirm(`לטעון ${d.profiles.length} שחקנים? שחקנים עם אותו מזהה יוחלפו.`)) return;
        d.profiles.forEach(p => { S.profiles = S.profiles.filter(x => x.id !== p.id); S.profiles.push(p); });
        save(); alert('נטען בהצלחה ✔'); screenParents();
      } catch (e) { alert('הקוד לא תקין 🙁'); }
    }, el);
    on('#share', async () => {
      const url = location.href.split('#')[0];
      try {
        if (navigator.share) await navigator.share({ title: 'הרפתקאות החשבון', text: 'משחק חשבון לכיתה ה׳ 🧮', url });
        else { await navigator.clipboard.writeText(url); alert('הקישור הועתק:\n' + url); }
      } catch (e) { /* ignore */ }
    }, el);
  }

  // ---------------- אתחול ----------------
  function init() {
    $('#tb-home').addEventListener('click', () => { SFX.click(); screenHome(); });
    $('#tb-scratch').addEventListener('click', () => { SFX.click(); MG.scratch.toggle(); });
    $('#tb-calc').addEventListener('click', () => { SFX.click(); MG.calc.toggle(); });
    $('#tb-sound').addEventListener('click', () => { S.sound = !S.sound; save(); updateTopbar(); SFX.click(); });
    $('#tb-name').addEventListener('click', () => screenProfiles());
    $('#buddy .bubble').addEventListener('click', e => { e.stopPropagation(); e.currentTarget.classList.add('hide'); });
    $('#buddy').addEventListener('click', () => {
      if (!me()) return;
      say(U.pick([`${N()}, ${g('את', 'אתה')} ${g('מדהימה', 'מדהים')}! 💛`, 'טיפ: תמיד בודקים אם התשובה הגיונית ✅', 'זוכרים? פי = פעמים ✖️', 'אפשר ללחוץ עליי מתי שרוצים 😄', 'כל תרגול נותן כוכבים לחנות ⭐']), 'happy');
    });
    // Home School פותח את אזור ההורים של ילד/ה אחד/ת עם #parents=<id>
    const pm = location.hash.match(/^#parents(?:=([\w-]+))?$/);
    if (pm) {
      PARENT_KID = pm[1] || null;
      history.replaceState(null, '', location.href.split('#')[0]);
      HS.parentOk() ? screenParents() : screenParentsGate();
    }
    else if (handleIncoming()) { /* טופל */ }
    else {
      const kid = HS.current();
      if (!kid) return location.replace('../');
      const p = HS.link(S.profiles, kid, k => ({ name: k.name, gender: k.gender, avatar: k.avatar, stars: 0, owned: [], equipped: {}, topics: {}, created: Date.now() }));
      S.current = p.id; save();
      screenHome(true);
    }
    window.addEventListener('hashchange', handleIncoming);
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => { });
    }
  }
  document.addEventListener('DOMContentLoaded', init);

  // לבדיקות
  MG._debug = { get state() { return S; } };
})();
