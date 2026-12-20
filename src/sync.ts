import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, type User } from 'firebase/auth';
import { initializeFirestore, collection, doc, getDocs, getDoc, query, where, writeBatch, setDoc } from 'firebase/firestore';
import { firebaseConfig } from './firebase-config';
import { db, getSettings, ensureCards, type CardRow, type Note } from './db';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const fs = initializeFirestore(app, { ignoreUndefinedProperties: true });
let user: User | null = null;
let busy = false;
let timer: number | undefined;
let listeners: (() => void)[] = [];

export const ALLOWED = 'dennis.bienkowski@googlemail.com';
export function currentUser() { return user; }
export function onSyncChange(f: () => void) { listeners.push(f); }
const emit = () => listeners.forEach(f => f());

async function meta<T>(k: string, def: T): Promise<T> { return ((await db.meta.get(k))?.value as T) ?? def; }
async function setMeta(k: string, v: unknown) { await db.meta.put({ key: k, value: v }); }
export async function lastSync() { return meta<number>('sync:last', 0); }
export async function syncError() { return meta<string>('sync:err', ''); }

export function initSync() {
  getRedirectResult(auth).catch(async e => { await setMeta('sync:err', 'Login: ' + (e?.code ?? e)); emit(); });
  onAuthStateChanged(auth, async u => { try {
    user = u && u.email === ALLOWED ? u : null;
    if (u && !user) { await signOut(auth); alert('Dieses Konto ist für CooniLingo nicht freigeschaltet.'); }
    emit();
    if (user) await syncNow();
  } catch (e: any) { await setMeta('sync:err', String(e?.code ?? e)); emit(); } });
  window.addEventListener('online', () => syncNow());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow(); });
}

export async function login() {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ login_hint: ALLOWED, prompt: 'select_account' });
  try { await signInWithPopup(auth, p); }
  catch (e: any) { if (String(e?.code).includes('popup')) await signInWithRedirect(auth, p); else throw e; }
}
export async function logout() { await signOut(auth); emit(); }

export function scheduleSync() { clearTimeout(timer); timer = window.setTimeout(() => syncNow(), 2500); }

const ser = (c: CardRow) => ({ ...c, fsrs: { ...c.fsrs, due: +c.fsrs.due, last_review: c.fsrs.last_review ? +c.fsrs.last_review : null } });
const deser = (c: any): CardRow => ({ ...c, fsrs: { ...c.fsrs, due: new Date(c.fsrs.due), last_review: c.fsrs.last_review ? new Date(c.fsrs.last_review) : undefined } });

export async function syncNow() {
  if (!user || busy || !navigator.onLine) return;
  busy = true; emit();
  const base = `users/${user.uid}`;
  try {
    const lastPull = await meta<number>('sync:pull', 0);
    const started = Date.now();
    // holen
    const rc = await getDocs(query(collection(fs, base, 'cards'), where('updated', '>', lastPull)));
    for (const d of rc.docs) {
      const r = deser(d.data()); const l = await db.cards.get(r.id);
      if (!l || r.updated > l.updated) await db.cards.put(r);
    }
    const rr = await getDocs(query(collection(fs, base, 'reviews'), where('ts', '>', lastPull - 86400000)));
    for (const d of rr.docs) {
      const r: any = d.data();
      if (!(await db.reviews.where('rid').equals(r.rid).count())) await db.reviews.add({ ...r, synced: 1 });
    }
    const sd = await getDoc(doc(fs, base, 'meta', 'settings'));
    const ls = await getSettings();
    if (sd.exists() && (sd.data().updatedAt ?? 0) > (ls.updatedAt ?? 0)) await db.settings.put({ ...(sd.data() as any), id: 'main' });
    const nx = await getDocs(query(collection(fs, base, 'extras'), where('updated', '>', lastPull)));
    for (const d of nx.docs) await db.notes.update(d.id, { extraVariants: d.data().extraVariants });
    const rw = await getDocs(query(collection(fs, base, 'wishes'), where('updated', '>', lastPull)));
    for (const d of rw.docs) { const r: any = d.data(); const l = await db.wishes.get(r.id); if (!l || r.updated > l.updated) await db.wishes.put(r); }
    const rm = await getDocs(query(collection(fs, base, 'mined'), where('customUpdated', '>', lastPull)));
    for (const d of rm.docs) { const r = d.data() as Note; const l = await db.notes.get(r.id); if (!l || (r.customUpdated ?? 0) > (l.customUpdated ?? 0)) { await db.notes.put(r); await ensureCards(r); } }
    const rd = await getDocs(query(collection(fs, base, 'reads'), where('ts', '>', lastPull)));
    for (const d of rd.docs) await db.reads.put(d.data() as any);
    // senden
    const lastPush = await meta<number>('sync:push', 0);
    const ops: [string, any][] = [];
    for (const c of await db.cards.where('updated').above(lastPush).toArray()) ops.push([`${base}/cards/${c.id}`, ser(c)]);
    const pending = await db.reviews.where('synced').equals(0).toArray();
    for (const r of pending) { const { id, synced, ...x } = r as any; ops.push([`${base}/reviews/${r.rid}`, x]); }
    for (const p of await db.reports.where('synced').equals(0).toArray()) { const { id, synced, ...x } = p as any; ops.push([`${base}/reports/${p.rid}`, x]); }
    for (const n of await db.notes.filter(n => (n.extraUpdated ?? 0) > lastPush).toArray()) ops.push([`${base}/extras/${n.id}`, { extraVariants: n.extraVariants ?? [], updated: n.extraUpdated }]);
    for (const w of await db.wishes.where('updated').above(lastPush).toArray()) ops.push([`${base}/wishes/${w.id}`, w]);
    for (const n of await db.notes.where('customUpdated').above(lastPush).toArray()) ops.push([`${base}/mined/${n.id}`, n]);
    for (const r of await db.reads.filter(r => r.ts > lastPush).toArray()) ops.push([`${base}/reads/${r.id}`, r]);
    const s2 = await getSettings();
    if ((s2.updatedAt ?? 0) > lastPush) ops.push([`${base}/meta/settings`, s2]);
    for (let i = 0; i < ops.length; i += 400) {
      const b = writeBatch(fs);
      for (const [p, v] of ops.slice(i, i + 400)) b.set(doc(fs, p), v);
      await b.commit();
    }
    await db.reviews.where('synced').equals(0).modify({ synced: 1 });
    await db.reports.where('synced').equals(0).modify({ synced: 1 });
    await setMeta('sync:pull', started - 60000);
    await setMeta('sync:push', started);
    await setMeta('sync:last', Date.now());
    await setMeta('sync:err', '');
  } catch (e: any) {
    await setMeta('sync:err', String(e?.code ?? e?.message ?? e));
  } finally { busy = false; emit(); }
}
export function isBusy() { return busy; }
export async function ping() { if (user) await setDoc(doc(fs, `users/${user.uid}/meta/ping`), { ts: Date.now() }); }
