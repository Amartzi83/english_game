// Home School: one sign-in for every subject.
// The child signs in on the main page; each subject keeps its own progress for that child under the same id.
window.HS = (function () {
  const KEY = 'homeschool.v1', PARENT_KEY = 'homeschool.parent';
  const SUBJECT_KEYS = { english: 'english-game.v3', math: 'mathgame.v1' };
  const PARENT_MINUTES = 30;

  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.kids)) return d;
    } catch (e) {}
    return { kids: [], current: null };
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function current() { const d = load(); return d.kids.find(k => k.id === d.current) || null; }
  const norm = s => String(s || '').trim().toLowerCase();

  // The subject's own player for this child: same id, or an older player with the same name that no child claimed yet.
  function find(profiles, kid) {
    return profiles.find(p => p.id === kid.id) || profiles.find(p => !p.hs && norm(p.name) === norm(kid.name)) || null;
  }
  // Make sure the subject has a player for this child, and keep the name, gender and avatar in step with Home School.
  function link(profiles, kid, make) {
    let p = find(profiles, kid);
    if (p) p.id = kid.id;
    else { p = make(kid); p.id = kid.id; profiles.push(p); }
    p.hs = 1; p.name = kid.name; p.gender = kid.gender; p.avatar = kid.avatar;
    return p;
  }
  function setAvatar(id, avatar) {
    const d = load(), k = d.kids.find(x => x.id === id);
    if (k) { k.avatar = avatar; save(d); }
  }
  // After the parents' gate, the parents' screens of every subject open without asking again for a while (this tab only).
  function parentOk() {
    try { return Date.now() - (+sessionStorage.getItem(PARENT_KEY) || 0) < PARENT_MINUTES * 60000; } catch (e) { return false; }
  }
  function setParentOk() { try { sessionStorage.setItem(PARENT_KEY, String(Date.now())); } catch (e) {} }

  return { KEY, SUBJECT_KEYS, load, save, current, find, link, setAvatar, parentOk, setParentOk };
})();
