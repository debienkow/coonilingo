/*! CooniLingo v0.3 (20.12.2026) */
import './style.css';
import { State } from 'ts-fsrs';
import { db, syncPacks, getSettings, saveSettings, exportAll, importAll, uid, type CardRow, type Note, type Settings } from './db';
import { buildQueue, counts, answer, fach, FACH_NAMEN, previewIntervals, reviewsToday, nextLearning, human, Rating } from './sched';
import { check, applyShorthand, type CheckRes } from './check';
import { speak, canSpeak } from './tts';
import { initSync, onSyncChange, currentUser, login, logout, syncNow, lastSync, syncError, isBusy, scheduleSync } from './sync';
import { streakInfo, weekInfo, rank, heatmap, RANKS, MIN_PORTION } from './stats';
import { probesByLevel, notesOfLevel, markKnown } from './placement';
import { undoLast, canUndo } from './sched';
import type { Lang } from './content/types';

const app = document.getElementById('app')!;
const LANG: Record<Lang, { name: string; flag: string }> = { es: { name: 'Spanisch', flag: '🇪🇸' }, en: { name: 'Englisch', flag: '🇺🇸' } };
const BUILD = __BUILD__;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const LOGO = `${import.meta.env.BASE_URL}coonie.svg`;
const TYPE_LABEL: Record<string, string> = { rule: 'Grammatik', cloze: 'Lücke', produce: 'Übersetzen', recognize: 'Verstehen', dictation: 'Diktat', speak: 'Sprechen' };
const SR: any = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;

// Installieren
let installEvt: any = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (!location.hash || location.hash === '#') home(); });
const standalone = () => matchMedia('(display-mode: standalone)').matches;

// Navigation
function go(view: string, arg?: string) { location.hash = arg ? `${view}/${arg}` : view; }
window.addEventListener('hashchange', route);
let learning = false;
async function route() {
  const [v, a] = location.hash.slice(1).split('/');
  learning = v === 'lernen';
  if (v === 'lernen' && (a === 'es' || a === 'en')) return learn(a);
  if (v === 'kasten') return kasten();
  if (v === 'einstufung' && (a === 'es' || a === 'en')) return placement(a);
  if (v === 'einstellungen') return settingsView();
  return home();
}
onSyncChange(() => { if (!learning) route(); });

async function syncLine() {
  const u = currentUser();
  if (!u) return `<button class="cloud off" id="login">☁️ Anmelden, um geräteübergreifend zu lernen</button>`;
  const err = await syncError(); const ls = await lastSync();
  const t = ls ? new Date(ls).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : '–';
  return `<button class="cloud ${err ? 'err' : ''}" id="sync">${isBusy() ? '⏳ synchronisiere …' : err ? '⚠️ Sync-Fehler – tippen für neuen Versuch' : `☁️ synchronisiert ${t}`}</button>`;
}
function bindSync() {
  document.getElementById('login')?.addEventListener('click', () => login().catch(e => toast('Anmeldung fehlgeschlagen: ' + (e?.code ?? e))));
  document.getElementById('sync')?.addEventListener('click', () => syncNow());
}

// Start
async function home() {
  const s = await getSettings();
  const st = await streakInfo();
  const wk = await weekInfo(s.weeklyDays);
  let tiles = '';
  for (const l of ['es', 'en'] as Lang[]) {
    const c = await counts(l); const done = await reviewsToday(l); const goal = s[l].dailyGoal;
    const pct = Math.min(100, Math.round(done / goal * 100)); const r = await rank(l);
    tiles += `<button class="tile ${s[l].active ? '' : 'paused'}" data-lang="${l}">
      <div class="tile-head"><span class="flag">${LANG[l].flag}</span><b>${LANG[l].name}</b>${s[l].active ? '' : '<span class="pill">pausiert</span>'}<span class="rank">${r.icon} ${r.name}</span></div>
      <div class="tile-nums"><span><b>${c.due}</b> fällig</span><span><b>${c.fresh}</b> neu</span></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="tile-foot"><span>${done} / ${goal} heute</span><span>${r.next ? `noch ${r.next.left} sichere bis ${r.next.name}` : 'höchster Rang'}</span></div></button>`;
  }
  const dots = wk.days.map((d, i) => `<span class="dot ${d.ok ? 'ok' : d.future ? 'fut' : ''}" title="${'MDMDFSS'[i]}">${'MDMDFSS'[i]}</span>`).join('');
  const streakTxt = st.n ? `🔥 ${st.n} ${st.n === 1 ? 'Tag' : 'Tage'}${st.todayDone ? '' : ' · heute noch offen'}` : 'Schön, dass du da bist.';
  app.innerHTML = `
    <header class="top"><img src="${LOGO}" alt="Coonie" class="logo"><div><h1>CooniLingo</h1><p class="sub">${streakTxt}${st.freezes ? ` · 🛡️ ${st.freezes}` : ''}</p></div></header>
    <main class="stack">
      <div class="week"><span class="muted small">Woche ${wk.done}/${wk.target}</span>${dots}</div>
      ${tiles}
      ${await placementHint()}
      <div class="row"><button class="ghost" id="toKasten">🗃️ Karteikasten</button><button class="ghost" id="toSet">⚙️ Einstellungen</button></div>
      ${await syncLine()}
      ${installEvt && !standalone() ? '<button class="primary" id="install">📲 CooniLingo installieren</button>' : ''}
    </main>`;
  app.querySelectorAll<HTMLButtonElement>('.tile').forEach(b => b.onclick = () => go('lernen', b.dataset.lang));
  document.getElementById('toKasten')!.onclick = () => go('kasten');
  document.getElementById('toSet')!.onclick = () => go('einstellungen');
  app.querySelectorAll<HTMLButtonElement>('[data-place]').forEach(b => b.onclick = () => go('einstufung', b.dataset.place));
  document.getElementById('install')?.addEventListener('click', async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; home(); });
  bindSync();
}

// Lernen
async function learn(lang: Lang) {
  const s = await getSettings();
  let queue = await buildQueue(lang);
  let done = 0;
  const next = async () => {
    queue = await buildQueue(lang);
    if (!queue.length) return finished();
    const card = queue[0];
    const note = (await db.notes.get(card.noteId))!;
    if (card.type === 'rule') return ruleCard(card, note);
    if (card.fsrs.state === State.New && card.type === 'cloze' && note.kind !== 'drill') intro(card, note); else ask(card, note);
  };
  const finished = async () => {
    const nl = await nextLearning(lang);
    const st = await streakInfo();
    app.innerHTML = `<div class="done"><img src="${LOGO}" class="logo big stamp" alt=""><h2>${done ? 'Stark gemacht!' : 'Alles erledigt'}</h2>
      <p>${done ? `${done} ${done === 1 ? 'Karte' : 'Karten'} in dieser Runde.` : 'Gerade ist nichts fällig.'}</p>
      ${st.todayDone ? `<p>🔥 ${st.n} ${st.n === 1 ? 'Tag' : 'Tage'} in Folge</p>` : `<p class="muted">Noch ${MIN_PORTION} Karten heute für deinen Streak.</p>`}
      ${nl ? `<p class="muted">Nächster Lernschritt in ${human(nl - Date.now())}.</p>` : ''}
      <button class="primary" id="home">Zur Übersicht</button></div>`;
    if (done) confetti();
    document.getElementById('home')!.onclick = () => go('');
  };

  const shell = (card: CardRow, body: string) => `
    <div class="learn"><div class="lhead"><button class="icon" id="back" aria-label="Zurück">←</button>
      <span class="ltitle">${LANG[lang].flag} ${TYPE_LABEL[card.type]}</span>
      <span class="pill">Fach ${fach(card)}</span><span class="muted">${queue.length}</span></div>
      <article class="card">${body}</article></div>`;
  const audioBtns = () => canSpeak() ? `<div class="audio"><button class="icon" id="say" aria-label="Vorlesen">🔊</button><button class="icon" id="slow" aria-label="Langsam vorlesen">🐢</button></div>` : '';
  const bindCommon = (note: Note) => {
    document.getElementById('back')!.onclick = () => go('');
    document.getElementById('say')?.addEventListener('click', () => speak(note.text, lang));
    document.getElementById('slow')?.addEventListener('click', () => speak(note.text, lang, true));
  };

  const intro = (card: CardRow, note: Note) => {
    app.innerHTML = shell(card, `<div class="row-tags"><span class="badge">Neu</span>${note.level ? `<span class="pill">${note.level}</span>` : ''}<span class="pill">${esc(note.topic)}</span></div>
      <p class="target">${esc(note.text)}</p><p class="de">${esc(note.de)}</p>
      ${note.hint ? `<p class="hint">💡 ${esc(note.hint)}</p>` : ''}
      ${audioBtns()}<button class="primary wide" id="go">Abfragen</button>`);
    bindCommon(note);
    if (canSpeak()) speak(note.text, lang);
    const b = document.getElementById('go')!; b.onclick = () => ask(card, note); b.focus();
  };

  const ruleCard = (card: CardRow, note: Note) => {
    const isNew = card.fsrs.state === State.New;
    const show = (revealed: boolean) => {
      const iv = previewIntervals(card, s.retention);
      app.innerHTML = shell(card, `<div class="row-tags">${isNew ? '<span class="badge">Neu</span>' : ''}<span class="pill">${note.level ?? ''}</span><span class="pill">${esc(note.topic)}</span></div>
        <p class="target">${esc(note.text)}</p>
        ${revealed ? `<div class="rule">${md(note.de)}</div>` : '<p class="muted">Erst selbst überlegen, dann aufdecken.</p>'}
        ${!revealed ? '<button class="primary wide" id="rev">Erklärung zeigen</button>'
          : isNew ? '<button class="primary wide" id="ok">Verstanden – üben</button>'
          : `<div class="rates">${[[Rating.Again, 'Nochmal', 'again'], [Rating.Hard, 'Schwer', 'hard'], [Rating.Good, 'Gut', 'good'], [Rating.Easy, 'Leicht', 'easy']].map(([g, t, c]) => `<button class="rate ${c}" data-g="${g}"><b>${t}</b><small>${iv[g as number]}</small></button>`).join('')}</div>`}`);
      document.getElementById('back')!.onclick = () => go('');
      document.getElementById('rev')?.addEventListener('click', () => show(true));
      document.getElementById('ok')?.addEventListener('click', async () => { await answer(card, Rating.Good as any, {}); done++; next(); });
      app.querySelectorAll<HTMLButtonElement>('.rate').forEach(b => b.onclick = async () => { await answer(card, +b.dataset.g! as any, {}); done++; next(); });
    };
    show(isNew);
  };

  const expected = (card: CardRow, note: Note) => card.type === 'cloze' ? [note.cloze, ...(note.clozeVariants ?? [])] : [note.text, ...(note.variants ?? []), ...(note.extraVariants ?? [])];

  const ask = (card: CardRow, note: Note) => {
    const t0 = Date.now();
    let usedHint = false;
    let prompt = '';
    if (card.type === 'cloze') {
      const i = note.text.indexOf(note.cloze);
      prompt = `<p class="target">${esc(note.text.slice(0, i))}<span class="gap">${'_'.repeat(Math.max(4, note.cloze.length))}</span>${note.cue ? `<span class="cue">${esc(note.cue)}</span>` : ''}${esc(note.text.slice(i + note.cloze.length))}</p><p class="de">${esc(note.de)}</p>`;
    } else if (card.type === 'produce' || card.type === 'speak') {
      prompt = `<p class="de big">${esc(note.de)}</p>`;
    } else if (card.type === 'dictation') {
      prompt = `<p class="muted">Hör zu und schreib den Satz auf.</p>${audioBtns()}`;
    } else {
      prompt = `<p class="target">${esc(note.text)}</p>${audioBtns()}`;
    }
    const accents = lang === 'es' ? `<div class="accents">${['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'].map(c => `<button tabindex="-1" data-c="${c}">${c}</button>`).join('')}<button tabindex="-1" data-shift="1">⇧</button></div>` : '';
    let inputRow = '';
    if (card.type === 'recognize') inputRow = `<textarea id="ans" rows="2" placeholder="Auf Deutsch (optional, nur für dich)" lang="de"></textarea><button class="primary wide" id="chk">Lösung zeigen</button>`;
    else if (card.type === 'speak') inputRow = `<button class="mic" id="mic">🎙️<span>Antippen und auf ${LANG[lang].name} sagen</span></button><p class="heard muted" id="heard"></p>
      <textarea id="ans" rows="2" placeholder="… oder tippen" lang="${lang}" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>${accents}<button class="primary wide" id="chk">Prüfen</button>`;
    else inputRow = `<textarea id="ans" rows="${card.type === 'cloze' ? 1 : 3}" placeholder="${card.type === 'cloze' ? 'Lücke füllen' : 'Ganzen Satz schreiben'}" lang="${lang}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>
         ${accents}<div class="row"><button class="ghost" id="hint">💡 Tipp</button><button class="primary" id="chk">Prüfen</button></div><p class="hintline" id="hintline"></p>`;
    app.innerHTML = shell(card, prompt + inputRow);
    bindCommon(note);
    if ((card.type === 'recognize' || card.type === 'dictation') && canSpeak()) speak(note.text, lang);
    const ta = document.getElementById('ans') as HTMLTextAreaElement;
    if (card.type !== 'speak') ta.focus();
    let upper = false;
    app.querySelectorAll<HTMLButtonElement>('.accents button').forEach(b => {
      b.onpointerdown = e => e.preventDefault();
      b.onclick = () => {
        if (b.dataset.shift) { upper = !upper; b.classList.toggle('on', upper); app.querySelectorAll<HTMLButtonElement>('.accents [data-c]').forEach(x => x.textContent = upper ? x.dataset.c!.toUpperCase() : x.dataset.c!); return; }
        insert(ta, upper ? b.dataset.c!.toUpperCase() : b.dataset.c!);
      };
    });
    if (lang === 'es' && s.shorthand) ta.addEventListener('input', () => {
      const p = ta.selectionStart; const r = applyShorthand(ta.value.slice(0, p));
      if (r !== null) { ta.value = r + ta.value.slice(p); ta.selectionStart = ta.selectionEnd = r.length; }
    });
    // Tipp: Anfangsbuchstaben
    document.getElementById('hint')?.addEventListener('click', () => {
      usedHint = true;
      const target = card.type === 'cloze' ? note.cloze : note.text;
      document.getElementById('hintline')!.textContent = target.split(' ').map(w => w.replace(/^([¿¡]?.)(.*?)([.,!?]?)$/u, (_, a, b, c) => a + '·'.repeat(b.length) + c)).join(' ');
    });
    // Sprechen
    let heard: string[] = [];
    document.getElementById('mic')?.addEventListener('click', () => {
      const rec = new SR(); rec.lang = lang === 'es' ? 'es-ES' : 'en-US'; rec.maxAlternatives = 5; rec.interimResults = false;
      const btn = document.getElementById('mic')!; btn.classList.add('on');
      rec.onresult = (e: any) => { heard = Array.from(e.results[0]).map((a: any) => a.transcript); document.getElementById('heard')!.textContent = `Verstanden: „${heard[0]}“`; ta.value = heard[0]; };
      rec.onerror = (e: any) => toast('Mikrofon: ' + e.error);
      rec.onend = () => btn.classList.remove('on');
      rec.start();
    });
    const submit = () => {
      const val = ta.value.trim();
      if (card.type === 'recognize') return result(card, note, null, val, Date.now() - t0, false);
      if (!val) { ta.classList.add('shake'); setTimeout(() => ta.classList.remove('shake'), 400); return; }
      const cands = expected(card, note);
      let best = check(val, cands, lang, s.strictPunct);
      for (const h of heard.slice(1)) { const r = check(h, cands, lang, s.strictPunct); if (r.verdict === 'correct' || (r.verdict === 'almost' && best.verdict === 'wrong')) { best = r; } }
      result(card, note, best, val, Date.now() - t0, usedHint);
    };
    document.getElementById('chk')!.onclick = submit;
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } });
  };

  const result = (card: CardRow, note: Note, res: CheckRes | null, val: string, ms: number, hint: boolean) => {
    const iv = previewIntervals(card, s.retention);
    let sug = !res ? 0 : res.verdict === 'correct' ? Rating.Good : res.verdict === 'almost' ? Rating.Hard : Rating.Again;
    if (hint && sug === Rating.Good) sug = Rating.Hard;
    if (card.type === 'speak' && res?.verdict === 'almost') sug = Rating.Good;
    const label = !res ? '' : res.verdict === 'correct' ? `<div class="verdict ok">✓ Richtig${hint ? ' (mit Tipp)' : ''}</div>` : res.verdict === 'almost' ? '<div class="verdict almost">≈ Fast richtig</div>' : '<div class="verdict bad">✗ Noch nicht</div>';
    const diff = res && res.verdict !== 'correct' ? `<p class="diff">${res.tokens.map(t => t.kind === 'missing' ? `<span class="t missing">${esc(t.expected!)}</span>` : `<span class="t ${t.kind}">${esc(t.word)}</span>`).join(' ')}</p>` : '';
    const full = card.type === 'cloze' ? esc(note.text).replace(esc(note.cloze), `<mark>${esc(note.cloze)}</mark>`) : esc(note.text);
    const btn = (g: number, t: string, cls: string) => `<button class="rate ${cls} ${g === sug ? 'sug' : ''}" data-g="${g}"><b>${t}</b><small>${iv[g]}</small></button>`;
    const body = `${label}${diff}${res?.notes.length ? `<p class="notes">${res.notes.map(esc).join(' · ')}</p>` : ''}
      ${card.type === 'recognize'
        ? `<p class="target">${esc(note.text)}</p>${val ? `<p class="mine">Deine Version: ${esc(val)}</p>` : ''}<p class="de big">${esc(note.de)}</p>`
        : `<p class="target">${card.type === 'cloze' ? full : `<mark>${full}</mark>`}</p><p class="de">${esc(note.de)}</p>`}
      ${res && res.verdict !== 'correct' && res.best !== note.text && res.best !== note.cloze ? `<p class="muted">Passende Lösung: ${esc(res.best)}</p>` : ''}
      ${note.hint ? `<p class="hint">💡 ${esc(note.hint)}</p>` : ''}
      ${audioBtns()}
      <div class="rates">${btn(Rating.Again, 'Nochmal', 'again')}${btn(Rating.Hard, 'Schwer', 'hard')}${btn(Rating.Good, 'Gut', 'good')}${btn(Rating.Easy, 'Leicht', 'easy')}</div>
      <div class="row small">${res && res.verdict !== 'correct' && card.type !== 'cloze' ? '<button class="ghost" id="mine">Meine Antwort war richtig</button>' : ''}<button class="ghost" id="report">Melden</button></div>
      <div class="report" id="repbox" hidden><p class="muted small">Was stimmt nicht?</p>
        <div class="row small"><button class="ghost" data-k="unnatürlich">Klingt unnatürlich</button><button class="ghost" data-k="übersetzung">Übersetzung falsch</button><button class="ghost" data-k="sonstiges">Sonstiges</button></div>
        <textarea id="reptext" rows="2" placeholder="Notiz (optional)"></textarea></div>`;
    app.innerHTML = shell(card, body);
    bindCommon(note);
    if (canSpeak() && card.type !== 'recognize') speak(note.text, lang);
    const rate = async (g: number) => { buzz(g === Rating.Again ? [30, 40, 30] : 15); await answer(card, g as any, { auto: res?.verdict, answer: val, ms, hint }); done++; undoToast(async () => { await undoLast(); done--; next(); }); next(); };
    app.querySelectorAll<HTMLButtonElement>('.rate').forEach(b => b.onclick = () => rate(+b.dataset.g!));
    (app.querySelector<HTMLButtonElement>('.rate.sug') ?? app.querySelector<HTMLButtonElement>('.rate.good'))?.focus();
    document.getElementById('mine')?.addEventListener('click', async () => {
      await db.notes.update(note.id, { extraVariants: [...(note.extraVariants ?? []), val], extraUpdated: Date.now() });
      await db.reports.add({ rid: uid(), synced: 0, noteId: note.id, kind: 'variante', text: val, ts: Date.now() });
      rate(Rating.Good);
    });
    document.getElementById('report')!.onclick = () => { document.getElementById('repbox')!.hidden = false; };
    app.querySelectorAll<HTMLButtonElement>('#repbox [data-k]').forEach(b => b.onclick = async () => {
      await db.reports.add({ rid: uid(), synced: 0, noteId: note.id, kind: b.dataset.k!, text: (document.getElementById('reptext') as HTMLTextAreaElement).value, ts: Date.now() });
      document.getElementById('repbox')!.hidden = true; toast('Gemeldet – danke!'); scheduleSync();
    });
  };

  if (!queue.length) return finished();
  next();
}

function insert(ta: HTMLTextAreaElement, c: string) {
  const a = ta.selectionStart, b = ta.selectionEnd;
  ta.value = ta.value.slice(0, a) + c + ta.value.slice(b);
  ta.selectionStart = ta.selectionEnd = a + c.length; ta.focus();
}
function toast(t: string) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d);
  setTimeout(() => d.remove(), 2600);
}
function md(t: string) {
  const lines = esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n');
  let out = '', inList = false;
  for (const l of lines) {
    if (l.startsWith('- ')) { if (!inList) { out += '<ul>'; inList = true; } out += `<li>${l.slice(2)}</li>`; }
    else { if (inList) { out += '</ul>'; inList = false; } if (l.trim()) out += `<p>${l}</p>`; }
  }
  return out + (inList ? '</ul>' : '');
}
function buzz(p: number | number[]) { try { navigator.vibrate?.(p); } catch { /* */ } }
function undoToast(fn: () => void) {
  document.querySelector('.toast.undo')?.remove();
  if (!canUndo()) return;
  const d = document.createElement('div'); d.className = 'toast undo'; d.innerHTML = 'Bewertet <button>Rückgängig</button>';
  d.querySelector('button')!.onclick = () => { d.remove(); fn(); };
  document.body.appendChild(d); setTimeout(() => d.remove(), 5000);
}

async function placementHint() {
  let out = '';
  for (const l of ['es', 'en'] as Lang[]) {
    const reviewed = await db.reviews.where('lang').equals(l).count();
    const done = (await db.meta.get('placed:' + l))?.value;
    if (!done && reviewed < 30) out += `<button class="ghost place" data-place="${l}">🧭 Einstufung ${LANG[l].name} (5–15 Min) – Stufe für Stufe, Bekanntes überspringen</button>`;
  }
  return out;
}

// Einstufung (Stufe für Stufe)
async function placement(lang: Lang) {
  const s = await getSettings();
  const stages = await probesByLevel(lang);
  if (!stages.length) { toast('Keine ungelernten Sätze mehr zum Einstufen.'); return go(''); }
  const total = stages.reduce((a, x) => a + x.probes.length, 0);
  const results: { level: string; share: number; known: string[]; all: boolean }[] = [];
  let st = 0, i = 0, count = 0;
  let cur: { id: string; ok: number }[] = [];
  const step = () => {
    const stage = stages[st];
    if (!stage) return summary();
    if (i >= stage.probes.length) return endStage();
    const { note } = stage.probes[i];
    const k = note.text.indexOf(note.cloze);
    app.innerHTML = `<div class="learn"><div class="lhead"><button class="icon" id="back">←</button><span class="ltitle">🧭 Einstufung ${LANG[lang].flag} · ${stage.level}</span><span class="muted">${count + 1}/${total}</span></div>
      <div class="bar"><i style="width:${Math.round(count / total * 100)}%"></i></div>
      <article class="card"><span class="pill">${esc(note.topic)}</span>
      <p class="target">${esc(note.text.slice(0, k))}<span class="gap">${'_'.repeat(Math.max(4, note.cloze.length))}</span>${note.cue ? `<span class="cue">${esc(note.cue)}</span>` : ''}${esc(note.text.slice(k + note.cloze.length))}</p><p class="de">${esc(note.de)}</p>
      <textarea id="ans" rows="1" placeholder="Lücke füllen – oder leer lassen" lang="${lang}" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
      <div class="row"><button class="ghost" id="skip">Weiß ich nicht</button><button class="primary" id="chk">Weiter</button></div>
      <p class="muted small" id="fb"></p></article></div>`;
    document.getElementById('back')!.onclick = () => go('');
    const ta = document.getElementById('ans') as HTMLTextAreaElement; ta.focus();
    if (lang === 'es' && s.shorthand) ta.addEventListener('input', () => {
      const p = ta.selectionStart; const r = applyShorthand(ta.value.slice(0, p));
      if (r !== null) { ta.value = r + ta.value.slice(p); ta.selectionStart = ta.selectionEnd = r.length; }
    });
    const next2 = (ok: number) => { cur.push({ id: note.id, ok }); i++; count++; step(); };
    const submit = () => {
      const v = ta.value.trim(); if (!v) return next2(0);
      const r = check(v, [note.cloze, ...(note.clozeVariants ?? [])], lang, false);
      const ok = r.verdict === 'correct' ? 2 : r.verdict === 'almost' ? 1 : 0;
      document.getElementById('fb')!.innerHTML = ok === 2 ? '✓' : `→ <b>${esc(note.cloze)}</b>`;
      setTimeout(() => next2(ok), ok === 2 ? 250 : 1100);
    };
    document.getElementById('chk')!.onclick = submit;
    document.getElementById('skip')!.onclick = () => next2(0);
    ta.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  };
  const endStage = async () => {
    const stage = stages[st];
    const share = cur.reduce((a, r) => a + r.ok, 0) / (cur.length * 2);
    const all = share >= .85;
    const known = all ? await notesOfLevel(lang, stage.level) : cur.filter(r => r.ok === 2).map(r => r.id);
    results.push({ level: stage.level, share, known, all });
    cur = []; i = 0; st++;
    if (share < .6) return summary();
    step();
  };
  const summary = async () => {
    const known = [...new Set(results.flatMap(r => r.known))];
    await markKnown(known);
    await db.meta.put({ key: 'placed:' + lang, value: Date.now() });
    scheduleSync();
    const sure = results.filter(r => r.all).map(r => r.level);
    const lvl = sure.length ? sure[sure.length - 1] : 'unter A1';
    app.innerHTML = `<div class="learn"><div class="lhead"><button class="icon" id="back">←</button><span class="ltitle">🧭 Ergebnis ${LANG[lang].flag}</span></div>
      <section class="box"><h2>Sicher bis: ${lvl}</h2>
      <ul class="reps">${results.map(r => `<li><b>${r.level}</b> <span class="muted">${Math.round(r.share * 100)} %${r.all ? ' · ganze Stufe übersprungen' : r.share < .6 ? ' · hier startest du' : ''}</span></li>`).join('')}</ul>
      <p><b>${known.length}</b> Karten kommen direkt in Fach 3. Neue Inhalte starten bei der ersten Stufe, die noch nicht sitzt.</p>
      <p class="muted small">Die App-Einstufung ersetzt keinen normierten Test – dafür eignen sich ${lang === 'es' ? 'DIALANG' : 'EF SET'} (siehe Projektplan).</p></section>
      <button class="primary" id="start">Jetzt lernen</button></div>`;
    document.getElementById('back')!.onclick = () => go('');
    document.getElementById('start')!.onclick = () => go('lernen', lang);
  };
  step();
}

function confetti() {
  const c = document.createElement('div'); c.className = 'confetti';
  c.innerHTML = Array.from({ length: 28 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .4}s;background:${['#B8862E', '#2F7D4F', '#2D6A9F', '#B4443B', '#D7A94B'][i % 5]}"></i>`).join('');
  document.body.appendChild(c); setTimeout(() => c.remove(), 2200);
}

// Karteikasten & Statistik
async function kasten() {
  let html = '';
  for (const l of ['es', 'en'] as Lang[]) {
    const cards = await db.cards.where('lang').equals(l).toArray();
    const active = cards.filter(c => c.unlocked && c.fsrs.state !== State.New);
    const n = [0, 0, 0, 0, 0, 0]; active.forEach(c => n[fach(c)]++);
    const max = Math.max(1, ...n); const r = await rank(l);
    html += `<section class="box"><h2>${LANG[l].flag} ${LANG[l].name} <span class="rank">${r.icon} ${r.name}</span></h2><div class="faecher">
      ${[1, 2, 3, 4, 5].map(f => `<div class="fach f${f}"><div class="stapel"><i style="height:${Math.round(n[f] / max * 100)}%"></i></div><b>${n[f]}</b><small>Fach ${f}</small><small class="muted">${FACH_NAMEN[f]}</small></div>`).join('')}
    </div>
    <div class="ranks">${RANKS.map((x, i) => `<span class="${i <= r.idx ? 'got' : ''}" title="${x[1]} ab ${x[0]} sicheren Karten">${x[2]}</span>`).join('')}</div>
    <p class="muted small">${r.sure} sichere Karten (Fach 4–5)${r.next ? ` · noch ${r.next.left} bis ${r.next.name}` : ''}<br>${cards.filter(c => c.fsrs.state === State.New && c.unlocked).length} neue Karten warten · ${cards.filter(c => !c.unlocked).length} Übungskarten noch gesperrt</p></section>`;
  }
  const hm = await heatmap(16);
  const lvl = (k: number) => k === 0 ? 0 : k < MIN_PORTION ? 1 : k < 20 ? 2 : k < 50 ? 3 : 4;
  const st = await streakInfo();
  html += `<section class="box"><h2>Lernkalender</h2><div class="heat">${hm.map(c => `<i class="h${lvl(c.n)}" title="${new Date(c.d).toLocaleDateString('de-DE')}: ${c.n}"></i>`).join('')}</div>
    <p class="muted small">🔥 ${st.n} ${st.n === 1 ? 'Tag' : 'Tage'} in Folge · 🛡️ ${st.freezes} Schutztag${st.freezes === 1 ? '' : 'e'} (je 7 Tage gibt es einen, max. 3; ein Tag zählt ab ${MIN_PORTION} Karten)</p></section>`;
  app.innerHTML = `<div class="learn"><div class="lhead"><button class="icon" id="back">←</button><span class="ltitle">Karteikasten</span></div>${html}
    <p class="muted small">Eine Karte rückt vor, wenn du sie richtig abrufst. In Fach 5 kommt sie nur noch selten – aber nie gar nicht mehr.</p></div>`;
  document.getElementById('back')!.onclick = () => go('');
}

// Einstellungen
async function settingsView() {
  const s = await getSettings();
  const reps = await db.reports.orderBy('ts').reverse().toArray();
  const notes = new Map((await db.notes.bulkGet(reps.map(r => r.noteId))).filter(Boolean).map(n => [n!.id, n!]));
  const u = currentUser();
  const langBlock = (l: Lang) => `<section class="box"><h2>${LANG[l].flag} ${LANG[l].name}</h2>
    <label class="sw"><input type="checkbox" data-k="${l}.active" ${s[l].active ? 'checked' : ''}> aktiv</label>
    <label>Neue Sätze pro Tag <input type="number" min="0" max="50" data-k="${l}.newPerDay" value="${s[l].newPerDay}"></label>
    <label>Tagesziel (Karten) <input type="number" min="5" max="300" data-k="${l}.dailyGoal" value="${s[l].dailyGoal}"></label></section>`;
  app.innerHTML = `<div class="learn"><div class="lhead"><button class="icon" id="back">←</button><span class="ltitle">Einstellungen</span></div>
    <section class="box"><h2>Konto & Synchronisierung</h2>
      ${u ? `<p>Angemeldet als <b>${esc(u.email ?? '')}</b></p>${await syncLine()}<button class="ghost" id="logout">Abmelden</button>` : await syncLine()}
    </section>
    ${langBlock('es')}${langBlock('en')}
    <section class="box"><h2>Lernen</h2>
      <label>Wochenziel (Lerntage) <input type="number" min="1" max="7" data-k="weeklyDays" value="${s.weeklyDays}"></label>
      <label class="sw"><input type="checkbox" data-k="speakCards" ${s.speakCards ? 'checked' : ''}> Sprechkarten (Mikrofon)</label>
      <label>Ziel-Abrufquote: <b id="retv">${Math.round(s.retention * 100)} %</b><input type="range" min="0.8" max="0.97" step="0.01" data-k="retention" value="${s.retention}"></label>
      <p class="muted small">Höher = öfter wiederholen, sicherer gemerkt. 90 % ist ein guter Standard.</p>
    </section>
    <section class="box"><h2>Eingabe & Prüfung</h2>
      <label class="sw"><input type="checkbox" data-k="shorthand" ${s.shorthand ? 'checked' : ''}> Kurzschreibweise (n~ → ñ, a' → á, ?? → ¿, !! → ¡)</label>
      <label class="sw"><input type="checkbox" data-k="strictPunct" ${s.strictPunct ? 'checked' : ''}> ¿ und ¡ streng prüfen</label>
    </section>
    <section class="box"><h2>Meldungen (${reps.filter(r => !r.done).length} offen)</h2>
      ${reps.length ? `<ul class="reps">${reps.slice(0, 30).map(r => `<li class="${r.done ? 'done' : ''}"><b>${esc(r.kind)}</b> · ${esc(notes.get(r.noteId)?.text ?? r.noteId)}${r.text ? `<br><span class="muted">${esc(r.text)}</span>` : ''}</li>`).join('')}</ul>` : '<p class="muted">Keine Meldungen.</p>'}
      <p class="muted small">Meldungen gehen wir gemeinsam in einer Claude-Session durch.</p>
    </section>
    <section class="box"><h2>Einstufung</h2><div class="row"><button class="ghost" data-place="es">🧭 Spanisch</button><button class="ghost" data-place="en">🧭 Englisch</button></div>
      <p class="muted small">Prüft ungelernte Sätze stichprobenartig und überspringt, was du schon kannst.</p></section>
    <section class="box"><h2>Daten</h2>
      <div class="row"><button class="ghost" id="exp">Sicherung exportieren</button><label class="ghost filebtn">Sicherung importieren<input type="file" accept="application/json" id="imp" hidden></label></div>
    </section>
    <p class="muted small center">Version ${BUILD}<br>Inhalte: eigene, geprüfte Sätze</p></div>`;
  document.getElementById('back')!.onclick = () => go('');
  document.getElementById('logout')?.addEventListener('click', () => logout());
  app.querySelectorAll<HTMLButtonElement>('[data-place]').forEach(b => b.onclick = () => go('einstufung', b.dataset.place));
  bindSync();
  app.querySelectorAll<HTMLInputElement>('[data-k]').forEach(inp => inp.onchange = async () => {
    const cur: any = await getSettings(); const [a, b] = inp.dataset.k!.split('.');
    const v = inp.type === 'checkbox' ? inp.checked : +inp.value;
    if (b) cur[a][b] = v; else cur[a] = v;
    if (a === 'retention') document.getElementById('retv')!.textContent = Math.round(+inp.value * 100) + ' %';
    await saveSettings(cur as Settings); scheduleSync();
  });
  document.getElementById('exp')!.onclick = async () => {
    const blob = new Blob([JSON.stringify(await exportAll())], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `CooniLingo-Sicherung-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  };
  (document.getElementById('imp') as HTMLInputElement).onchange = async e => {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    if (!confirm('Sicherung einspielen? Der aktuelle Lernstand wird damit überschrieben.')) return;
    await importAll(JSON.parse(await f.text())); toast('Sicherung eingespielt'); scheduleSync(); go('');
  };
}

(async () => { await syncPacks(); initSync(); route(); })();
