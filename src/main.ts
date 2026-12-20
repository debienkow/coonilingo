/*! CooniLingo v0.6 (20.12.2026) */
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './style.css';
import { State } from 'ts-fsrs';
import { db, syncPacks, getSettings, saveSettings, exportAll, importAll, uid, addMined, type CardRow, type Note, type Settings, type Wish } from './db';
import { TEXTE } from './content/texte';
import { STORIES, targetsOf } from './content/geschichten';
import { buildQueue, counts, answer, fach, FACH_NAMEN, previewIntervals, reviewsToday, nextLearning, human, Rating, undoLast, canUndo, parkNote, deprioNote, setWeights, storyStates, nextStory } from './sched';
import { check, applyShorthand, type CheckRes } from './check';
import { speak, canSpeak } from './tts';
import { initSync, onSyncChange, currentUser, login, logout, syncNow, lastSync, syncError, isBusy, scheduleSync } from './sync';
import { streakInfo, weekInfo, rank, heatmap, RANKS, MIN_PORTION, xpInfo, weakTopics, weakCards } from './stats';
import { probesByLevel, notesOfLevel, markKnown } from './placement';
import type { Lang, Story } from './content/types';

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
  learning = v === 'lernen' || v === 'einstufung' || v === 'fehler' || (v === 'lesen' && !!a);
  document.body.classList.toggle('focus', learning);
  if (v === 'lernen' && (a === 'es' || a === 'en')) return learn(a);
  if (v === 'fehler' && (a === 'es' || a === 'en')) return learn(a, true);
  if (v === 'sammeln') return sammeln();
  if (v === 'lesen') return a ? reader(a) : lesen();
  if (v === 'einstufung' && (a === 'es' || a === 'en')) return placement(a);
  if (v === 'kasten') return kasten();
  if (v === 'einstellungen') return settingsView();
  return home();
}
onSyncChange(() => { if (!learning) route(); });

function nav(active: string) {
  const item = (v: string, icon: string, label: string) => `<a href="#${v}" class="${active === v ? 'on' : ''}"><span>${icon}</span>${label}</a>`;
  return `<nav class="tabbar">${item('', '🏠', 'Heute')}${item('lesen', '📖', 'Lesen')}${item('sammeln', '📝', 'Sammeln')}${item('kasten', '🗃️', 'Kasten')}${item('einstellungen', '⚙️', 'Mehr')}</nav>`;
}

async function syncLine() {
  const u = currentUser();
  if (!u) return `<button class="cloud off" id="login">☁️ Mit Google anmelden – Lernstand auf allen Geräten</button>`;
  const err = await syncError(); const ls = await lastSync();
  const t = ls ? new Date(ls).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : '–';
  return `<button class="cloud ${err ? 'err' : ''}" id="sync">${isBusy() ? '⏳ Synchronisiere …' : err ? '⚠️ Sync fehlgeschlagen – tippen zum Wiederholen' : `☁️ Synchronisiert um ${t}`}</button>`;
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
  const xp = await xpInfo();
  let decks = '';
  for (const l of ['es', 'en'] as Lang[]) {
    const c = await counts(l); const done = await reviewsToday(l); const goal = s[l].dailyGoal;
    const pct = Math.min(100, Math.round(done / goal * 100)); const r = await rank(l);
    const ns = s[l].active ? await nextStory(l) : { next: undefined, backlog: 0 };
    const storyFirst = !!ns.next && c.due + c.fresh === 0;
    decks += `<button class="deck ${l} ${s[l].active ? '' : 'paused'}" data-lang="${l}">
      <div class="deck-top"><span class="flag">${LANG[l].flag}</span><span class="deck-name">${LANG[l].name}</span><span class="rank">${r.icon} ${r.name}</span></div>
      <div class="deck-nums"><div><b>${c.due}</b><small>fällig</small></div><div><b>${c.fresh}</b><small>neu</small></div><div class="go">${c.due + c.fresh ? 'Lernen' : storyFirst ? 'Lesen' : s[l].active ? 'Fertig ✓' : 'Pausiert'}</div></div>
      <div class="meter"><i style="width:${pct}%"></i></div>
      <div class="deck-foot"><span>${done} von ${goal} Karten heute</span><span>${r.next ? `${r.next.left} bis ${r.next.name}` : 'Höchster Rang'}</span></div></button>`;
    if (ns.next && ns.backlog < s[l].newPerDay) decks += storyCard(ns.next.story, ns.next.locked, storyFirst);
  }
  const dots = wk.days.map((d, i) => `<i class="${d.ok ? 'ok' : d.future ? 'fut' : ''}">${'MDMDFSS'[i]}</i>`).join('');
  app.innerHTML = `
    <header class="hero">
      <div class="avatar" style="--p:${xp.pct}"><img src="${LOGO}" alt="Coonie"><span class="lvl">${xp.level}</span></div>
      <div class="hero-txt"><h1>CooniLingo</h1>
        <div class="xpbar"><i style="width:${Math.round(xp.pct * 100)}%"></i></div>
        <p class="sub">Level ${xp.level} · ${xp.into}/${xp.need} XP · heute +${xp.today}</p></div>
      <div class="flame ${st.todayDone ? 'lit' : ''}"><b>${st.n}</b><small>🔥${st.freezes ? ` 🛡️${st.freezes}` : ''}</small></div>
    </header>
    <main class="page">
      <div class="week"><span>Diese Woche ${wk.done}/${wk.target}</span><div class="dots">${dots}</div></div>
      ${decks}
      ${await placementHint()}
      ${await syncLine()}
      ${installEvt && !standalone() ? '<button class="btn primary" id="install">📲 CooniLingo installieren</button>' : ''}
    </main>${nav('')}`;
  app.querySelectorAll<HTMLButtonElement>('.deck').forEach(b => b.onclick = () => { const sc = app.querySelector<HTMLElement>(`.storycard.first[data-lang="${b.dataset.lang}"]`); sc ? go('lesen', sc.dataset.story) : go('lernen', b.dataset.lang); });
  app.querySelectorAll<HTMLButtonElement>('.storycard').forEach(b => b.onclick = () => go('lesen', b.dataset.story));
  app.querySelectorAll<HTMLButtonElement>('[data-place]').forEach(b => b.onclick = () => go('einstufung', b.dataset.place));
  document.getElementById('install')?.addEventListener('click', async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; home(); });
  bindSync();
}

function storyCard(st: Story, n: number, first: boolean) {
  return `<button class="storycard ${st.lang} ${first ? 'first' : ''}" data-story="${st.id}" data-lang="${st.lang}"><span class="sc-icon">📖</span><span class="sc-txt"><small>${first ? 'Neue Karten gibt es mit der nächsten Geschichte' : 'Nächste Geschichte'}</small><b>${esc(st.title)}</b><span class="muted">${st.level} · ${esc(st.de)} · ${n} ${n === 1 ? 'Karte' : 'Karten'}</span></span></button>`;
}

async function placementHint() {
  let out = '';
  for (const l of ['es', 'en'] as Lang[]) {
    const reviewed = await db.reviews.where('lang').equals(l).count();
    const done = (await db.meta.get('placed:' + l))?.value;
    if (!done && reviewed < 30) out += `<button class="hintcard" data-place="${l}"><b>🧭 Einstufung ${LANG[l].name}</b><span>5–15 Minuten. Stufe für Stufe ab A1 – was du schon kannst, überspringst du.</span></button>`;
  }
  return out;
}

// Lernen
async function learn(lang: Lang, fehler = false) {
  const s = await getSettings();
  setWeights(s.fsrsW);
  const custom = fehler ? await weakCards(lang) : null;
  let queue = custom ?? await buildQueue(lang);
  const startLen = Math.max(1, queue.length);
  let done = 0, xpRound = 0;
  const doneIds = new Set<string>();
  const next = async () => {
    if (custom) { const ids = custom.map(c => c.id); queue = (await db.cards.bulkGet(ids)).filter((c: CardRow | undefined): c is CardRow => !!c && !doneIds.has(c.id)); }
    else queue = await buildQueue(lang);
    if (!queue.length) return finished();
    const card = queue[0];
    const note = (await db.notes.get(card.noteId))!;
    if (card.type === 'rule') return ruleCard(card, note);
    if (card.fsrs.state === State.New && card.type === 'cloze' && note.kind !== 'drill') intro(card, note); else ask(card, note);
  };
  const finished = async () => {
    const nl = await nextLearning(lang);
    const ns = await nextStory(lang);
    const st = await streakInfo();
    const xp = await xpInfo();
    app.innerHTML = `<div class="done"><img src="${LOGO}" class="logo-big stamp" alt="">
      <h2>${done ? (custom ? 'Fehlerrunde geschafft' : 'Runde geschafft') : 'Alles erledigt'}</h2>
      <p>${done ? `${done} ${done === 1 ? 'Karte' : 'Karten'} · <b class="gold">+${xpRound} XP</b>` : 'Gerade ist nichts fällig.'}</p>
      <div class="xpbar wide"><i style="width:${Math.round(xp.pct * 100)}%"></i></div><p class="muted">Level ${xp.level} · noch ${xp.need - xp.into} XP bis Level ${xp.level + 1}</p>
      ${st.todayDone ? `<p>🔥 ${st.n} ${st.n === 1 ? 'Tag' : 'Tage'} in Folge</p>` : `<p class="muted">Noch ${MIN_PORTION} Karten heute für deinen Streak.</p>`}
      ${nl ? `<p class="muted">Nächster Lernschritt in ${human(nl - Date.now())}.</p>` : ''}
      ${ns.next && !custom ? storyCard(ns.next.story, ns.next.locked, false) : ''}
      <button class="btn ${ns.next && !custom ? 'ghost' : 'primary'}" id="home">Zurück zur Übersicht</button></div>`;
    app.querySelector<HTMLButtonElement>('.storycard')?.addEventListener('click', e => go('lesen', (e.currentTarget as HTMLElement).dataset.story));
    if (done) confetti();
    document.getElementById('home')!.onclick = () => go('');
  };

  const shell = (card: CardRow, body: string, foot = '') => `
    <div class="learn ${lang}"><div class="lhead"><button class="icon" id="back" aria-label="Lernen beenden">✕</button>
      <div class="progress"><i style="width:${Math.min(100, Math.round(done / (done + queue.length || startLen) * 100))}%"></i></div>
      <button class="icon" id="menu" aria-label="Kartenoptionen">⋯</button></div>
      <article class="icard"><header><span>${LANG[lang].flag} ${TYPE_LABEL[card.type]}</span><span class="fach">Fach ${fach(card)}</span></header>
      <div class="lines">${body}</div></article>${foot}
      <div class="menu" id="menubox" hidden>
        <button data-m="later">⏭️ Hinten anstellen<small>Kommt nach allen anderen verfügbaren Karten</small></button>
        <button data-m="park">🪑 Auf die Wartebank<small>Pausiert, bis du ihn im Karteikasten zurückholst</small></button>
        <button data-m="report">🚩 Fehler melden<small>Satz oder Übersetzung stimmt nicht</small></button>
      </div></div>`;
  const audioBtns = () => canSpeak() ? `<div class="audio"><button class="chip" id="say">🔊 Anhören</button><button class="chip" id="slow">🐢 Langsam</button></div>` : '';
  const bindCommon = (card: CardRow, note: Note) => {
    document.getElementById('back')!.onclick = () => go('');
    document.getElementById('say')?.addEventListener('click', () => speak(note.text, lang));
    document.getElementById('slow')?.addEventListener('click', () => speak(note.text, lang, true));
    const box = document.getElementById('menubox')!;
    document.getElementById('menu')!.onclick = () => { box.hidden = !box.hidden; };
    box.querySelectorAll<HTMLButtonElement>('[data-m]').forEach(b => b.onclick = async () => {
      box.hidden = true;
      if (b.dataset.m === 'later') { await deprioNote(card.noteId); toast('Hinten angestellt'); next(); }
      if (b.dataset.m === 'park') { await parkNote(card.noteId, true); toast('Auf der Wartebank – zurückholen im Karteikasten'); next(); }
      if (b.dataset.m === 'report') reportSheet(note);
    });
  };

  const intro = (card: CardRow, note: Note) => {
    app.innerHTML = shell(card, `<div class="tags"><span class="tag new">Neu</span>${note.level ? `<span class="tag">${note.level}</span>` : ''}<span class="tag">${esc(note.topic)}</span></div>
      <p class="target">${esc(note.text)}</p><p class="de">${esc(note.de)}</p>
      ${note.hint ? `<p class="hint">💡 ${esc(note.hint)}</p>` : ''}${audioBtns()}`,
      `<div class="actions"><button class="btn primary" id="go">Abfragen</button></div>`);
    bindCommon(card, note);
    if (canSpeak()) speak(note.text, lang);
    const b = document.getElementById('go')!; b.onclick = () => ask(card, note); b.focus();
  };

  const ruleCard = (card: CardRow, note: Note) => {
    const isNew = card.fsrs.state === State.New;
    const show = (revealed: boolean) => {
      const iv = previewIntervals(card, s.retention);
      app.innerHTML = shell(card, `<div class="tags">${isNew ? '<span class="tag new">Neu</span>' : ''}<span class="tag">${note.level ?? ''}</span><span class="tag">${esc(note.topic)}</span></div>
        <p class="target">${esc(note.text)}</p>
        ${revealed ? `<div class="rule">${md(note.de)}</div>` : '<p class="muted">Erst selbst überlegen, dann aufdecken.</p>'}`,
        `<div class="actions">${!revealed ? '<button class="btn primary" id="rev">Erklärung zeigen</button>'
          : isNew ? '<button class="btn primary" id="ok">Verstanden – üben</button>'
          : `<div class="rates">${rateBtns(iv, 0)}</div>`}</div>`);
      bindCommon(card, note);
      document.getElementById('rev')?.addEventListener('click', () => show(true));
      document.getElementById('ok')?.addEventListener('click', () => rateAndGo(card, Rating.Good, {}));
      app.querySelectorAll<HTMLButtonElement>('.rate').forEach(b => b.onclick = () => rateAndGo(card, +b.dataset.g!, {}));
    };
    show(isNew);
  };

  const rateBtns = (iv: Record<number, string>, sug: number) => ([[Rating.Again, 'Nochmal', 'again'], [Rating.Hard, 'Schwer', 'hard'], [Rating.Good, 'Gut', 'good'], [Rating.Easy, 'Leicht', 'easy']] as [number, string, string][])
    .map(([g, t, c]) => `<button class="rate ${c} ${g === sug ? 'sug' : ''}" data-g="${g}"><b>${t}</b><small>${iv[g]}</small></button>`).join('');

  const rateAndGo = async (card: CardRow, g: number, info: any) => {
    buzz(g === Rating.Again ? [30, 40, 30] : 15);
    const r = await answer(card, g as any, info);
    doneIds.add(card.id);
    done++; xpRound += r.xp; floatXp(r.xp);
    undoToast(async () => { await undoLast(); done--; xpRound -= r.xp; next(); });
    next();
  };

  const expected = (card: CardRow, note: Note) => card.type === 'cloze' ? [note.cloze, ...(note.clozeVariants ?? [])] : [note.text, ...(note.variants ?? []), ...(note.extraVariants ?? [])];

  const ask = (card: CardRow, note: Note) => {
    const t0 = Date.now();
    let usedHint = false;
    let prompt = '';
    if (card.type === 'cloze') {
      const i = note.text.indexOf(note.cloze);
      prompt = `<p class="target">${esc(note.text.slice(0, i))}<span class="gap">${'\u00a0'.repeat(Math.max(6, note.cloze.length + 2))}</span>${note.cue ? `<span class="cue">${esc(note.cue)}</span>` : ''}${esc(note.text.slice(i + note.cloze.length))}</p><p class="de">${esc(note.de)}</p>`;
    } else if (card.type === 'produce' || card.type === 'speak') {
      prompt = `<p class="ask">Wie sagst du das auf ${LANG[lang].name}?</p><p class="target">${esc(note.de)}</p>`;
    } else if (card.type === 'dictation') {
      prompt = `<p class="ask">Hör zu und schreib den Satz auf.</p>${audioBtns()}`;
    } else {
      prompt = `<p class="ask">Was bedeutet das?</p><p class="target">${esc(note.text)}</p>${audioBtns()}`;
    }
    const accents = lang === 'es' ? `<div class="accents">${['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'].map(c => `<button tabindex="-1" data-c="${c}">${c}</button>`).join('')}<button tabindex="-1" data-shift="1" aria-label="Großbuchstaben">⇧</button></div>` : '';
    let field = '', actions = '';
    if (card.type === 'recognize') {
      field = `<textarea id="ans" rows="2" placeholder="Deine Übersetzung (optional)" lang="de"></textarea>`;
      actions = `<button class="btn primary" id="chk">Lösung zeigen</button>`;
    } else if (card.type === 'speak') {
      field = `<button class="mic" id="mic">🎙️<span>Antippen und laut sagen</span></button><p class="heard" id="heard"></p>
        <textarea id="ans" rows="2" placeholder="… oder tippen" lang="${lang}" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>`;
      actions = `${accents}<button class="btn primary" id="chk">Prüfen</button>`;
    } else {
      field = `<textarea id="ans" rows="${card.type === 'cloze' ? 1 : 3}" placeholder="${card.type === 'cloze' ? 'Lücke füllen' : 'Ganzen Satz schreiben'}" lang="${lang}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea><p class="hintline" id="hintline"></p>`;
      actions = `${accents}<div class="row"><button class="btn ghost" id="hint">💡 Tipp</button><button class="btn primary" id="chk">Prüfen</button></div>`;
    }
    app.innerHTML = shell(card, prompt + field, `<div class="actions">${actions}</div>`);
    bindCommon(card, note);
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
    document.getElementById('hint')?.addEventListener('click', () => {
      usedHint = true;
      const target = card.type === 'cloze' ? note.cloze : note.text;
      document.getElementById('hintline')!.textContent = target.split(' ').map(w => w.replace(/^([¿¡]?.)(.*?)([.,!?]?)$/u, (_, a, b, c) => a + '·'.repeat(b.length) + c)).join(' ');
    });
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
      for (const h of heard.slice(1)) { const r = check(h, cands, lang, s.strictPunct); if (r.verdict === 'correct' || (r.verdict === 'almost' && best.verdict === 'wrong')) best = r; }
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
    const v = res?.verdict ?? 'self';
    const title = { correct: hint ? 'Richtig – mit Tipp' : 'Richtig!', almost: 'Fast richtig', wrong: 'Noch nicht', self: 'Wie gut wusstest du es?' }[v];
    const diff = res && res.verdict !== 'correct' ? `<p class="diff">${res.tokens.map(t => t.kind === 'missing' ? `<span class="t missing">${esc(t.expected!)}</span>` : `<span class="t ${t.kind}">${esc(t.word)}</span>`).join(' ')}</p>` : '';
    const full = card.type === 'cloze' ? esc(note.text).replace(esc(note.cloze), `<mark>${esc(note.cloze)}</mark>`) : `<mark>${esc(note.text)}</mark>`;
    const body = card.type === 'recognize'
      ? `<p class="target">${esc(note.text)}</p>${val ? `<p class="mine">Deine Version: ${esc(val)}</p>` : ''}<p class="target de-strong">${esc(note.de)}</p>`
      : `${diff}<p class="target">${full}</p><p class="de">${esc(note.de)}</p>${res && res.verdict !== 'correct' && res.best !== note.text && res.best !== note.cloze ? `<p class="muted">Passende Lösung: ${esc(res.best)}</p>` : ''}`;
    app.innerHTML = shell(card, body + (note.hint ? `<p class="hint">💡 ${esc(note.hint)}</p>` : '') + audioBtns(),
      `<div class="sheet ${v}"><div class="sheet-head"><b>${title}</b>${res?.notes.length ? `<small>${res.notes.map(esc).join(' · ')}</small>` : ''}</div>
        <div class="rates">${rateBtns(iv, sug)}</div>
        ${res && res.verdict !== 'correct' && card.type !== 'cloze' ? '<button class="linkbtn" id="mine">Meine Antwort war auch richtig</button>' : ''}</div>`);
    bindCommon(card, note);
    if (canSpeak() && card.type !== 'recognize') speak(note.text, lang);
    app.querySelectorAll<HTMLButtonElement>('.rate').forEach(b => b.onclick = () => rateAndGo(card, +b.dataset.g!, { auto: res?.verdict, answer: val, ms, hint }));
    (app.querySelector<HTMLButtonElement>('.rate.sug') ?? app.querySelector<HTMLButtonElement>('.rate.good'))?.focus();
    document.getElementById('mine')?.addEventListener('click', async () => {
      await db.notes.update(note.id, { extraVariants: [...(note.extraVariants ?? []), val], extraUpdated: Date.now() });
      await db.reports.add({ rid: uid(), synced: 0, noteId: note.id, kind: 'variante', text: val, ts: Date.now() });
      rateAndGo(card, Rating.Good, { auto: res?.verdict, answer: val, ms, hint });
    });
  };

  if (!queue.length) return finished();
  next();
}

function reportSheet(note: Note) {
  const d = document.createElement('div'); d.className = 'overlay';
  d.innerHTML = `<div class="dialog"><h3>Was stimmt an diesem Satz nicht?</h3><p class="muted">${esc(note.text)}</p>
    <div class="stack"><button class="btn ghost" data-k="unnatürlich">Klingt unnatürlich</button><button class="btn ghost" data-k="übersetzung">Übersetzung falsch</button><button class="btn ghost" data-k="sonstiges">Etwas anderes</button></div>
    <textarea id="reptext" rows="2" placeholder="Notiz (optional)"></textarea><button class="linkbtn" id="cancel">Abbrechen</button></div>`;
  document.body.appendChild(d);
  d.querySelector<HTMLButtonElement>('#cancel')!.onclick = () => d.remove();
  d.querySelectorAll<HTMLButtonElement>('[data-k]').forEach(b => b.onclick = async () => {
    await db.reports.add({ rid: uid(), synced: 0, noteId: note.id, kind: b.dataset.k!, text: (d.querySelector('#reptext') as HTMLTextAreaElement).value, ts: Date.now() });
    d.remove(); toast('Gemeldet – danke'); scheduleSync();
  });
}

function insert(ta: HTMLTextAreaElement, c: string) {
  const a = ta.selectionStart, b = ta.selectionEnd;
  ta.value = ta.value.slice(0, a) + c + ta.value.slice(b);
  ta.selectionStart = ta.selectionEnd = a + c.length; ta.focus();
}
function toast(t: string) {
  document.querySelector('.toast')?.remove();
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d);
  setTimeout(() => d.remove(), 2600);
}
function floatXp(n: number) {
  const d = document.createElement('div'); d.className = 'xpfloat'; d.textContent = `+${n} XP`; document.body.appendChild(d);
  setTimeout(() => d.remove(), 1100);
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
  document.querySelector('.toast')?.remove();
  if (!canUndo()) return;
  const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = 'Bewertet <button>Rückgängig</button>';
  d.querySelector('button')!.onclick = () => { d.remove(); fn(); };
  document.body.appendChild(d); setTimeout(() => d.remove(), 5000);
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('div'); c.className = 'confetti';
  c.innerHTML = Array.from({ length: 28 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .4}s;background:${['#C8962E', '#22336B', '#E0574F', '#3E8E66', '#7FA2D6'][i % 5]}"></i>`).join('');
  document.body.appendChild(c); setTimeout(() => c.remove(), 2200);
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
    app.innerHTML = `<div class="learn ${lang}"><div class="lhead"><button class="icon" id="back" aria-label="Einstufung beenden">✕</button>
      <div class="progress"><i style="width:${Math.round(count / total * 100)}%"></i></div><span class="tag">${stage.level}</span></div>
      <article class="icard"><header><span>🧭 Einstufung ${LANG[lang].flag}</span><span class="fach">${count + 1}/${total}</span></header><div class="lines">
      <p class="target">${esc(note.text.slice(0, k))}<span class="gap">${'\u00a0'.repeat(Math.max(6, note.cloze.length + 2))}</span>${note.cue ? `<span class="cue">${esc(note.cue)}</span>` : ''}${esc(note.text.slice(k + note.cloze.length))}</p><p class="de">${esc(note.de)}</p>
      <textarea id="ans" rows="1" placeholder="Lücke füllen" lang="${lang}" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
      <p class="hintline" id="fb"></p></div></article>
      <div class="actions"><div class="row"><button class="btn ghost" id="skip">Weiß ich nicht</button><button class="btn primary" id="chk">Weiter</button></div></div></div>`;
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
      document.getElementById('fb')!.innerHTML = ok === 2 ? '✓' : `Lösung: <b>${esc(note.cloze)}</b>`;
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
    app.innerHTML = `<div class="page solo"><div class="lhead"><button class="icon" id="back" aria-label="Zurück">✕</button><h2>Ergebnis ${LANG[lang].flag}</h2></div>
      <section class="panel"><p class="big">Sicher bis <b>${lvl}</b></p>
      <ul class="levels">${results.map(r => `<li><b>${r.level}</b><div class="meter"><i style="width:${Math.round(r.share * 100)}%"></i></div><span>${r.all ? 'übersprungen' : r.share < .6 ? 'hier startest du' : `${Math.round(r.share * 100)} %`}</span></li>`).join('')}</ul>
      <p>${known.length} Karten liegen jetzt direkt in Fach 3. Neue Inhalte beginnen bei der ersten Stufe, die noch nicht sitzt.</p>
      <p class="muted small">Für eine normierte Einstufung eignet sich ${lang === 'es' ? 'DIALANG' : 'EF SET'}.</p></section>
      <button class="btn primary" id="start">Jetzt lernen</button></div>`;
    document.getElementById('back')!.onclick = () => go('');
    document.getElementById('start')!.onclick = () => go('lernen', lang);
  };
  step();
}

// Karteikasten & Statistik
async function kasten() {
  let html = '';
  for (const l of ['es', 'en'] as Lang[]) {
    const cards = await db.cards.where('lang').equals(l).toArray();
    const active = cards.filter(c => c.unlocked && !c.parked && c.fsrs.state !== State.New);
    const n = [0, 0, 0, 0, 0, 0]; active.forEach(c => n[fach(c)]++);
    const max = Math.max(1, ...n); const r = await rank(l);
    html += `<section class="panel"><div class="panel-head"><h2>${LANG[l].flag} ${LANG[l].name}</h2><span class="rank">${r.icon} ${r.name}</span></div>
    <div class="box5">${[1, 2, 3, 4, 5].map(f => `<div class="slot f${f}"><div class="stack-v"><i style="height:${Math.round(n[f] / max * 100)}%"></i></div><b>${n[f]}</b><small>${FACH_NAMEN[f]}</small></div>`).join('')}</div>
    <div class="ranks">${RANKS.map((x, i) => `<span class="${i <= r.idx ? 'got' : ''}" title="${x[1]} ab ${x[0]} sicheren Karten">${x[2]}</span>`).join('')}</div>
    ${await weakPanel(l)}
    <p class="muted small">${r.sure} sichere Karten in Fach 4–5${r.next ? `, noch ${r.next.left} bis ${r.next.name}` : ''}. ${cards.filter(c => c.fsrs.state === State.New && c.unlocked && !c.parked).length} neue Karten warten.</p></section>`;
  }
  const parked = await db.cards.filter(c => !!c.parked && (c.type === 'cloze' || c.type === 'rule')).toArray();
  const pnotes = (await db.notes.bulkGet(parked.map(c => c.noteId))).filter(Boolean) as Note[];
  html += `<section class="panel"><h2>🪑 Wartebank</h2>${pnotes.length
    ? `<ul class="bench">${pnotes.map(n => `<li><span>${LANG[n.lang].flag} ${esc(n.text)}</span><button class="chip" data-unpark="${n.id}">Zurückholen</button></li>`).join('')}</ul>`
    : '<p class="muted">Leer. Über ⋯ auf einer Karte kannst du Sätze hierher schieben, die gerade nicht wichtig für dich sind.</p>'}</section>`;
  const hm = await heatmap(16);
  const lvl = (k: number) => k === 0 ? 0 : k < MIN_PORTION ? 1 : k < 20 ? 2 : k < 50 ? 3 : 4;
  const st = await streakInfo(); const xp = await xpInfo();
  html += `<section class="panel"><h2>Lernkalender</h2><div class="heat">${hm.map(c => `<i class="h${lvl(c.n)}" title="${new Date(c.d).toLocaleDateString('de-DE')}: ${c.n}"></i>`).join('')}</div>
    <div class="stats"><div><b>${xp.total}</b><small>XP gesamt</small></div><div><b>${st.n}</b><small>Tage in Folge</small></div><div><b>${st.freezes}</b><small>Schutztage</small></div></div>
    <p class="muted small">Ein Tag zählt ab ${MIN_PORTION} Karten. Für je 7 Tage am Stück gibt es einen Schutztag (höchstens 3).</p></section>`;
  app.innerHTML = `<header class="pagehead"><h1>Karteikasten</h1></header><main class="page">${html}</main>${nav('kasten')}`;
  app.querySelectorAll<HTMLButtonElement>('[data-fehler]').forEach(b => b.onclick = () => go('fehler', b.dataset.fehler));
  app.querySelectorAll<HTMLButtonElement>('[data-unpark]').forEach(b => b.onclick = async () => { await parkNote(b.dataset.unpark!, false); toast('Zurückgeholt'); kasten(); });
}

async function weakPanel(l: Lang) {
  const w = await weakTopics(l);
  if (!w.length) return '';
  return `<div class="weak"><b>Schwachstellen</b>${w.map((t: { topic: string; rate: number }) => `<div class="weak-row"><span>${esc(t.topic)}</span><div class="meter"><i style="width:${Math.round(t.rate * 100)}%"></i></div><small>${Math.round(t.rate * 100)} %</small></div>`).join('')}
    <button class="btn ghost" data-fehler="${l}">🎯 Fehlerrunde starten</button></div>`;
}

// Sammelbox
async function sammeln() {
  const all = (await db.wishes.orderBy('ts').reverse().toArray()).filter(w => !w.deleted);
  const open = all.filter(w => w.status === 'offen'), doneW = all.filter(w => w.status === 'umgesetzt');
  const KIND: Record<Wish['kind'], [string, string]> = { satz: ['Satz', 'z. B. „Kann ich mit Karte zahlen?“'], situation: ['Situation', 'z. B. „Ich möchte mit dem Bus fahren.“'], frage: ['Frage', 'z. B. „Wie sage ich, dass mir etwas nicht schmeckt?“'] };
  const li = (w: Wish) => `<li><span><span class="tag">${KIND[w.kind][0]}</span> ${esc(w.text)}<small class="muted">${w.langs.map(l => LANG[l].flag).join(' ')}${w.note ? ' · ' + esc(w.note) : ''}</small></span>${w.status === 'offen' ? `<button class="icon" data-del="${w.id}" aria-label="Löschen">✕</button>` : '<span class="ok">✓</span>'}</li>`;
  app.innerHTML = `<header class="pagehead"><h1>Sammeln</h1><p class="sub">Notiere, was du im Alltag sagen oder verstehen möchtest. Claude macht daraus geprüfte Karten.</p></header>
    <main class="page">
      <section class="panel">
        <div class="seg">${(Object.keys(KIND) as Wish['kind'][]).map((k, i) => `<label><input type="radio" name="kind" value="${k}" ${i === 0 ? 'checked' : ''}><span>${KIND[k][0]}</span></label>`).join('')}</div>
        <textarea id="wtext" rows="2" placeholder="${KIND.satz[1]}" lang="de"></textarea>
        <input id="wnote" class="field" placeholder="Notiz für Claude (optional), z. B. „eher locker“">
        <div class="langs"><label><input type="checkbox" value="es" checked> 🇪🇸 Spanisch</label><label><input type="checkbox" value="en"> 🇺🇸 Englisch</label></div>
        <button class="btn primary" id="wsave">Speichern</button>
      </section>
      <section class="panel"><div class="panel-head"><h2>Offen (${open.length})</h2>${open.length ? '<button class="chip" id="wcopy">Für Claude kopieren</button>' : ''}</div>
        ${open.length ? `<ul class="bench">${open.map(li).join('')}</ul>` : '<p class="muted">Noch nichts gesammelt.</p>'}
        <p class="muted small">Wenn genug zusammengekommen ist, sag Claude einfach „Sammelbox abarbeiten“. Fertige Einträge werden hier automatisch abgehakt.</p></section>
      ${doneW.length ? `<section class="panel"><h2>Umgesetzt (${doneW.length})</h2><ul class="bench">${doneW.slice(0, 40).map(li).join('')}</ul></section>` : ''}
    </main>${nav('sammeln')}`;
  const ta = document.getElementById('wtext') as HTMLTextAreaElement;
  app.querySelectorAll<HTMLInputElement>('input[name=kind]').forEach(r => r.onchange = () => { ta.placeholder = KIND[r.value as Wish['kind']][1]; });
  document.getElementById('wsave')!.onclick = async () => {
    const text = ta.value.trim(); if (!text) { ta.classList.add('shake'); setTimeout(() => ta.classList.remove('shake'), 400); return; }
    const kind = (app.querySelector<HTMLInputElement>('input[name=kind]:checked')!.value) as Wish['kind'];
    const langs = [...app.querySelectorAll<HTMLInputElement>('.langs input:checked')].map(i => i.value as Lang);
    const note = (document.getElementById('wnote') as HTMLInputElement).value.trim();
    await db.wishes.put({ id: uid().slice(0, 10), text, kind, langs: langs.length ? langs : ['es'], note: note || undefined, ts: Date.now(), updated: Date.now(), status: 'offen' });
    scheduleSync(); toast('Gespeichert'); sammeln();
  };
  app.querySelectorAll<HTMLButtonElement>('[data-del]').forEach(b => b.onclick = async () => { await db.wishes.update(b.dataset.del!, { deleted: true, updated: Date.now() }); scheduleSync(); sammeln(); });
  document.getElementById('wcopy')?.addEventListener('click', async () => {
    const txt = 'CooniLingo – Sammelbox\n' + open.map(w => `- [${w.id}] (${KIND[w.kind][0]}; ${w.langs.join('+')}) ${w.text}${w.note ? ` – Notiz: ${w.note}` : ''}`).join('\n');
    try { await navigator.clipboard.writeText(txt); toast('Kopiert'); } catch { toast('Kopieren nicht möglich'); }
  });
}

// Lesen
async function lesen() {
  const read = new Set((await db.reads.toArray()).map(r => r.id));
  const block = async (l: Lang) => {
    const sts = await storyStates(l);
    const nextId = sts.find(x => !x.read && x.locked > 0)?.story.id;
    const items = sts.map(x => `<li class="${x.story.id === nextId ? 'next' : ''}"><a href="#lesen/${x.story.id}"><span class="tag">${x.story.level}</span><span class="st"><b>${esc(x.story.title)}</b><small class="muted">${esc(x.story.de)}</small></span>${x.read ? `<span class="ok">✓</span>` : x.locked ? `<small class="cnt">${x.locked} neu</small>` : '<small class="muted">bekannt</small>'}</a></li>`).join('');
    const extra = TEXTE.filter(t => t.lang === l).map(t => `<li><a href="#lesen/${t.id}"><span class="tag">${t.level}</span><span class="st"><b>${esc(t.title)}</b><small class="muted">${t.sentences.length} Sätze</small></span>${read.has(t.id) ? '<span class="ok">✓</span>' : ''}</a></li>`).join('');
    return `<section class="panel"><h2>${LANG[l].flag} ${LANG[l].name} – Geschichten</h2><ul class="texts stories">${items}</ul>
      <details class="more"><summary>Weitere Lesetexte</summary><ul class="texts">${extra}</ul></details></section>`;
  };
  app.innerHTML = `<header class="pagehead"><h1>Lesen</h1><p class="sub">Neue Sätze und Grammatik lernst du zuerst in einer Geschichte kennen. Wenn du sie gelesen hast, kommen ihre Karten in deinen Kasten.</p></header>
    <main class="page">${await block('es')}${await block('en')}</main>${nav('lesen')}`;
  app.querySelector('.stories li.next')?.scrollIntoView({ block: 'center' });
}

const stripW = (w: string) => w.toLowerCase().replace(/[¿¡.,;:!?—–…«»"“”()]/g, '');
type RLine = { src: string; show: string; de: string; target?: string };

async function reader(id: string) {
  const story = STORIES.find(x => x.id === id);
  const t = TEXTE.find(x => x.id === id);
  if (!story && !t) return go('lesen');
  const lang = (story ?? t)!.lang;
  const level = (story ?? t)!.level;
  const words = (story ?? t)!.words;
  let lines: RLine[];
  if (story) {
    const ns = new Map((await db.notes.bulkGet(targetsOf(story))).filter(Boolean).map(n => [n!.id, n!]));
    lines = story.lines.map(l => {
      if (typeof l !== 'string') return { src: l[0], show: lang === 'en' ? l[0].replace(/"(?=[^\s])/g, '“').replace(/"/g, '”') : l[0], de: l[1] };
      const n = ns.get(l.slice(1)); const txt = n?.text ?? '';
      const show = l[0] === '=' ? txt : lang === 'es' ? '—' + txt : `“${txt}”`;
      return { src: txt, show, de: n?.de ?? '', target: l.slice(1) };
    });
  } else lines = t!.sentences.map(([src, de]) => ({ src, show: src, de }));
  const was = await db.reads.get(id);
  const sts = story ? (await storyStates(lang)).find(x => x.story.id === id) : undefined;
  const unlock = sts?.locked ?? 0;
  const rules = story?.grammar ? (await db.notes.bulkGet(story.grammar)).filter(Boolean) : [];
  const tok = (w: string) => `<span class="w">${esc(w)}</span>`;
  const withDe = (sent: string, i: number, hl: boolean) => {
    const ws = sent.trim().split(/\s+/); const last = ws.pop()!;
    const wrap = (h: string) => hl ? `<span class="hl">${h}</span>` : h;
    return `${ws.length ? wrap(ws.map(tok).join(' ') + ' ') : ''}<span class="nw">${wrap(tok(last))} <button class="mini" data-de="${i}" aria-label="Übersetzung zeigen">DE</button></span>`;
  };
  app.innerHTML = `<div class="learn ${lang}"><div class="lhead"><button class="icon" id="back" aria-label="Zurück">✕</button><h2>${esc(story?.title ?? t!.title)}</h2><span class="tag">${level}</span></div>
    <article class="icard"><header><span>${LANG[lang].flag} ${story ? 'Geschichte' : 'Lesetext'}</span>${canSpeak() ? '<button class="chip" id="all">🔊 Vorlesen</button>' : ''}</header>
    ${story ? `<p class="muted small story-hint">Markierte Sätze kommen nach dem Lesen als Karten in deinen Kasten. Tippe auf ein Wort für die Bedeutung, auf „DE“ für die Übersetzung.</p>` : ''}
    <div class="lines reading">${lines.map((x, i) => `<p class="sent ${x.target ? 'target' : ''}" data-i="${i}">${withDe(x.show, i, !!x.target)}</p><p class="de" id="de${i}" hidden>${esc(x.de)}</p>`).join('')}</div></article>
    ${rules.map(r => `<article class="icard gram"><header><span>📐 Grammatik in dieser Geschichte</span></header><h3>${esc(r!.text)}</h3><div class="rule">${md(r!.de)}</div></article>`).join('')}
    <div class="actions"><button class="btn primary" id="fin">${was ? 'Fertig' : story && unlock ? `Gelesen – ${unlock} ${unlock === 1 ? 'Karte' : 'Karten'} freischalten` : 'Gelesen'}</button></div>
    <div class="pop" id="pop" hidden></div></div>`;
  document.getElementById('back')!.onclick = () => go('lesen');
  document.getElementById('all')?.addEventListener('click', () => speak(lines.map(x => x.src).join(' '), lang));
  app.querySelectorAll<HTMLButtonElement>('[data-de]').forEach(b => b.onclick = e => { e.stopPropagation(); const p = document.getElementById('de' + b.dataset.de)!; p.hidden = !p.hidden; });
  const pop = document.getElementById('pop')!;
  app.querySelectorAll<HTMLSpanElement>('.w').forEach(w => w.onclick = () => {
    const x = lines[+(w.closest('.sent') as HTMLElement).dataset.i!];
    const mean = words[stripW(w.textContent ?? '')];
    app.querySelectorAll('.w.on').forEach(y => y.classList.remove('on')); w.classList.add('on');
    pop.hidden = false;
    pop.innerHTML = `<button class="icon pclose" id="pclose" aria-label="Schließen">✕</button><div><b>${esc(w.textContent ?? '')}</b> ${mean ? `– ${esc(mean)}` : '<span class="muted">– steht nicht im Glossar</span>'}</div><p class="muted">${esc(x.de)}</p>
      <div class="row">${canSpeak() ? '<button class="btn ghost" id="psay">🔊 Satz</button>' : ''}${x.target ? '<span class="muted small">Wird nach dem Lesen zur Karte.</span>' : '<button class="btn primary" id="pmine">Satz merken</button>'}</div>`;
    document.getElementById('pclose')!.onclick = () => { pop.hidden = true; app.querySelectorAll('.w.on').forEach(y => y.classList.remove('on')); };
    document.getElementById('psay')?.addEventListener('click', () => speak(x.src, lang));
    document.getElementById('pmine')?.addEventListener('click', async () => {
      const src = x.src.replace(/^—/, '').trim();
      const cloze = (w.textContent ?? '').replace(/[¿¡.,;:!?—–…«»"“”()]/g, '');
      if ((await db.notes.where('packId').equals('mined').filter(n => n.text === src).count()) > 0) { toast('Schon im Kasten'); return; }
      await addMined(lang, src, x.de.replace(/^„|“$/g, ''), cloze, level);
      scheduleSync(); toast('Im Kasten – Lücke: ' + cloze); pop.hidden = true;
    });
  });
  app.querySelector('.learn')!.addEventListener('click', e => { const el = e.target as HTMLElement; if (!el.closest('.w') && !el.closest('#pop')) { pop.hidden = true; app.querySelectorAll('.w.on').forEach(y => y.classList.remove('on')); } });
  document.getElementById('fin')!.onclick = async () => {
    if (was) return go('lesen');
    await db.reads.put({ id, ts: Date.now() }); scheduleSync(); floatXp(20);
    if (!story || !unlock) { toast('Gelesen – +20 XP'); setTimeout(() => go('lesen'), 700); return; }
    confetti();
    app.innerHTML = `<div class="done"><img src="${LOGO}" class="logo-big stamp" alt="">
      <h2>Geschichte gelesen</h2><p><b class="gold">+20 XP</b> · ${unlock} neue ${unlock === 1 ? 'Karte' : 'Karten'} im Kasten</p>
      <p class="muted">Sie kommen nach und nach als neue Karten – so viele, wie du pro Tag eingestellt hast.</p>
      <button class="btn primary" id="learn">Jetzt lernen</button><button class="btn ghost" id="home">Zur Übersicht</button></div>`;
    document.getElementById('learn')!.onclick = () => go('lernen', lang);
    document.getElementById('home')!.onclick = () => go('');
  };
}

// Einstellungen
async function settingsView() {
  const s = await getSettings();
  const reps = await db.reports.orderBy('ts').reverse().toArray();
  const notes = new Map((await db.notes.bulkGet(reps.map(r => r.noteId))).filter(Boolean).map(n => [n!.id, n!]));
  const u = currentUser();
  const langBlock = (l: Lang) => `<section class="panel"><h2>${LANG[l].flag} ${LANG[l].name}</h2>
    <label class="sw"><input type="checkbox" data-k="${l}.active" ${s[l].active ? 'checked' : ''}><span>Aktiv</span></label>
    <label class="num"><span>Neue Karten pro Tag</span><input type="number" min="0" max="50" data-k="${l}.newPerDay" value="${s[l].newPerDay}"></label>
    <label class="num"><span>Tagesziel (Karten)</span><input type="number" min="5" max="300" data-k="${l}.dailyGoal" value="${s[l].dailyGoal}"></label>
    <button class="btn ghost" data-place="${l}">🧭 Einstufung ${LANG[l].name}</button></section>`;
  app.innerHTML = `<header class="pagehead"><h1>Einstellungen</h1></header><main class="page">
    <section class="panel"><h2>Konto</h2>
      ${u ? `<p>Angemeldet als <b>${esc(u.email ?? '')}</b></p>${await syncLine()}<button class="btn ghost" id="logout">Abmelden</button>` : await syncLine()}
    </section>
    ${langBlock('es')}${langBlock('en')}
    <section class="panel"><h2>Lernen</h2>
      <label class="num"><span>Wochenziel (Lerntage)</span><input type="number" min="1" max="7" data-k="weeklyDays" value="${s.weeklyDays}"></label>
      <label class="sw"><input type="checkbox" data-k="speakCards" ${s.speakCards ? 'checked' : ''}><span>Sprechkarten (Mikrofon)</span></label>
      <label class="range"><span>Ziel-Abrufquote <b id="retv">${Math.round(s.retention * 100)} %</b></span><input type="range" min="0.8" max="0.97" step="0.01" data-k="retention" value="${s.retention}"></label>
      <p class="muted small">Höher heißt: öfter wiederholen, sicherer behalten. 90 % ist ein guter Standard.</p>
    </section>
    <section class="panel"><h2>Eingabe</h2>
      <label class="sw"><input type="checkbox" data-k="shorthand" ${s.shorthand ? 'checked' : ''}><span>Kurzschreibweise: n~ → ñ, a' → á, ?? → ¿, !! → ¡</span></label>
      <label class="sw"><input type="checkbox" data-k="strictPunct" ${s.strictPunct ? 'checked' : ''}><span>¿ und ¡ streng prüfen</span></label>
    </section>
    <section class="panel"><h2>Meldungen <span class="muted">${reps.filter(r => !r.done).length} offen</span></h2>
      ${reps.length ? `<ul class="bench">${reps.slice(0, 30).map(r => `<li><span><b>${esc(r.kind)}</b> ${esc(notes.get(r.noteId)?.text ?? r.noteId)}${r.text ? `<br><small class="muted">${esc(r.text)}</small>` : ''}</span></li>`).join('')}</ul>` : '<p class="muted">Keine Meldungen.</p>'}
    </section>
    <section class="panel"><h2>Daten</h2>
      <div class="row"><button class="btn ghost" id="exp">Sicherung exportieren</button><label class="btn ghost filebtn">Sicherung importieren<input type="file" accept="application/json" id="imp" hidden></label></div>
    </section>
    <p class="muted small center">Version ${BUILD}</p></main>${nav('einstellungen')}`;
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

// Fehleranzeige statt leerer Seite
function showFatal(msg: string) {
  const box = document.getElementById('fatal') ?? Object.assign(document.body.appendChild(document.createElement('div')), { id: 'fatal' });
  box.innerHTML = `<div class="fatal"><h2>Da ist etwas schiefgelaufen</h2><p>Bitte schick Claude einen Screenshot dieser Meldung.</p><pre>${esc(msg)}</pre>
    <div class="stack"><button class="btn primary" id="f-reload">Neu laden</button><button class="btn ghost" id="f-reset">App-Speicher für Programmdateien leeren und neu laden</button></div>
    <p class="muted small">Dein Lernstand bleibt dabei erhalten.</p></div>`;
  document.getElementById('f-reload')!.onclick = () => location.reload();
  document.getElementById('f-reset')!.onclick = async () => {
    try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); } catch { /* */ }
    location.href = location.pathname + '?t=' + Date.now();
  };
}
db.on('blocked', () => showFatal('Der App-Speicher wird gerade aktualisiert, aber ein anderes CooniLingo-Fenster mit einer älteren Version ist noch offen. Bitte alle CooniLingo-Fenster und -Tabs schließen (auch in der App-Übersicht des Handys) und die App neu öffnen.'));
setTimeout(() => { if (!app.innerHTML.trim() && !document.getElementById('fatal')) showFatal('Die App startet nicht (Zeitüberschreitung beim Laden des Speichers). Meist ist noch ein altes CooniLingo-Fenster offen – bitte alle schließen und neu öffnen.'); }, 12000);
window.addEventListener('error', e => showFatal(`${e.message}\n${e.filename}:${e.lineno}`));
window.addEventListener('unhandledrejection', e => showFatal(String((e.reason && (e.reason.stack || e.reason.message)) || e.reason)));

(async () => {
  try { await syncPacks(); } catch (e: any) { showFatal('Inhalte laden: ' + (e?.stack ?? e)); return; }
  try { initSync(); } catch (e: any) { console.error(e); }
  try { await route(); } catch (e: any) { showFatal('Anzeige: ' + (e?.stack ?? e)); }
})();
