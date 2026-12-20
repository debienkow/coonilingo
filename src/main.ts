/*! CooniLingo v0.1 (20.12.2026) */
import './style.css';
import { State } from 'ts-fsrs';
import { db, syncPacks, getSettings, saveSettings, exportAll, importAll, type CardRow, type Note, type Settings } from './db';
import { buildQueue, counts, answer, fach, FACH_NAMEN, previewIntervals, reviewsToday, streak, nextLearning, human, Rating } from './sched';
import { check, applyShorthand, type CheckRes } from './check';
import { speak, canSpeak } from './tts';
import type { Lang } from './content/types';

const app = document.getElementById('app')!;
const LANG: Record<Lang, { name: string; flag: string }> = { es: { name: 'Spanisch', flag: '🇪🇸' }, en: { name: 'Englisch', flag: '🇺🇸' } };
const BUILD = __BUILD__;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const LOGO = `${import.meta.env.BASE_URL}coonie.svg`;

// Navigation
function go(view: string, arg?: string) { location.hash = arg ? `${view}/${arg}` : view; }
window.addEventListener('hashchange', route);
async function route() {
  const [v, a] = location.hash.slice(1).split('/');
  if (v === 'lernen' && (a === 'es' || a === 'en')) return learn(a);
  if (v === 'kasten') return kasten();
  if (v === 'einstellungen') return settingsView();
  return home();
}

// Start
async function home() {
  const s = await getSettings();
  const st = await streak();
  let tiles = '';
  for (const l of ['es', 'en'] as Lang[]) {
    const c = await counts(l); const done = await reviewsToday(l); const goal = s[l].dailyGoal;
    const pct = Math.min(100, Math.round(done / goal * 100));
    tiles += `<button class="tile ${s[l].active ? '' : 'paused'}" data-lang="${l}">
      <div class="tile-head"><span class="flag">${LANG[l].flag}</span><b>${LANG[l].name}</b>${s[l].active ? '' : '<span class="pill">pausiert</span>'}</div>
      <div class="tile-nums"><span><b>${c.due}</b> fällig</span><span><b>${c.fresh}</b> neu</span></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="tile-foot">${done} / ${goal} heute</div></button>`;
  }
  app.innerHTML = `
    <header class="top"><img src="${LOGO}" alt="Coonie" class="logo"><div><h1>CooniLingo</h1><p class="sub">${st.n ? `🔥 ${st.n} ${st.n === 1 ? 'Tag' : 'Tage'} in Folge${st.today ? '' : ' – heute noch offen'}` : 'Schön, dass du da bist.'}</p></div></header>
    <main class="stack">${tiles}
      <div class="row"><button class="ghost" id="toKasten">🗃️ Karteikasten</button><button class="ghost" id="toSet">⚙️ Einstellungen</button></div>
    </main>`;
  app.querySelectorAll<HTMLButtonElement>('.tile').forEach(b => b.onclick = () => go('lernen', b.dataset.lang));
  document.getElementById('toKasten')!.onclick = () => go('kasten');
  document.getElementById('toSet')!.onclick = () => go('einstellungen');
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
    showCard(card, note);
  };
  const finished = async () => {
    const nl = await nextLearning(lang);
    app.innerHTML = `<div class="done"><img src="${LOGO}" class="logo big" alt=""><h2>${done ? 'Stark gemacht!' : 'Alles erledigt'}</h2>
      <p>${done ? `${done} ${done === 1 ? 'Karte' : 'Karten'} in dieser Runde.` : 'Gerade ist nichts fällig.'}</p>
      ${nl ? `<p class="muted">Nächster Lernschritt in ${human(nl - Date.now())}.</p>` : ''}
      <button class="primary" id="home">Zur Übersicht</button></div>`;
    document.getElementById('home')!.onclick = () => go('');
  };

  const showCard = (card: CardRow, note: Note) => {
    const isNew = card.fsrs.state === State.New;
    if (isNew && card.type === 'cloze') return intro(card, note);
    ask(card, note);
  };

  const shell = (card: CardRow, body: string) => `
    <div class="learn"><div class="lhead"><button class="icon" id="back" aria-label="Zurück">←</button>
      <span class="ltitle">${LANG[lang].flag} ${{ cloze: 'Lücke', produce: 'Übersetzen → ' + LANG[lang].name, recognize: 'Verstehen → Deutsch' }[card.type]}</span>
      <span class="pill">Fach ${fach(card)}</span><span class="muted">${queue.length}</span></div>
      <article class="card">${body}</article></div>`;

  const intro = (card: CardRow, note: Note) => {
    app.innerHTML = shell(card, `<div class="badge">Neu</div>
      <p class="target">${esc(note.text)}</p><p class="de">${esc(note.de)}</p>
      ${note.hint ? `<p class="hint">💡 ${esc(note.hint)}</p>` : ''}
      ${audioBtns()}
      <button class="primary wide" id="go">Abfragen</button>`);
    bindCommon(note);
    if (canSpeak()) speak(note.text, lang);
    const b = document.getElementById('go')!; b.onclick = () => ask(card, note); b.focus();
  };

  const audioBtns = () => canSpeak() ? `<div class="audio"><button class="icon" id="say">🔊</button><button class="icon" id="slow">🐢</button></div>` : '';
  const bindCommon = (note: Note) => {
    document.getElementById('back')!.onclick = () => go('');
    const say = document.getElementById('say'); if (say) say.onclick = () => speak(note.text, lang);
    const slow = document.getElementById('slow'); if (slow) slow.onclick = () => speak(note.text, lang, true);
  };

  const ask = (card: CardRow, note: Note) => {
    const t0 = Date.now();
    let prompt = '';
    if (card.type === 'cloze') {
      const i = note.text.indexOf(note.cloze);
      prompt = `<p class="target">${esc(note.text.slice(0, i))}<span class="gap">${'_'.repeat(Math.max(4, note.cloze.length))}</span>${esc(note.text.slice(i + note.cloze.length))}</p><p class="de">${esc(note.de)}</p>`;
    } else if (card.type === 'produce') {
      prompt = `<p class="de big">${esc(note.de)}</p>`;
    } else {
      prompt = `<p class="target">${esc(note.text)}</p>${audioBtns()}`;
    }
    const inputRow = card.type === 'recognize'
      ? `<textarea id="ans" rows="2" placeholder="Auf Deutsch (optional, nur für dich)" lang="de"></textarea><button class="primary wide" id="chk">Lösung zeigen</button>`
      : `<textarea id="ans" rows="${card.type === 'produce' ? 3 : 1}" placeholder="${card.type === 'cloze' ? 'Lücke füllen' : 'Ganzen Satz schreiben'}" lang="${lang}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>
         ${lang === 'es' ? `<div class="accents">${['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'].map(c => `<button tabindex="-1" data-c="${c}">${c}</button>`).join('')}<button tabindex="-1" data-shift="1">⇧</button></div>` : ''}
         <button class="primary wide" id="chk">Prüfen</button>`;
    app.innerHTML = shell(card, prompt + inputRow);
    bindCommon(note);
    if (card.type === 'recognize' && canSpeak()) speak(note.text, lang);
    const ta = document.getElementById('ans') as HTMLTextAreaElement;
    ta.focus();
    let upper = false;
    app.querySelectorAll<HTMLButtonElement>('.accents button').forEach(b => {
      b.onpointerdown = e => e.preventDefault();
      b.onclick = () => {
        if (b.dataset.shift) { upper = !upper; b.classList.toggle('on', upper); app.querySelectorAll<HTMLButtonElement>('.accents [data-c]').forEach(x => x.textContent = upper ? x.dataset.c!.toUpperCase() : x.dataset.c!); return; }
        insert(ta, upper ? b.dataset.c!.toUpperCase() : b.dataset.c!);
      };
    });
    if (lang === 'es' && s.shorthand) ta.addEventListener('input', () => {
      const p = ta.selectionStart; const before = ta.value.slice(0, p); const r = applyShorthand(before);
      if (r !== null) { ta.value = r + ta.value.slice(p); ta.selectionStart = ta.selectionEnd = r.length; }
    });
    const submit = () => {
      const val = ta.value.trim();
      if (card.type === 'recognize') return result(card, note, null, val, Date.now() - t0);
      if (!val) { ta.classList.add('shake'); setTimeout(() => ta.classList.remove('shake'), 400); return; }
      const cands = card.type === 'cloze' ? [note.cloze, ...(note.clozeVariants ?? [])] : [note.text, ...(note.variants ?? []), ...(note.extraVariants ?? [])];
      result(card, note, check(val, cands, lang, s.strictPunct), val, Date.now() - t0);
    };
    document.getElementById('chk')!.onclick = submit;
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } });
  };

  const result = (card: CardRow, note: Note, res: CheckRes | null, val: string, ms: number) => {
    const iv = previewIntervals(card, s.retention);
    const sug = !res ? 0 : res.verdict === 'correct' ? Rating.Good : res.verdict === 'almost' ? Rating.Hard : Rating.Again;
    const label = !res ? '' : res.verdict === 'correct' ? '<div class="verdict ok">✓ Richtig</div>' : res.verdict === 'almost' ? '<div class="verdict almost">≈ Fast richtig</div>' : '<div class="verdict bad">✗ Noch nicht</div>';
    const diff = res && res.verdict !== 'correct' ? `<p class="diff">${res.tokens.map(t => t.kind === 'missing' ? `<span class="t missing">${esc(t.expected!)}</span>` : `<span class="t ${t.kind}">${esc(t.word)}</span>`).join(' ')}</p>` : '';
    const full = card.type === 'cloze' ? note.text.replace(note.cloze, `<mark>${esc(note.cloze)}</mark>`) : esc(card.type === 'recognize' ? note.de : note.text);
    const btn = (g: number, t: string, cls: string) => `<button class="rate ${cls} ${g === sug ? 'sug' : ''}" data-g="${g}"><b>${t}</b><small>${iv[g]}</small></button>`;
    const body = `${label}${diff}${res?.notes.length ? `<p class="notes">${res.notes.map(esc).join(' · ')}</p>` : ''}
      ${card.type === 'recognize' ? `<p class="target">${esc(note.text)}</p>${val ? `<p class="mine">Deine Version: ${esc(val)}</p>` : ''}<p class="de big">${full}</p>` : `<p class="target">${card.type === 'cloze' ? full : `<mark>${full}</mark>`}</p><p class="de">${esc(note.de)}</p>`}
      ${res && res.verdict !== 'correct' && res.best !== note.text && res.best !== note.cloze ? `<p class="muted">Auch richtig: ${esc(res.best)}</p>` : ''}
      ${note.hint ? `<p class="hint">💡 ${esc(note.hint)}</p>` : ''}
      ${audioBtns()}
      <div class="rates">${btn(Rating.Again, 'Nochmal', 'again')}${btn(Rating.Hard, 'Schwer', 'hard')}${btn(Rating.Good, 'Gut', 'good')}${btn(Rating.Easy, 'Leicht', 'easy')}</div>
      <div class="row small">${res && res.verdict !== 'correct' && card.type === 'produce' ? '<button class="ghost" id="mine">Meine Antwort war richtig</button>' : ''}<button class="ghost" id="report">Melden</button></div>`;
    app.innerHTML = shell(card, body);
    bindCommon(note);
    if (canSpeak()) speak(note.text, lang);
    const auto = res?.verdict;
    const rate = async (g: number) => { await answer(card, g as any, { auto, answer: val, ms }); done++; next(); };
    app.querySelectorAll<HTMLButtonElement>('.rate').forEach(b => b.onclick = () => rate(+b.dataset.g!));
    const sugBtn = app.querySelector<HTMLButtonElement>('.rate.sug') ?? app.querySelector<HTMLButtonElement>('.rate.good');
    sugBtn?.focus();
    document.getElementById('mine')?.addEventListener('click', async () => {
      await db.notes.update(note.id, { extraVariants: [...(note.extraVariants ?? []), val] });
      await db.reports.add({ noteId: note.id, kind: 'variante', text: val, ts: Date.now() });
      rate(Rating.Good);
    });
    document.getElementById('report')!.onclick = async () => {
      const kind = prompt('Was stimmt nicht?\n1 = Satz klingt unnatürlich\n2 = Übersetzung falsch\n3 = Sonstiges', '1');
      if (!kind) return;
      const text = prompt('Kurze Notiz (optional)') ?? '';
      await db.reports.add({ noteId: note.id, kind: ({ '1': 'unnatürlich', '2': 'übersetzung', '3': 'sonstiges' } as any)[kind] ?? 'sonstiges', text, ts: Date.now() });
      toast('Gemeldet – danke!');
    };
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
  setTimeout(() => d.remove(), 2200);
}

// Karteikasten
async function kasten() {
  let html = '';
  for (const l of ['es', 'en'] as Lang[]) {
    const cards = await db.cards.where('lang').equals(l).toArray();
    const active = cards.filter(c => c.unlocked && c.fsrs.state !== State.New);
    const n = [0, 0, 0, 0, 0, 0]; active.forEach(c => n[fach(c)]++);
    const max = Math.max(1, ...n);
    html += `<section class="box"><h2>${LANG[l].flag} ${LANG[l].name}</h2><div class="faecher">
      ${[1, 2, 3, 4, 5].map(f => `<div class="fach f${f}"><div class="stapel"><i style="height:${Math.round(n[f] / max * 100)}%"></i></div><b>${n[f]}</b><small>Fach ${f}</small><small class="muted">${FACH_NAMEN[f]}</small></div>`).join('')}
    </div><p class="muted">${cards.filter(c => c.fsrs.state === State.New && c.unlocked).length} neue Karten warten · ${cards.filter(c => !c.unlocked).length} Übersetzungskarten noch gesperrt</p></section>`;
  }
  app.innerHTML = `<div class="learn"><div class="lhead"><button class="icon" id="back">←</button><span class="ltitle">Karteikasten</span></div>${html}
    <p class="muted small">Eine Karte rückt vor, wenn du sie richtig abrufst. In Fach 5 kommt sie nur noch selten – aber nie gar nicht mehr.</p></div>`;
  document.getElementById('back')!.onclick = () => go('');
}

// Einstellungen
async function settingsView() {
  const s = await getSettings();
  const rep = await db.reports.count();
  const langBlock = (l: Lang) => `<section class="box"><h2>${LANG[l].flag} ${LANG[l].name}</h2>
    <label class="sw"><input type="checkbox" data-k="${l}.active" ${s[l].active ? 'checked' : ''}> aktiv</label>
    <label>Neue Sätze pro Tag <input type="number" min="0" max="50" data-k="${l}.newPerDay" value="${s[l].newPerDay}"></label>
    <label>Tagesziel (Karten) <input type="number" min="5" max="300" data-k="${l}.dailyGoal" value="${s[l].dailyGoal}"></label></section>`;
  app.innerHTML = `<div class="learn"><div class="lhead"><button class="icon" id="back">←</button><span class="ltitle">Einstellungen</span></div>
    ${langBlock('es')}${langBlock('en')}
    <section class="box"><h2>Eingabe & Prüfung</h2>
      <label class="sw"><input type="checkbox" data-k="shorthand" ${s.shorthand ? 'checked' : ''}> Kurzschreibweise (n~ → ñ, a' → á, ?? → ¿, !! → ¡)</label>
      <label class="sw"><input type="checkbox" data-k="strictPunct" ${s.strictPunct ? 'checked' : ''}> ¿ und ¡ streng prüfen</label>
      <label>Ziel-Abrufquote: <b id="retv">${Math.round(s.retention * 100)} %</b><input type="range" min="0.8" max="0.97" step="0.01" data-k="retention" value="${s.retention}"></label>
    </section>
    <section class="box"><h2>Daten</h2>
      <div class="row"><button class="ghost" id="exp">Sicherung exportieren</button><label class="ghost filebtn">Sicherung importieren<input type="file" accept="application/json" id="imp" hidden></label></div>
      <p class="muted">${rep} Meldung(en) zur Prüfung gesammelt.</p></section>
    <p class="muted small center">Version ${BUILD} · Satzquellen: eigene, geprüfte Inhalte</p></div>`;
  document.getElementById('back')!.onclick = () => go('');
  app.querySelectorAll<HTMLInputElement>('[data-k]').forEach(inp => inp.onchange = async () => {
    const cur: any = await getSettings(); const [a, b] = inp.dataset.k!.split('.');
    const v = inp.type === 'checkbox' ? inp.checked : +inp.value;
    if (b) cur[a][b] = v; else cur[a] = v;
    if (a === 'retention') document.getElementById('retv')!.textContent = Math.round(+inp.value * 100) + ' %';
    await saveSettings(cur as Settings);
  });
  document.getElementById('exp')!.onclick = async () => {
    const blob = new Blob([JSON.stringify(await exportAll())], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `CooniLingo-Sicherung-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  };
  (document.getElementById('imp') as HTMLInputElement).onchange = async e => {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    if (!confirm('Sicherung einspielen? Der aktuelle Lernstand wird damit überschrieben.')) return;
    await importAll(JSON.parse(await f.text())); toast('Sicherung eingespielt'); go('');
  };
}

(async () => { await syncPacks(); route(); })();
