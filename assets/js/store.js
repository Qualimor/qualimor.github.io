// Accounts and saved records. Cloud (Firebase) when configured and signed in, this device otherwise.
import cfg from './firebase-config.js';

const V = '10.12.2', B = `https://www.gstatic.com/firebasejs/${V}/`;
export const configured = !!(cfg && cfg.apiKey && !String(cfg.apiKey).startsWith('PASTE'));
let A = null, F = null, auth = null, db = null, user = null;
const subs = [];
let ready;

export function onUser(cb) { subs.push(cb); if (ready) ready.then(() => cb(user)); }
export const currentUser = () => user;

export function init() {
  if (ready) return ready;
  ready = (async () => {
    if (!configured) return;
    try {
      const app = await import(B + 'firebase-app.js');
      A = await import(B + 'firebase-auth.js');
      F = await import(B + 'firebase-firestore.js');
      const a = app.initializeApp(cfg);
      auth = A.getAuth(a); db = F.getFirestore(a);
      await new Promise(res => { let first = true; A.onAuthStateChanged(auth, u => { user = u; subs.forEach(cb => cb(u)); if (first) { first = false; res(); } }); });
    } catch (e) { console.warn('Qualimor: cloud sign-in unavailable', e); A = null; }
  })();
  return ready;
}
export const cloudReady = () => !!A;

export async function signIn(email, pw) { await init(); return A.signInWithEmailAndPassword(auth, email, pw); }
export async function signUp(email, pw, name) { await init(); const c = await A.createUserWithEmailAndPassword(auth, email, pw); if (name) await A.updateProfile(c.user, { displayName: name }); subs.forEach(cb => cb(c.user)); return c; }
export async function signInGoogle() { await init(); return A.signInWithPopup(auth, new A.GoogleAuthProvider()); }
export async function resetPw(email) { await init(); return A.sendPasswordResetEmail(auth, email); }
export async function signOut() { await init(); return A.signOut(auth); }

/* records: {id, tool, title, state, updatedAt} */
const LK = 'qm:records';
const localAll = () => { try { return JSON.parse(localStorage.getItem(LK) || '[]'); } catch (e) { return []; } };
const localPut = list => { try { localStorage.setItem(LK, JSON.stringify(list)); return true; } catch (e) { return false; } };
const col = () => F.collection(db, 'users', user.uid, 'records');

export async function saveRecord(rec) {
  await init();
  rec.updatedAt = Date.now();
  if (user && A) {
    if (!rec.id || rec.id.startsWith('l_')) rec.id = F.doc(col()).id;
    await F.setDoc(F.doc(col(), rec.id), { tool: rec.tool, title: rec.title, state: JSON.stringify(rec.state), updatedAt: rec.updatedAt });
    return { where: 'cloud', id: rec.id };
  }
  if (!rec.id || !rec.id.startsWith('l_')) rec.id = 'l_' + Date.now().toString(36);
  const list = localAll().filter(r => r.id !== rec.id); list.unshift(rec);
  if (!localPut(list)) throw new Error('storage');
  return { where: 'local', id: rec.id };
}
export async function listRecords() {
  await init();
  const out = localAll().map(r => ({ ...r, where: 'local' }));
  if (user && A) {
    const snap = await F.getDocs(F.query(col(), F.orderBy('updatedAt', 'desc')));
    snap.forEach(d => { const x = d.data(); out.push({ id: d.id, tool: x.tool, title: x.title, updatedAt: x.updatedAt, where: 'cloud' }); });
  }
  return out.sort((a, b) => b.updatedAt - a.updatedAt);
}
export async function getRecord(id) {
  await init();
  if (id.startsWith('l_')) return localAll().find(r => r.id === id) || null;
  if (!(user && A)) return null;
  const d = await F.getDoc(F.doc(col(), id)); if (!d.exists()) return null;
  const x = d.data(); return { id, tool: x.tool, title: x.title, updatedAt: x.updatedAt, state: JSON.parse(x.state) };
}
export async function deleteRecord(id) {
  await init();
  if (id.startsWith('l_')) { localPut(localAll().filter(r => r.id !== id)); return; }
  if (user && A) await F.deleteDoc(F.doc(col(), id));
}
