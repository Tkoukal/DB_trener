import initSqlJs from 'sql.js/dist/sql-wasm.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { DB, SECTIONS as DB_SECTIONS, LEVELS } from './content.js';
import { MATH_SECTIONS, MATH_CHEAT } from './matika.js';
import { SECTIONS as OLD_TESTS } from './stare-testy.js';
import { matrix } from './mathui.js';
import { mountCalc, resetCalc } from './calc.js';
import { ECON_SECTIONS, ECON_CHEAT } from './ekonomie.js';
import { ORAL as ORAL_MACRO } from './ekonomie-ustni.js';
import { ORAL_MICRO } from './ekonomie-ustni-mikro.js';
import { KTS, KTS_QUESTIONS } from './komponenty.js';
import { HCI, HCI_ORAL } from './hci.js';
import { mountEcon, chart } from './econui.js';
import { DE_SECTIONS, DE_CHEAT } from './nemcina.js';
import { DE_UI, vocTable, grid } from './deui.js';
import { md, gapParts, gapSolution, checkGap, hint, HINT_STEPS, mathHints, diagnoseSQL, diagnoseRA, explainSQLError, hasAggregate, dotNote, outputNote, literalAdvice, repairLiterals, typoText, plainPunct, quoteProblem } from './coach.js';
import { encodeProgress, decodeProgress } from './backup.js';
import { CLOUD_URL } from './config.js';
import { accountId, createStore, syncOnce, normName } from './cloud.js';
import { groupProblem } from './groupby.js';
import { erd, relHTML } from './erd.js';
import { mountRel } from './relui.js';
import { emptyProgress, hasProgress } from './merge.js';
import { GRADE as G } from './grade.js';
import { RA } from './ra.js';
import { THEORY, EXAM_INFO, countCommands } from './exam.js';
import { ESHOP_TABLES } from './eshop.js';
import { HOSP_TABLES, OFFICE_TABLES } from './hospital.js';
import { MOODLE_INFO } from './moodle.js';
import '@fontsource/rubik/400.css';
import '@fontsource/rubik/500.css';
import '@fontsource/rubik/600.css';
import '@fontsource/rubik/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import './style.css';
import './ekonomie.css';
import './drill.css';
import './nemcina.css';
import './kolej.css';
import { startSky, paintSky, skyLayer, orb, skyControl } from './obloha.js';
import { guy, startGuy } from './pandulak.js';
import { startUpdates, applyUpdate } from './aktualizace.js';
import { stageLayer, startScenes, startWalkers } from './scenky.js';

// popisky buněk pro úzké tabulky (.stack)
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DAILY = 50, PER_LESSON = 8;

// ---------- stav ----------
const KEY = 'dbtrener-v1';
let S = emptyProgress();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) { }
const saveLocal = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const save = () => { saveLocal(); queueSync(); };
// účet (viz cloud.js); base = stav po poslední synchronizaci
const ACC_KEY = 'dbtrener-ucet';
const store = CLOUD_URL ? createStore(CLOUD_URL) : null;
let acc = null, syncState = 'ok', syncTimer = 0, syncing = null, syncAgain = false, joining = null;
try { if (store) acc = JSON.parse(localStorage.getItem(ACC_KEY)); } catch (e) { }
const today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); };
const curStreak = () => (S.last === today() || S.last === yesterday()) ? S.streak : 0;
const dayXp = () => (S.day === today() ? S.dayXp : 0);
function addXp(n) {
  if (n <= 0) return;
  S.xp += n;
  if (S.day !== today()) { S.day = today(); S.dayXp = 0; }
  S.dayXp += n;
  if (S.last !== today()) { S.streak = S.last === yesterday() ? S.streak + 1 : 1; S.last = today(); }
  save();
}
const level = xp => { let i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++; return { i, name: LEVELS[i][1], from: LEVELS[i][0], to: LEVELS[i + 1] ? LEVELS[i + 1][0] : null }; };

// ---------- kurzy ----------
// nepovinné: cards = kartičky z drill.js, oral = { key, groups, desc, note } otázky k ústní, foot = text v patičce
// další předmět = další položka; id lekcí musí být jedinečná napříč kurzy, postup je společný
// src/local/ není v repu: soukromé kapitoly, které se přidají jen do místního sestavení
// (export SECTIONS = matika, export ECON = ekonomie, export DE = němčina, export HCI_OFFICIAL = znění otázek z HCI)
const LOCAL = Object.values(import.meta.glob('./local/*.js', { eager: true }));
const local = name => LOCAL.flatMap(x => x[name] || []);
// kapitola, která nahradí test nanečisto z veřejných úloh
const ECO_EXAM = local('ECON_EXAM')[0];
const ORAL = ORAL_MICRO.concat(ORAL_MACRO);
// znění otázek od vyučujícího je jen v soukromém sestavení: [[číslo, otázka, stručná odpověď], …]
const withOfficial = (groups, list) => groups.map(g => ({ ...g, items: g.items.map(x => { const o = list.find(l => l[0] === x.n); return o ? { ...x, q: o[1], a: ['**Podle zadání:** ' + o[2], ...x.a] } : x; }) }));
const COURSES = [
  { id: 'db', name: 'Databáze', sections: DB_SECTIONS, desc: 'SQL, relační algebra, normalizace a teorie. Od prvního SELECTu po cvičný test jako na zkoušce.' },
  { id: 'mat', name: 'Matika', sections: MATH_SECTIONS.concat(OLD_TESTS, local('SECTIONS')), desc: 'Celý semestr od matic přes simplex, dopravu a hry po AHP. Klikáš přímo v tabulce a čísla jsou pokaždé jiná.' },
  { id: 'eko', name: 'Ekonomie', sections: local('ECON').concat(ECON_SECTIONS), desc: 'Mikro i makro: výklad, příklady s novými čísly a grafy, ve kterých sám posouváš křivky. K tomu otázky k ústní.',
    oral: { key: 'ust', groups: ORAL, desc: 'Všech 63 otázek z mikra i makra se stručnou odpovědí.', note: 'Čísla pro ČR jsou z prosince 2026, před zkouškou si je ověř na webu ČSÚ a ČNB.' } },
  { id: 'kts', name: 'Komponentová tvorba SW', sections: KTS.sections, cards: KTS.cards, desc: 'Pojmy z C# a softwarového návrhu jako slovíčka: objekty, typy, LINQ, návrhové vzory a testy. Bez dlouhého výkladu.',
    foot: 'Otázky a ukázky kódu jsou vlastní, podle témat z přednášek. Nejsou to otázky ze školního testu.',
    oral: { key: 'ustkts', groups: KTS_QUESTIONS, desc: KTS_QUESTIONS.flatMap(g => g.items).length + ' základních otázek se stručnou odpovědí.', note: 'Stejná teorie se hodí k zápočtovému testu i k obhajobě projektu.' } },
  { id: 'hci', name: 'Interakce člověk–počítač', sections: HCI.sections, cards: HCI.cards, desc: 'Pojmy a jejich významy jako slovíčka: kartičky a rychlé kvízy. K tomu 30 základních otázek ke zkoušce.',
    oral: { key: 'usthci', groups: withOfficial(HCI_ORAL, local('HCI_OFFICIAL')), desc: '30 základních otázek s krátkou odpovědí.', note: 'U zkoušky se navíc obhajuje tvoje UI specifikace.' },
    foot: 'Pojmy, otázky i odpovědi jsou napsané vlastními slovy podle přednášek.' },
  { id: 'de', name: 'Němčina', sections: DE_SECTIONS.concat(local('DE')), desc: 'A1 od pozdravu po domluvenou schůzku: slovíčka s výslovností, lehká gramatika, rozhovory a zápočet nanečisto.',
    foot: 'Výslovnost čte hlas tvého prohlížeče nebo telefonu, rodilý mluvčí to není.' }
];
const SECTIONS = COURSES.flatMap(c => c.sections);
let course = null; // otevřený kurz, null = úvodní menu
const courseOf = lessonId => COURSES.find(c => c.sections.some(s => s.lessons.some(l => l.id === lessonId)));
const courseSections = () => course ? course.sections : SECTIONS;

// index úloh
const ITEMS = {};
for (const s of SECTIONS) for (const l of s.lessons) l.items.forEach((it, i) => { it.key = l.id + ':' + i; it.lesson = l; it.section = s; ITEMS[it.key] = it; });

// ---------- SQL engine ----------
let SQL = null, sqlErr = null;
const schema = G.schemaSQL(DB);
const sqlReady = initSqlJs({ locateFile: () => wasmUrl })
  .then(m => { SQL = m; }).catch(e => { sqlErr = e; });
function runSQL(src, post) {
  if (!SQL) throw new Error(sqlErr ? 'SQL engine se nepodařilo načíst. Zkus stránku obnovit.' : 'SQL engine se ještě načítá…');
  const db = new SQL.Database();
  try {
    db.exec(schema);
    let r = db.exec(G.prepSQL(src));
    if (post) r = db.exec(post);
    const l = r[r.length - 1];
    return l || { columns: [], values: [], note: 'Příkaz proběhl, ale nevrátil žádná data.' };
  } finally { db.close(); }
}
// odpověď člověka: špatné uvozovky jsou chyba zápisu, neopravují se potichu
function runUser(lang, src, post) {
  const q = quoteProblem(src);
  if (q) throw new Error(q);
  if (lang === 'ra') return RA.run(src, DB);
  const r = runSQL(src, post), g = groupProblem(src); // SQLite projde i to, co PostgreSQL odmítne
  if (g) throw new Error(g);
  return r;
}
const czErr = m => String(m).replace(/^Error: /, '')
  .replace(/no such table: (\S+)/i, 'tabulka $1 neexistuje')
  .replace(/no such column: (\S+)/i, 'sloupec $1 neexistuje')
  .replace(/ambiguous column name: (\S+)/i, 'sloupec $1 je nejednoznačný – napiš před něj tabulku nebo její alias')
  .replace(/near "(.*?)": syntax error/i, 'syntaktická chyba u „$1“')
  .replace(/incomplete input/i, 'neúplný příkaz')
  .replace(/misuse of aggregate.*/i, 'agregační funkce použita na špatném místě (patří do SELECT nebo HAVING, ne do WHERE)');
// u sloupců poradí i s aliasem (p.Jmeno × PACIENT.Jmeno), jinak jen přeloží chybu
const sqlMsg = (m, src) => /no such column|ambiguous column/i.test(m) ? explainSQLError(m, src).join(' ') : czErr(m);

// ---------- UI pomocníci ----------
function table(r, max = 60) {
  if (!r) return '';
  if (!r.columns.length) return '<p class="muted">' + esc(r.note || 'Bez výsledku.') + '</p>';
  const rows = r.values.slice(0, max);
  return '<div class="scroll"><table class="res"><thead><tr>' + r.columns.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
    (rows.length ? rows.map(row => '<tr>' + row.map(v => '<td' + (typeof v === 'number' ? ' class="n"' : '') + '>' + (v === null ? '<i>NULL</i>' : esc(typeof v === 'number' ? Math.round(v * 100) / 100 : v)) + '</td>').join('') + '</tr>').join('') : '<tr><td colspan="' + r.columns.length + '" class="muted">(prázdný výsledek)</td></tr>') +
    '</tbody></table></div><p class="cnt">' + r.values.length + ' ' + (r.values.length === 1 ? 'řádek' : r.values.length < 5 && r.values.length > 0 ? 'řádky' : 'řádků') + '</p>';
}
function schemaBox(names, open) {
  if (!names || !names.length) return '';
  const col = (t, c) => (t.pk && t.pk.includes(c) ? '<u title="primární klíč">' + esc(c) + '</u>' : esc(c)) + (t.fk && t.fk[c] ? '<small class="fk" title="cizí klíč">→' + esc(t.fk[c]) + '</small>' : '');
  return '<div class="schema">' + names.map(n => '<details' + (open ? ' open' : '') + '><summary><b>' + esc(n) + '</b>(' + DB[n].cols.map(c => col(DB[n], c)).join(', ') + ')' + (DB[n].id ? ' <small class="idrel">identifikační vztah</small>' : '') + '</summary>' + table({ columns: DB[n].cols, values: DB[n].rows }) + '</details>').join('') + '</div>';
}
const ICON = {
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="currentColor"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>',
  crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 7 5 4 4-7 4 7 5-4-2 12H5z" fill="currentColor"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1v11H6V10zm2 0h6V7a3 3 0 0 0-6 0z" fill="currentColor"/></svg>',
  db: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3" fill="currentColor"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5c0 1.7-3.6 3-8 3S4 6.7 4 5zm0 8v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6c0 1.7-3.6 3-8 3s-8-1.3-8-3z" fill="currentColor" opacity=".75"/></svg>',
  user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" fill="currentColor"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'
};

// ---------- hlavička ----------
function renderTop() {
  const lv = level(S.xp), d = Math.min(1, dayXp() / DAILY);
  $('#stats').innerHTML =
    '<span class="stat fire' + (curStreak() ? '' : ' off') + '" title="Série dní v řadě">' + ICON.flame + curStreak() + '</span>' +
    '<span class="stat xp" title="Celkem XP">' + ICON.bolt + S.xp + '</span>' +
    '<span class="ring" title="Denní cíl ' + DAILY + ' XP" style="--p:' + (d * 100) + '"><span>' + Math.min(dayXp(), DAILY) + '/' + DAILY + '</span></span>' +
    '<span class="lvl">' + esc(lv.name) + '</span>' +
    (store ? '<button class="accbtn' + (acc ? ' in' : '') + '" data-account>' + ICON.user + '<span>' + (acc ? esc(acc.name) : '<i>Zadat </i>jméno') + '</span></button>' : '');
}

// ---------- domovská stránka ----------
let view = 'home';
function lessonState(s, idx) {
  const l = s.lessons[idx], st = S.lessons[l.id] || {};
  const unlocked = idx === 0 || !!l.test || (S.lessons[s.lessons[idx - 1].id] || {}).done > 0 || st.done > 0;
  return { l, st, unlocked, done: st.done || 0 };
}
function nextLesson(c = course) {
  for (const s of c.sections) for (let i = 0; i < s.lessons.length; i++) { const x = lessonState(s, i); if (x.unlocked && !x.done) return x.l; }
  return null;
}
const wrongKeys = (c = course) => Object.keys(S.wrong).filter(k => ITEMS[k] && (!c || c.sections.includes(ITEMS[k].section)));
const progress = c => { const ls = c.sections.flatMap(s => s.lessons); return { total: ls.length, finished: ls.filter(l => (S.lessons[l.id] || {}).done).length }; };
const count = (n, one, few, many) => n + ' ' + (n === 1 ? one : n > 1 && n < 5 ? few : many);
function renderHome() { return course ? renderCourse() : renderMenu(); }
// předmět jako dům: okno = lekce, svítí ty hotové, plní se odspodu
function house(c) {
  const nl = nextLesson(c), wins = c.sections.flatMap(s => s.lessons).map(l => '<i' + ((S.lessons[l.id] || {}).done ? ' class="l"' : nl && nl.id === l.id ? ' class="n"' : '') + '></i>');
  const cols = Math.max(3, Math.ceil(wins.length / 12));
  while (wins.length % cols) wins.push('<i></i>');
  return '<button class="house" data-course="' + c.id + '" style="--cols:' + cols + '" tabindex="-1" aria-hidden="true">' + wins.reverse().join('') + '</button>';
}
function renderMenu() {
  view = 'home'; renderTop();
  const last = COURSES.map(c => ({ c, p: progress(c), nl: nextLesson(c) })), go = last.find(x => x.c.id === lastCourse() && x.nl) || last.find(x => x.p.finished && x.nl);
  $('#main').innerHTML = '<section class="sky"><div class="skytxt"><h1>Rozsviť dneska další okno</h1><p>Každé okno je jedna lekce. Svítí ty, které máš hotové.</p>' + skyControl() + '</div>' +
    '<div class="scene">' + skyLayer() + orb() + '<div class="town">' + COURSES.map(house).join('') + '</div><div class="yard">' + guy() + '</div></div>' + stageLayer() + '</section><div class="ground"></div>' +
    '<ul class="subjects">' + last.map(({ c, p, nl }) => '<li><button class="subj" data-course="' + c.id + '"><b>' + esc(c.name) + '</b><span>' + (nl ? (p.finished ? 'Další: ' : 'Začíná se: ') + esc(nl.name) : 'Všechno hotovo') + '</span><em>' + p.finished + ' z ' + p.total + '</em></button></li>').join('') + '</ul>' +
    '<div class="menuend">' + (go ? '<button class="btn primary big" data-resume="' + go.nl.id + '">Pokračovat: ' + esc(go.nl.name) + '</button>' : '') +
    '<p class="muted small">XP, denní cíl a série jsou společné pro všechny předměty. <span id="syncline">' + esc(syncText()) + '</span></p></div>';
  if (applyUpdate()) return;
  paintSky(); startGuy(); startScenes(); startWalkers(); window.scrollTo(0, 0);
}
// naposledy otevřený předmět, jen v tomhle zařízení
const COURSE_KEY = 'dbtrener-predmet';
const lastCourse = () => { try { return localStorage.getItem(COURSE_KEY); } catch (e) { return null; } };
function openCourse(id) { if (id) try { localStorage.setItem(COURSE_KEY, id); } catch (e) { } course = COURSES.find(c => c.id === id) || null; renderHome(); }
const TEXTS = {
  db: { h: 'Připrav se na písemku z databází', p: 'SQL, relační algebra, normalizace a teorie. Začni úplně od nuly: každá lekce má krátký výklad s ukázkou, pak výběr, doplňování a skládání dílků, a teprve potom psaní celých dotazů. Úlohy vychází ze zkouškových variant, zápočtu 2022 a kuchařky relační algebry.' },
  mat: { h: 'Matika, kterou si naklikáš', p: 'Každá lekce má krátký výklad a pak úlohy s novými čísly, takže se výsledky nedají naučit nazpaměť. Výsledky piš jako celá čísla, zlomky (1/2) nebo desetinně (0,5).' },
  eko: { h: 'Ekonomie od nabídky po IS–LM', p: 'Patnáct témat od vzácnosti zdrojů po hospodářskou politiku. Každé má krátký výklad, otázky s vysvětlením a příklady, u kterých se čísla pokaždé změní. V grafech křivky sám posouváš a sleduješ, co to udělá s rovnováhou.' },
  kts: { h: 'Komponenty a C# jako slovíčka', p: 'V kartičkách se nauč pojmy a jejich významy, v lekcích se z nich nech vyzkoušet. K tomu krátké ukázky kódu s otázkou, co program udělá.' },
  hci: { h: 'Interakce člověka s počítačem', p: 'Pojmy se učíš jako slovíčka. V kartičkách je otáčíš, v lekcích k nim vybíráš význam a zase naopak. Nakonec si nahlas odpověz na 30 základních otázek ke zkoušce.' },
  de: { h: 'Němčina A1, hezky nahlas', p: 'Čtyři lekce podle zimního semestru, k tomu rozhovory a sranda kvízy. Slova si můžeš přehrát, tak je po každém přehrání zopakuj. Nemáš zvuk? Všechno jde projít i potichu.' }
};
function renderCourse() {
  view = 'home'; renderTop();
  const isDb = course.id === 'db', T = TEXTS[course.id];
  const lv = level(S.xp), nl = nextLesson();
  const { total, finished } = progress(course);
  const wrongN = wrongKeys().length;
  const pct = lv.to ? Math.round((S.xp - lv.from) / (lv.to - lv.from) * 100) : 100;
  let h = '<section class="sky hero band"><div class="hero-l"><button class="linkbtn back" data-menu>← Všechny předměty</button><h1>' + esc(T.h) + '</h1><p class="lead">' + esc(T.p) + '</p>' +
    '<div class="lvbar"><div><b>' + esc(lv.name) + '</b><span>' + (lv.to ? S.xp + ' / ' + lv.to + ' XP do další úrovně' : 'Nejvyšší úroveň') + '</span></div><i style="width:' + pct + '%"></i></div>' +
    '<div class="actions">' + (nl ? '<button class="btn primary big" data-go="' + nl.id + '">' + (finished ? 'Pokračovat' : 'Začít') + ': ' + esc(nl.name) + '</button>' : isDb ? '<button class="btn primary big" data-exam>Zkouškový simulátor</button>' : '<p>Všechny lekce máš hotové. Pusť si kteroukoli znovu, zadání bude jiné.</p>') + '</div>' +
    '<p class="muted small">Hotovo ' + finished + ' z ' + total + ' lekcí. <span id="syncline">' + esc(syncText()) + '</span></p><p class="small backupline"><button class="linkbtn" data-backup>Záloha pokroku (kód)</button> · <button class="linkbtn" data-jump>Přeskočit na lekci</button></p></div>' +
    '<div class="cards">' + (isDb ?
    '<button class="card c-exam" data-examinfo><b>Zkouška 2026</b><span>Jak zkouška vypadá, oficiální pravidla z Moodle, tipy od spolužáků a cvičný test: 9 úloh, 90 minut, 30 bodů.</span></button>' +
    '<button class="card c-teo" data-theory><b>Teorie k ústní</b><span>Databáze, klíče, vztahy, transakce, ACID: definice, jak je rozvést a doplňující otázky.</span></button>' +
    '<button class="card c-old" data-exam><b>Starší simulátor</b><span>8 otázek ze starších písemek (nemocnice), se známkou na konci.</span></button>' : '') +
    (course.id === 'eko' ? '<button class="card c-exam" data-ecoexam><b>Test nanečisto</b><span>' + (ECO_EXAM ? '13 otázek po 4 tvrzeních ANO/NE za 40 minut, stejně jako u zkoušky. Projdeš od 40 bodů z 52.' : '20 otázek a příkladů ze všech témat, vyhodnocení až na konci.') + '</span></button>' : '') +
    (course.cards ? '<button class="card c-exam" data-cards><b>Kartičky</b><span>Pojem, otočit, význam. Rychlé opakování jako slovíčka. Umíš ' + cardsKnown() + ' z ' + allCards().length + '.</span></button>' : '') +
    (course.oral ? '<button class="card c-teo" data-oral><b>Otázky k ústní</b><span>' + esc(course.oral.desc) + ' Umíš jich ' + oralKnown() + '.</span></button>' : '') +
    '<button class="card c-wrong" data-wrong ' + (wrongN ? '' : 'disabled') + '><b>Opakovat chyby' + (wrongN ? ' (' + wrongN + ')' : '') + '</b><span>' + (wrongN ? 'Úlohy, ve kterých ses spletl.' : 'Zatím žádné chyby k opakování.') + '</span></button>' +
    (isDb ? '<button class="card c-sand" data-sand><b>Pískoviště</b><span>Volné psaní SQL a relační algebry nad všemi tabulkami.</span></button>' +
    '<button class="card c-cheat" data-cheat><b>Tahák</b><span>Notace RA, pořadí klauzulí SQL a fakta, která padají na zkoušce.</span></button>' +
    '<a class="card c-how" href="./jak-funguje.html"><b>Jak to funguje</b><span>Obrázek, jak je aplikace postavená, cvičné databáze s vazbami a co umí a neumí.</span></a>' : '<button class="card c-cheat" data-cheat><b>Tahák</b><span>' + (course.cards ? 'Všechny pojmy a významy na jedné stránce.' : 'Postupy a vzorečky ze všech lekcí na jedné stránce.') + '</span></button>') +
    '</div></section>';
  for (const s of course.sections) {
    h += '<section class="band sec sec-' + s.id + '"><div class="sec-h"><h2>' + esc(s.name) + '</h2><p>' + esc(s.desc) + '</p></div><div class="block"><ol class="wins">';
    s.lessons.forEach((l, i) => {
      const x = lessonState(s, i), nx = nl && nl.id === l.id;
      h += '<li><button class="w' + (x.done ? ' done' : nx ? ' next' : x.unlocked ? ' open' : ' locked') + '" data-go="' + l.id + '"><small>' + (i + 1) + '<span>' +
        (x.done ? (x.st.best != null ? x.st.best + ' %' : 'hotovo') : nx ? 'na řadě' : x.unlocked ? (l.test ? l.test.min + ' min' : count(l.items.length, 'úloha', 'úlohy', 'úloh')) : ICON.lock) + '</span></small>' + esc(l.name) + '</button></li>';
    });
    h += '</ol></div></section>';
  }
  h += '<footer class="band foot"><p>' + (isDb ? 'Data v tabulkách jsou ukázková. SQL běží přímo v prohlížeči (SQLite); Oracle zápis jako MINUS nebo „SQL&gt; 2 …“ se převede automaticky.' : course.foot ? esc(course.foot) : 'Zadání příkladů jsou vymyšlená' + (course.id === 'mat' || local('ECON').length ? ', jen testy ze školy jsou skutečné.' : '.')) + '</p><button class="btn ghost" data-reset>Smazat postup</button></footer>';
  $('#main').innerHTML = h;
  window.scrollTo(0, 0);
}

// ---------- lekce ----------
let L = null; // { title, queue, idx, total, first: Set, mistakes, exam, answers }
function pick(lesson) {
  if (lesson.test) return lesson.items.slice();
  const items = lesson.items.slice();
  const fresh = shuffle(items.filter(it => !S.ok[it.key])), seen = shuffle(items.filter(it => S.ok[it.key]));
  const chosen = fresh.concat(seen).slice(0, Math.min(lesson.n || PER_LESSON, items.length));
  const tier = it => ({ mc: 0, fill: 0, gap: 1, m: 1, build: 2 }[it.t] ?? 3);
  return chosen.sort((a, b) => tier(a) - tier(b) || lesson.items.indexOf(a) - lesson.items.indexOf(b));
}
const findLesson = id => SECTIONS.flatMap(s => s.lessons).find(l => l.id === id);
const wordTable = ws => '<table class="ref words"><tbody>' + ws.map(w => '<tr><td><b>' + esc(w[0]) + '</b></td><td>' + esc(w[1]) + (w[2] ? '<small>' + esc(w[2]) + '</small>' : '') + '</td></tr>').join('') + '</tbody></table>';
function introCards(lesson) {
  return (lesson.intro || []).map((c, i) => {
    let h = '<article class="icard"><h3>' + esc(c.h) + '</h3><p>' + md(c.p, esc) + '</p>';
    if (c.mat) h += matrix(c.mat);
    if (c.graph) h += chart(c.graph);
    if (c.voc) h += vocTable(c.voc);
    if (c.grid) h += grid(c.grid);
    if (c.tb) h += schemaBox(c.tb, c.tb.length <= 2);
    if (c.er || c.rel) h += '<div class="er2rel">' + (c.er ? [].concat(c.er).map(erd).join('') : '') + (c.rel ? relHTML(c.rel) : '') + '</div>';
    if (c.code) h += '<pre>' + esc(c.code) + '</pre>';
    if (c.words) h += wordTable(c.words);
    if (c.sql || c.ra) {
      h += '<div class="pair' + (c.sql && c.ra ? '' : ' one') + '">' + (c.sql ? '<div><span class="lang sqlc">SQL</span><pre>' + esc(c.sql) + '</pre></div>' : '') + (c.ra ? '<div><span class="lang rac">Relační algebra</span><pre>' + esc(c.ra) + '</pre></div>' : '') + '</div>';
      h += '<div class="ires" data-card="' + i + '"></div>';
    }
    if (c.note) h += '<p class="muted small">' + md(c.note, esc) + '</p>';
    return h + '</article>';
  }).join('');
}
function fillIntroResults(lesson, root) {
  (lesson.intro || []).forEach((c, i) => {
    const box = root.querySelector('[data-card="' + i + '"]'); if (!box) return;
    let r = null;
    try { r = c.sql && SQL ? runSQL(c.sql) : c.ra ? RA.run(c.ra, DB) : null; } catch (e) { r = null; }
    box.innerHTML = r ? '<span class="lang">Výsledek</span>' + table(r, 12) : (c.sql && !SQL ? '<p class="muted small">Načítám výsledek…</p>' : '');
  });
}
function showIntro(id) {
  const lesson = findLesson(id); if (!lesson) return;
  course = courseOf(id);
  if (!lesson.intro) return startLesson(id);
  view = 'intro'; renderTop();
  $('#main').innerHTML = '<section class="lesson intro"><div class="lbar"><button class="iconbtn" data-home aria-label="Zpět">' + ICON.x + '</button><h1>' + esc(lesson.name) + '</h1></div>' +
    '<p class="kind">' + (lesson.test ? 'Než začneš' : 'Výklad před cvičením') + '</p>' + introCards(lesson) +
    '<div class="actions">' + (lesson.test ? '<button class="btn primary big" data-start="' + id + '">Projít s kontrolou</button><button class="btn ghost big" data-mathexam="' + id + '">Na čas (' + lesson.test.min + ' min)</button>' : '<button class="btn primary big" data-start="' + id + '">Začít cvičit</button>') + '</div></section>';
  fillIntroResults(lesson, $('#main'));
  if (!SQL) sqlReady.then(() => { if (view === 'intro') fillIntroResults(lesson, $('#main')); });
  window.scrollTo(0, 0);
}
function showIntroModal() {
  const lesson = L && L.lessonId ? findLesson(L.lessonId) : cur && cur.it.lesson;
  if (!lesson || !lesson.intro) return;
  modal('<div class="intro">' + introCards(lesson) + '</div><div class="actions"><button class="btn primary" data-close>Zpět k úloze</button></div>');
  fillIntroResults(lesson, $('#modal'));
}
function startLesson(id) {
  const lesson = findLesson(id);
  if (!lesson) return;
  if (lesson.start) lesson.start();
  L = { title: lesson.name, lessonId: id, queue: pick(lesson), idx: 0, firstWrong: new Set(), done: 0, start: Date.now(), exam: false };
  L.total = L.queue.length; view = 'lesson'; renderItem();
}
// test na čas: úlohy popořadě, vyhodnocení až na konci
function startMathExam(id) {
  const lesson = findLesson(id); if (!lesson || !lesson.test) return;
  if (lesson.start) lesson.start();
  L = { title: lesson.name, lessonId: id, queue: pick(lesson), idx: 0, firstWrong: new Set(), done: 0, start: Date.now(), exam: true, math: lesson.test, deadline: Date.now() + lesson.test.min * 60000, answers: [] };
  L.total = L.queue.length; view = 'lesson'; renderItem();
}
function startWrong() {
  const keys = shuffle(wrongKeys()).slice(0, 10);
  if (!keys.length) return;
  L = { title: 'Opakování chyb', lessonId: null, queue: keys.map(k => ITEMS[k]), idx: 0, firstWrong: new Set(), done: 0, start: Date.now(), exam: false };
  L.total = L.queue.length; view = 'lesson'; renderItem();
}
function startExam() {
  const pool = f => shuffle(Object.values(ITEMS).filter(f));
  const take = (arr, n, used) => arr.filter(x => !used.has(x.key)).slice(0, n).map(x => (used.add(x.key), x));
  const used = new Set(); let q = [];
  q = q.concat(take(pool(i => i.t === 'sql' && i.exam && ['sql4', 'sql6'].includes(i.lesson.id)), 1, used));
  q = q.concat(take(pool(i => i.t === 'sql' && i.exam && i.lesson.id === 'sql5'), 1, used));
  q = q.concat(take(pool(i => i.t === 'sql' && ['sql3', 'sql4', 'sql6', 'sql7'].includes(i.lesson.id)), 1, used));
  q = q.concat(take(pool(i => i.t === 'txt' && i.exam), 1, used));
  q = q.concat(take(pool(i => i.t === 'norm' && !i.schema), 1, used));
  q = q.concat(take(pool(i => i.t === 'ra' && ['ra2', 'ra3', 'ra4', 'ra5'].includes(i.lesson.id)), 1, used));
  q = q.concat(take(pool(i => (i.t === 'fill' || i.t === 'mc') && i.exam && i.section.id === 'teo'), 2, used));
  L = { title: 'Zkouškový simulátor', queue: shuffle(q.slice(0, 1).concat(shuffle(q.slice(1)))), idx: 0, firstWrong: new Set(), done: 0, start: Date.now(), exam: true, answers: [] };
  L.total = L.queue.length; view = 'lesson'; renderItem();
}

// ať klávesnice v mobilu nic sama neopravuje
const NOFIX = 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"';
// řádek „Co vypsat“ pod zadáním; '' = dopočítá se, až se načte SQL, null = úloha ho nemá
function wantHTML(it) {
  if (!['sql', 'ra', 'build'].includes(it.t)) return null;
  const ra = it.t === 'ra' || it.lang === 'ra';
  if (!ra && !SQL) { sqlReady.then(() => { const el = $('#want'); if (SQL && el && cur && cur.it === it) { el.innerHTML = wantHTML(it) || ''; el.hidden = !el.innerHTML; } }); return ''; }
  let note = '';
  try { note = outputNote(it, it.post ? null : runUser(ra ? 'ra' : 'sql', it.sol)); } catch (e) { }
  return note ? '<b>Co vypsat:</b> ' + md(note, esc) : null;
}
let cur = null; // stav aktuální úlohy
function renderItem() {
  const it = L.queue[L.idx];
  cur = { it, state: 'answer', sel: null, order: null, tokens: null, chosen: [], hint: 0, m: it.t === 'm' ? it.gen() : null };
  const prog = L.exam ? L.idx / L.total : L.done / L.total;
  let body = '';
  const tag = (it.exam ? '<span class="tag ex">Ze zkoušky</span>' : '') + (it.hard ? '<span class="tag hard">Expert</span>' : '') + '<span class="tag">' + esc(it.section.name) + ' · ' + esc(it.lesson.name) + '</span>';
  const kind = { mc: 'Vyber správnou odpověď', fill: 'Doplň odpověď', sql: 'Napiš SQL příkaz', ra: 'Napiš výraz relační algebry', txt: 'Napiš SQL příkazy', build: it.lang === 'ra' ? 'Poskládej výraz' : 'Poskládej dotaz', norm: it.schema ? 'Navrhni konceptuální schéma' : 'Znormalizuj tabulku', gap: 'Doplň chybějící části', cmds: 'Vypiš příkazy', m: cur.m && cur.m.kind }[it.t];
  body += '<div class="qhead"><p class="kind">' + kind + '</p><div class="tags">' + tag + '</div></div><h2 class="q">' + esc(cur.m ? cur.m.q : it.q) + '</h2>';
  const want = wantHTML(it);
  if (want !== null) body += '<p class="want" id="want"' + (want ? '' : ' hidden') + '>' + want + '</p>';
  if (dotNote(it)) body += '<p class="muted small">' + esc(dotNote(it)) + '</p>';
  if (it.t === 'mc') {
    if (it.tb) body += schemaBox(it.tb, it.tb.length === 1);
    if (it.code) body += '<pre class="qcode">' + esc(it.code) + '</pre>';
    if (it.er) body += erd(it.er);
    cur.order = shuffle(it.o.map((_, i) => i));
    body += '<div class="opts">' + cur.order.map((oi, k) => '<button class="opt" data-opt="' + oi + '"><kbd>' + (k + 1) + '</kbd><span>' + esc(it.o[oi]) + '</span></button>').join('') + '</div>';
  } else if (it.t === 'gap') {
    if (it.tb) body += schemaBox(it.tb);
    body += it.lang === 'ra' ? symBar(it.tb) : sqlBar(it.tb);
    let k = 0;
    body += '<div class="gapline">' + gapParts(it.sol).map(p => p.blank ? '<input class="gapin" data-g="' + (k++) + '" ' + NOFIX + ' style="width:' + Math.max(3, Math.max(...p.alts.map(a => a.length)) + 1.5) + 'ch" aria-label="Doplň">' : '<span>' + esc(p.text) + '</span>').join('') + '</div>';
  } else if (it.t === 'm') {
    body += '<div id="math"></div>';
  } else if (it.t === 'cmds') {
    body += '<textarea id="ans" class="code" rows="10" ' + NOFIX + ' placeholder="CREATE TABLE\nINSERT\n…"></textarea>';
  } else if (it.t === 'fill') {
    body += '<input id="ans" class="inp" ' + NOFIX + ' placeholder="Tvoje odpověď">';
  } else if (it.t === 'sql' || it.t === 'txt' || it.t === 'ra') {
    if (it.tb) body += schemaBox(it.tb);
    body += it.t === 'ra' ? symBar(it.tb) : sqlBar(it.tb);
    body += '<textarea id="ans" class="code" rows="' + (it.t === 'txt' ? 5 : 4) + '" ' + NOFIX + ' placeholder="' + (it.t === 'ra' ? 'např. POKOJ(Luzka > 2)[CisloPokoje]' : 'SELECT …') + '"></textarea>';
    if (it.t !== 'txt' && L.exam26) body += '<div class="runrow"><button class="btn ghost" data-syntax>Zkontrolovat syntaxi</button><span class="muted small">Jako na zkoušce: výsledek neuvidíš, jen jestli je dotaz zapsaný správně.</span></div><div id="preview"></div>';
    else if (it.t !== 'txt') body += '<div class="runrow"><button class="btn ghost" data-run>Spustit a ukázat výsledek</button><span class="muted small keys">Ctrl+Enter = zkontrolovat</span></div><div id="preview"></div>';
  } else if (it.t === 'build') {
    if (it.tb) body += schemaBox(it.tb);
    cur.tokens = shuffle(it.sol.split(' ').concat(it.extra || [])).map((w, i) => ({ w, i }));
    body += '<div class="slot" id="slot"></div><div class="bank" id="bank"></div>';
  } else if (it.t === 'norm') {
    body += '<p class="muted">' + (it.schema ? 'Entity jsou ve sloupcích. Zaškrtni, které atributy každá entita (tabulka) má, včetně cizích klíčů. Cizí klíč patří do obou propojených tabulek.' : 'Zaškrtni, do kterých tabulek atribut patří. Cizí klíč patří do obou propojených tabulek.') + '</p><div class="scroll"><table class="matrix"><thead><tr><th>Atribut</th>' + it.tables.map(t => '<th>' + esc(t.n) + '</th>').join('') + '</tr></thead><tbody>' +
      it.attrs.map((a, ai) => '<tr><td>' + esc(a) + '</td>' + it.tables.map((t, ti) => '<td><label class="chk"><input type="checkbox" data-a="' + ai + '" data-t="' + ti + '"><span></span></label></td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }
  const calcOn = cur.m && !DE_UI[cur.m.ui] && !['match', 'gaps', 'sheet', 'rel'].includes(cur.m.ui); // u přiřazování a cizího jazyka není co počítat, tabulka počítá sama
  const introBtn = !L.exam && it.lesson.intro ? '<button class="linkbtn" data-introm>Výklad</button>' : '';
  $('#main').innerHTML = '<section class="lesson"><div class="lbar"><button class="iconbtn" data-quit aria-label="Ukončit lekci">' + ICON.x + '</button><div class="pbar"><i style="width:' + (prog * 100) + '%"></i></div><span class="muted small' + (L.exam ? '' : ' ltitle') + '">' + (L.exam ? (L.idx + 1) + '/' + L.total : esc(L.title)) + '</span>' + (L.deadline ? '<span id="timer" class="timer">' + fmtLeft(L.deadline - Date.now()) + '</span>' : '') + (calcOn ? '<button class="linkbtn calcbtn" id="calcbtn" aria-expanded="false" aria-controls="calc">Kalkulačka</button>' : '') + introBtn + '</div><div class="qbox">' + body + '<div id="hintbox"></div></div></section>' +
    '<div class="check" id="check"><div class="check-in"><div id="fb"></div><div class="cbtns">' + (L.exam ? '<button class="btn ghost" data-skip>Přeskočit</button>' : '<button class="btn ghost" data-hint>Nápověda</button>') + '<button class="btn primary" id="go" data-check>' + (L.exam ? 'Odeslat odpověď' : 'Zkontrolovat') + '</button></div></div></div>' + (calcOn ? '<div id="calc" class="calc" role="group" aria-label="Kalkulačka" tabindex="-1" hidden></div>' : '');
  if (it.t === 'build') renderBuild();
  if (cur.m) cur.ui = (cur.m.ui === 'rel' ? mountRel : DE_UI[cur.m.ui] || mountEcon)(cur.m, $('#math'), clearWarn);
  if (calcOn) { resetCalc(); mountCalc($('#calcbtn'), $('#calc'), $('#math'), $('#check')); }
  const a = $('#ans') || $('.gapin') || $('#math input'); if (a && matchMedia('(pointer:fine)').matches) a.focus();
  renderTop();
  window.scrollTo(0, 0);
}
function renderBuild() {
  $('#slot').innerHTML = cur.chosen.length ? cur.chosen.map((t, k) => '<button class="tok on" data-unpick="' + k + '">' + esc(t.w) + '</button>').join('') : '<span class="muted">Klikej na dílky níže…</span>';
  $('#bank').innerHTML = cur.tokens.map(t => '<button class="tok' + (cur.chosen.includes(t) ? ' used' : '') + '" data-pick="' + t.i + '" ' + (cur.chosen.includes(t) ? 'disabled' : '') + '>' + esc(t.w) + '</button>').join('');
}
function answerText() { const a = $('#ans'); return a ? (a.matches('.code') ? plainPunct(a.value) : a.value) : ''; }
const SYMS = ['*', '×', '∪', '∩', '\\', '÷', '<*', '*>', '!<*', '!*>', '∧', '∨', '¬', '{ }', '[ ]', '( )', "' '", '⟨ → ⟩'];
const SQL_SYMS = ["' '", ',', '(', ')', '=', '<', '>', '*', '%', '.', ';'];
const SQL_WORDS = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'JOIN', 'ON', 'GROUP BY', 'HAVING', 'ORDER BY', 'DESC', 'DISTINCT', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'LIKE', 'BETWEEN', 'IS NULL', 'AS'];
const symBtns = a => a.map(s => '<button class="symb" data-sym="' + esc(s) + '">' + esc(s) + '</button>').join('');
// řádek s názvy tabulek a sloupců, ukáže se jen na dotykových zařízeních
const nameBar = tb => tb && tb.length ? '<div class="sym touch line" role="group" aria-label="Tabulky a sloupce">' + symBtns([...new Set(tb.flatMap(n => [n, ...DB[n].cols]))]) + '</div>' : '';
function symBar(tb) { return '<div class="sym">' + symBtns(SYMS) + '</div>' + nameBar(tb); }
function sqlBar(tb) { return '<div class="sym touch line" role="group" aria-label="Znaky">' + symBtns(SQL_SYMS) + '</div><div class="sym touch line" role="group" aria-label="Klíčová slova">' + symBtns(SQL_WORDS) + '</div>' + nameBar(tb); }
function gapValues() { return [...document.querySelectorAll('.gapin')].map(i => plainPunct(i.value)); }
function showHint() {
  const it = cur.it, steps = cur.m && mathHints(cur.m), max = steps ? steps.length : HINT_STEPS[it.t] || 1;
  if (cur.hint >= max) return check(true);
  cur.hint++;
  const h = steps ? steps[cur.hint - 1] : hint(it, cur.hint);
  if (h.out) cur.ui.hide(h.out);
  if (h.hide) h.hide.forEach(i => { const b = document.querySelector('.opt[data-opt="' + i + '"]'); if (b) { b.disabled = true; b.classList.add('gone'); if (cur.sel === i) cur.sel = null; } });
  $('#hintbox').insertAdjacentHTML('beforeend', '<div class="hint"><b>Nápověda ' + cur.hint + '/' + (max + 1) + ':</b> ' + esc(h.text).replace(/`([^`]+)`/g, '<code>$1</code>') + (h.code ? '<pre>' + esc(h.code) + '</pre>' : '') + '</div>');
  const hb = $('[data-hint]'); if (hb) hb.textContent = cur.hint >= max ? 'Ukázat řešení' : 'Další nápověda';
}

function evaluate(it, skip) {
  if (it.t === 'm') return cur.ui.check(skip);
  // vrací { ok, html } – html = co ukázat jako správné řešení / rozdíl
  if (it.t === 'mc') { return { ok: cur.sel === it.a, sol: esc(it.o[it.a]) }; }
  if (it.t === 'fill') { return { ok: G.checkFill(answerText(), it.a), sol: esc(it.a[0].toUpperCase()) }; }
  if (it.t === 'cmds') {
    const c = countCommands(answerText(), it.grp);
    return { ok: c.n >= it.need, score: Math.min(1, c.n / it.need), sol: '<pre>' + esc(it.sol) + '</pre>', note: 'Uznáno ' + c.n + ' z ' + it.need + (c.n ? ': ' + c.found.join(', ') : '') + '.' };
  }
  if (it.t === 'txt' && quoteProblem(answerText())) return { ok: false, sol: '<pre>' + esc(it.sol) + '</pre>', retry: [quoteProblem(answerText())] };
  if (it.t === 'txt') { const c = G.checkTxt(answerText(), it.checks); return { ok: c.ok, sol: '<pre>' + esc(it.sol) + '</pre>', note: c.ok ? '' : 'Chybí nebo nesedí ' + c.missing + ' z ' + c.total + ' částí řešení.' }; }
  if (it.t === 'gap') {
    const vals = gapValues(), c = checkGap(it.sol, vals);
    const quote = vals.map(quoteProblem).find(Boolean);
    if (quote) return { ok: false, sol: '<pre>' + esc(gapSolution(it.sol)) + '</pre>', retry: [quote] };
    document.querySelectorAll('.gapin').forEach((inp, i) => { const ok = c.res[i] && !c.typos.some(t => t.i === i); inp.classList.toggle('gok', ok); inp.classList.toggle('gbad', !ok); });
    if (c.ok && c.typos.length) return { ok: false, sol: '<pre>' + esc(gapSolution(it.sol)) + '</pre>', retry: c.typos.map(typoText) };
    const bad = c.res.map((ok, i) => ok ? null : i).filter(i => i !== null);
    const blanks = gapParts(it.sol).filter(p => p.blank);
    const note = c.ok ? '' : bad.map(i => (vals[i].trim() ? '„' + vals[i].trim() + '“' : 'Prázdné políčko') + ' → správně „' + blanks[i].alts[0] + '“').join(', ');
    return { ok: c.ok, sol: '<pre>' + esc(gapSolution(it.sol)) + '</pre>', note };
  }
  if (it.t === 'build') {
    const s = cur.chosen.map(t => t.w).join(' ');
    let ok;
    if (it.lang === 'ra') {
      ok = s.replace(/\s+/g, '') === it.sol.replace(/\s+/g, '');
      if (!ok) { try { ok = G.sameResult(RA.run(s, DB), RA.run(it.sol, DB), false); } catch (e) { } }
      return { ok, sol: '<pre>' + esc(it.sol.replace(/ ([\])}]|,)/g, '$1').replace(/([\[({]) /g, '$1')) + '</pre>' };
    }
    ok = G.normTokens(s) === G.normTokens(it.sol);
    if (!ok && SQL) { try { ok = G.sameResult(runUser('sql', s), runSQL(it.sol), false); } catch (e) { } }
    return { ok, sol: '<pre>' + esc(it.sol) + ';</pre>' };
  }
  if (it.t === 'norm') {
    const boxes = [...document.querySelectorAll('.matrix input')];
    const user = it.tables.map((t, ti) => new Set(boxes.filter(b => b.checked && +b.dataset.t === ti).map(b => it.attrs[+b.dataset.a])));
    const fits = sol => sol.every((t, ti) => t.a.length === user[ti].size && t.a.every(a => user[ti].has(a)));
    const ok = fits(it.tables) || (it.alt || []).some(fits);
    const part = sol => sol.filter((t, ti) => t.a.length === user[ti].size && t.a.every(a => user[ti].has(a))).length / sol.length;
    const score = Math.max(part(it.tables), ...(it.alt || []).map(part));
    return { ok, score, sol: '<pre>' + it.tables.map(t => esc(t.n) + '(' + t.a.map(esc).join(', ') + ')').join('\n') + '</pre>' };
  }
  if (it.t === 'sql') {
    const exp = runSQL(it.sol, it.post);
    let got = null, err = null;
    let rawErr = null;
    try { got = runUser('sql', answerText(), it.post); } catch (e) { err = czErr(e.message); rawErr = e.message; }
    const ok = !err && G.sameResult(got, exp, !!it.ord);
    const tips = ok ? [] : rawErr ? explainSQLError(rawErr, answerText()) : diagnoseSQL(it, answerText(), got, exp);
    const retry = ok ? null : err ? tips : onlyTypos(it, 'sql', exp);
    return { ok, retry, sol: '<pre>' + esc(it.sol) + '</pre>', tips, cmp: ok ? '' : '<div class="cmp"><div><h4>Tvůj výsledek</h4>' + (got ? table(got, 12) : '<p class="muted">—</p>') + '</div><div><h4>Očekávaný výsledek</h4>' + table(exp, 12) + '</div></div>' };
  }
  if (it.t === 'ra') {
    const exp = RA.run(it.sol, DB);
    let got = null, err = null;
    try { got = runUser('ra', answerText()); } catch (e) { err = e.message; }
    const ok = !err && G.sameResult(got, exp, false);
    const tips = ok ? [] : err ? [err].concat(diagnoseRA(it, answerText(), null, null)).slice(0, 3) : diagnoseRA(it, answerText(), got, exp);
    const retry = ok ? null : err ? [err] : onlyTypos(it, 'ra', exp);
    return { ok, retry, sol: '<pre>' + esc(it.sol) + '</pre>', tips, cmp: ok ? '' : '<div class="cmp"><div><h4>Tvůj výsledek</h4>' + (got ? table(got, 12) : '<p class="muted">—</p>') + '</div><div><h4>Očekávaný výsledek</h4>' + table(exp, 12) + '</div></div>' };
  }
}
// dotaz je dobře až na velikost písmen nebo diakritiku v textu → upozornění, jinak null
function onlyTypos(it, lang, exp) {
  const { fixed, typos } = repairLiterals(answerText(), it.sol);
  if (!typos.length) return null;
  try { return G.sameResult(runUser(lang, fixed, it.post), exp, lang === 'sql' && !!it.ord) ? typos.map(typoText) : null; } catch (e) { return null; }
}
// výsledek tlačítka Spustit; prázdný výsledek rovnou vysvětlí překlep v hodnotě
function runPreview(lang, src, r, max) {
  const tips = !r.values.length && !(L && L.exam) && (lang === 'ra' || /^\s*SELECT\b/i.test(src)) ? literalAdvice(src) : [];
  return table(r, max) + (tips.length ? '<ul class="tips warnbox">' + tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '');
}
function clearWarn() { const c = $('#check.warn'); if (c) { c.classList.remove('warn'); $('#fb').innerHTML = ''; } }
function hasAnswer(it) {
  if (it.t === 'mc') return cur.sel !== null;
  if (it.t === 'build') return cur.chosen.length > 0;
  if (it.t === 'gap') return gapValues().some(v => v.trim());
  if (it.t === 'norm') return !!document.querySelector('.matrix input:checked');
  return answerText().trim().length > 0;
}
const PRAISE = ['Správně!', 'Výborně!', 'Přesně tak!', 'Skvělé!', 'Paráda!'];
function check(skip) {
  const it = cur.it;
  const miss = cur.ui && !skip ? cur.ui.ready() : '';
  if (miss) { clearWarn(); $('#fb').innerHTML = '<p class="muted">' + esc(miss) + '</p>'; return; }
  if (!skip && !cur.ui && !hasAnswer(it)) { const f = $('#fb'); f.innerHTML = '<p class="muted">Nejdřív odpověz.</p>'; return; }
  if ((it.t === 'sql' || it.t === 'build') && !SQL) { $('#fb').innerHTML = '<p class="muted">' + (sqlErr ? 'SQL engine se nenačetl – obnov stránku.' : 'Ještě načítám SQL engine, zkus to za chvilku.') + '</p>'; return; }
  let r;
  try { r = skip ? Object.assign(evaluate(it, true), { ok: false, note: '', cmp: '' }) : evaluate(it); } catch (e) { r = { ok: false, sol: '', note: 'Chyba: ' + e.message }; }
  if (r.retry && r.retry.length && !skip && !L.exam && !cur.warned) {
    // chyba zápisu: poprvé jen upozornit, podruhé v téže úloze se počítá jako špatná odpověď
    cur.warned = true;
    $('#check').classList.add('warn');
    $('#fb').innerHTML = '<h3>Oprav zápis a zkus to znovu</h3><ul class="tips">' + r.retry.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul><p class="muted small">Teď se to nepočítá. Další chyba v zápisu u téhle úlohy už bude špatně.</p>';
    return;
  }
  if (r.retry && !r.tips) r.tips = r.retry;
  clearWarn();
  cur.state = 'feedback';
  if (L.exam) { L.answers.push({ it, m: cur.m, ok: r.ok, r, skip, given: skip ? '' : cur.m ? r.given || (L.eco ? mathGiven() : '') : givenText(it) }); return next(); }
  if (r.ok) {
    L.done++; S.ok[it.key] = 1; delete S.wrong[it.key];
    if (cur.hint) L.firstWrong.add(it.key);
  } else {
    L.firstWrong.add(it.key); S.wrong[it.key] = 1; L.queue.push(it);
  }
  save();
  document.querySelectorAll('.opt').forEach(b => { const oi = +b.dataset.opt; if (oi === it.a) b.classList.add('right'); else if (oi === cur.sel) b.classList.add('wrong'); b.disabled = true; });
  const ch = $('#check'); ch.classList.add(r.ok ? 'good' : 'bad');
  $('#fb').innerHTML = '<h3>' + (r.ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : skip ? 'Správné řešení' : 'Ne tak úplně') + '</h3>' +
    (r.note ? '<p class="note">' + esc(r.note) + '</p>' : '') +
    (r.tips && r.tips.length && !skip ? '<ul class="tips">' + r.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '') +
    (!r.ok || r.self || it.t === 'sql' || it.t === 'ra' || it.t === 'txt' ? '<div class="sol"><span>' + (r.ok || r.self ? 'Vzorové řešení' : 'Správně') + ':</span> ' + (r.brief || r.sol) + '</div>' : '') +
    (r.cmp || '') + '<p class="ex">' + esc((cur.m || it).ex || '') + '</p>' + pairHTML(it) + (r.ok ? '' : '<p class="muted small">Úloha se ti ještě jednou vrátí na konci lekce' + (cur.m && !it.st && !it.lesson.test ? (/^d(e\d|m|q|t|l)$/.test(it.section.id) ? ' s jiným zadáním' : ' s jinými čísly') : '') + '.</p>');
  $('.cbtns').innerHTML = '<button class="btn ' + (r.ok ? 'ok' : 'no') + '" id="go" data-next>Pokračovat</button>';
  $('#go').focus();
  const pb = $('.pbar i'); if (pb) pb.style.width = (L.done / L.total * 100) + '%';
}
const mathGiven = () => cur.ui.given ? cur.ui.given() : [...document.querySelectorAll('#math .mi')].map(x => x.matches('select') ? x.selectedOptions[0].textContent : x.value).join('; ') || [...document.querySelectorAll('#math .opt.sel span')].map(x => x.textContent).join('; ');
function givenText(it) { return it.t === 'm' ? mathGiven() : it.t === 'mc' ? (cur.sel !== null ? it.o[cur.sel] : '') : it.t === 'build' ? cur.chosen.map(t => t.w).join(' ') : it.t === 'gap' ? gapValues().join(' | ') : answerText(); }
function pairHTML(it) {
  if (it.t !== 'sql' && it.t !== 'ra') return '';
  if (it.eq) {
    const sq = it.t === 'sql' ? it.sol : it.eq, ra = it.t === 'ra' ? it.sol : it.eq;
    return '<div class="pair small2"><div><span class="lang sqlc">SQL</span><pre>' + esc(sq) + '</pre></div><div><span class="lang rac">Relační algebra</span><pre>' + esc(ra) + '</pre></div></div>';
  }
  if (it.t === 'sql' && hasAggregate(it.sol)) return '<p class="muted small">V čisté relační algebře se tento dotaz zapsat nedá – agregace a GROUP BY v ní nejsou.</p>';
  return '';
}
function next() {
  L.idx++;
  if (L.idx >= L.queue.length) return L.exam ? finishExam() : finishLesson();
  renderItem();
}
function finishLesson() {
  const firstOk = L.total - L.firstWrong.size, acc = Math.round(firstOk / L.total * 100);
  const xp = 10 + firstOk * 2 + (L.firstWrong.size === 0 ? 5 : 0);
  addXp(xp);
  if (L.lessonId) { const st = S.lessons[L.lessonId] || { done: 0 }; st.done++; st.best = Math.max(st.best || 0, acc); S.lessons[L.lessonId] = st; save(); }
  const mins = Math.max(1, Math.round((Date.now() - L.start) / 60000));
  renderTop();
  $('#main').innerHTML = '<section class="done band"><div class="burst">' + ICON.crown + '</div><h1>' + (acc === 100 ? 'Bez jediné chyby!' : 'Lekce hotová!') + '</h1><p class="lead">' + esc(L.title) + '</p>' +
    '<div class="kpis"><div><b>+' + xp + '</b><span>XP</span></div><div><b>' + acc + ' %</b><span>napoprvé správně</span></div><div><b>' + curStreak() + '</b><span>' + (curStreak() === 1 ? 'den v řadě' : 'dní v řadě') + '</span></div><div><b>' + mins + ' min</b><span>čas</span></div></div>' +
    '<div class="actions center">' + (L.lessonId ? '<button class="btn ghost big" data-go="' + L.lessonId + '">Zopakovat lekci</button>' : '') + '<button class="btn primary big" data-home>Pokračovat</button></div></section>';
  L = null;
}
function finishExam() {
  if (L.math) return finishMathExam();
  if (L.exam26) return finishExam26();
  const n = L.answers.length, ok = L.answers.filter(a => a.ok).length, pct = Math.round(ok / n * 100);
  const grade = pct >= 90 ? 1 : pct >= 75 ? 2 : pct >= 60 ? 3 : 4;
  const words = { 1: 'výborně', 2: 'velmi dobře', 3: 'dobře', 4: 'nedostatečně' };
  L.answers.forEach(a => { if (a.ok) { S.ok[a.it.key] = 1; delete S.wrong[a.it.key]; } else S.wrong[a.it.key] = 1; });
  addXp(ok * 5);
  S.exams.push({ d: today(), pct }); S.exams = S.exams.slice(-20); save();
  const mins = Math.max(1, Math.round((Date.now() - L.start) / 60000));
  renderTop();
  $('#main').innerHTML = '<section class="done band"><h1>Známka ' + grade + ' – ' + words[grade] + '</h1><p class="lead">' + ok + ' z ' + n + ' správně (' + pct + ' %) za ' + mins + ' min. +' + (ok * 5) + ' XP</p>' +
    '<p class="muted">Orientační hodnocení: 90 % = 1, 75 % = 2, 60 % = 3. Chybné otázky najdeš v „Opakovat chyby“.</p>' +
    '<ol class="review">' + L.answers.map(a => '<li class="' + (a.ok ? 'ok' : 'no') + '"><p class="q2"><b>' + (a.ok ? 'Správně' : 'Špatně') + '</b> · ' + esc((a.m || a.it).q) + '</p>' + (a.m && (a.m.text || a.m.eqs) ? '<p class="small">' + esc([a.m.text, ...(a.m.eqs || [])].filter(Boolean).join('; ')) + '</p>' : '') +
      (a.it.t !== 'norm' ? '<p class="small muted">Tvoje odpověď:</p><pre>' + esc(a.given || '(bez odpovědi)') + '</pre>' : '') +
      (a.ok ? '' : '<p class="small muted">Řešení:</p>' + a.r.sol + (a.r.note ? '<p class="note">' + esc(a.r.note) + '</p>' : '') + (a.r.tips && a.r.tips.length && a.given ? '<ul class="tips">' + a.r.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '')) + '<p class="ex">' + esc((a.m || a.it).ex) + '</p></li>').join('') + '</ol>' +
    '<div class="actions center"><button class="btn ghost big" ' + (L.eco ? 'data-ecoexam' : 'data-exam') + '>Další varianta</button><button class="btn primary big" data-home>Domů</button></div></section>';
  L = null;
}

// ---------- ekonomie: test nanečisto; otázky k ústní pro každý kurz, který je má ----------
function startEcoExam() {
  if (ECO_EXAM) return startMathExam(ECO_EXAM);
  const ls = ECON_SECTIONS.flatMap(s => s.lessons), one = ls.map(l => shuffle(l.items)[0]);
  const rest = shuffle(ls.flatMap(l => l.items).filter(i => !one.includes(i)));
  const calc = rest.filter(i => i.t === 'm' && !i.st);
  L = { title: 'Test nanečisto', queue: shuffle(one.concat(calc.slice(0, 5))), idx: 0, firstWrong: new Set(), done: 0, start: Date.now(), exam: true, eco: true, answers: [] };
  L.total = L.queue.length; view = 'lesson'; renderItem();
}
// co uživatel u ústní umí, je v S.ok pod klíčem course.oral.key:číslo otázky
const orals = () => course.oral.groups.flatMap(g => g.items.map(x => ({ ...x, g: g.name })));
const oralKey = n => course.oral.key + ':' + n;
function oralKnown() { return orals().filter(x => S.ok[oralKey(x.n)]).length; }
const oralAnswer = x => '<ul>' + x.a.map(a => '<li>' + md(a, esc) + '</li>').join('') + '</ul>' + (x.graph ? chart(x.graph) : '');
function renderOral() {
  view = 'oral'; renderTop();
  $('#main').innerHTML = '<section class="band cheat oral"><div class="lbar"><button class="iconbtn" data-home aria-label="Zpět">' + ICON.x + '</button><h1>Otázky k ústní</h1></div>' +
    '<p class="lead">Vylosuj si otázku, odpověz nahlas a teprve potom ukaž odpověď. Losují se hlavně ty, které ještě neumíš.</p>' +
    '<div id="draw" class="draw">' + drawIdle() + '</div>' +
    '<p class="muted small">Umíš ' + oralKnown() + ' z ' + orals().length + '. ' + esc(course.oral.note || '') + '</p>' +
    '<nav class="toc">' + course.oral.groups.map((g, i) => '<a href="#or' + i + '">' + esc(g.name) + '</a>').join('') + '</nav>' +
    course.oral.groups.map((g, i) => '<h2 class="th" id="or' + i + '">' + esc(g.name) + '</h2>' + g.items.map(x => '<details class="qa"><summary><span class="no">' + x.n + '</span><span>' + esc(x.q) + '</span>' + (S.ok[oralKey(x.n)] ? '<span class="know">umím</span>' : '') + '</summary>' + oralAnswer(x) + '</details>').join('')).join('') + '</section>';
  window.scrollTo(0, 0);
}
const drawIdle = () => '<button class="btn primary big" data-odraw>Vylosovat otázku</button>';
let oralNow = 0;
function drawOral() {
  const left = orals().filter(x => !S.ok[oralKey(x.n)]), pool = (left.length ? left : orals()).filter((x, i, a) => a.length < 2 || x.n !== oralNow);
  const x = shuffle(pool)[0]; oralNow = x.n;
  $('#draw').innerHTML = '<p class="kind">' + esc(x.g) + ' · otázka ' + x.n + '</p><h2 class="q">' + esc(x.q) + '</h2><div class="actions"><button class="btn primary" data-oshow>Ukázat odpověď</button><button class="btn ghost" data-odraw>Jinou otázku</button></div>';
}
function showOral() {
  const x = orals().find(o => o.n === oralNow);
  $('#draw').innerHTML = '<p class="kind">' + esc(x.g) + ' · otázka ' + x.n + '</p><h2 class="q">' + esc(x.q) + '</h2>' + oralAnswer(x) + '<div class="actions"><button class="btn ok" data-oknow="1">Umím</button><button class="btn ghost" data-oknow="0">Ještě neumím</button></div>';
}
function markOral(yes) {
  const k = oralKey(oralNow);
  if (yes) { if (!S.ok[k]) { S.ok[k] = 1; addXp(2); } } else delete S.ok[k];
  save(); renderOral(); drawOral();
}

// ---------- kartičky s pojmy ----------
// naučená kartička je v S.ok pod klíčem k-<id lekce>:<pořadí pojmu>
const allCards = () => course.cards.flatMap(d => d.words.map((w, i) => ({ w, k: 'k-' + d.id + ':' + i, d })));
function cardsKnown() { return allCards().filter(c => S.ok[c.k]).length; }
let K = null; // { topic id lekce nebo '', rev význam → pojem, q fronta, open, all opakuju i naučené }
function startCards(topic = '', rev = false) {
  const pool = allCards().filter(c => !topic || c.d.id === topic), left = pool.filter(c => !S.ok[c.k]);
  K = { topic, rev, q: shuffle(left.length ? left : pool), open: false, all: !left.length };
  renderCards(); window.scrollTo(0, 0);
}
function renderCards() {
  view = 'cards'; renderTop();
  const pool = allCards().filter(c => !K.topic || c.d.id === K.topic), known = pool.filter(c => S.ok[c.k]).length, c = K.q[0];
  const side = c && (K.rev ? [c.w[1], c.w[0]] : [c.w[0], c.w[1]]);
  $('#main').innerHTML = '<section class="lesson cards-v"><div class="lbar"><button class="iconbtn" data-home aria-label="Zpět">' + ICON.x + '</button><div class="pbar"><i style="width:' + (known / pool.length * 100) + '%"></i></div><span class="muted small">Umíš ' + known + ' z ' + pool.length + '</span></div>' +
    '<div class="ktools"><select id="ktopic" class="mi wide" aria-label="Téma"><option value="">Všechna témata</option>' + course.cards.map(d => '<option value="' + d.id + '"' + (d.id === K.topic ? ' selected' : '') + '>' + esc(d.name) + '</option>').join('') + '</select>' +
    '<button class="btn ghost" data-krev>' + (K.rev ? 'Význam → pojem' : 'Pojem → význam') + '</button></div>' +
    (c ? '<button class="kcard' + (K.open ? ' open' : '') + '" data-kflip aria-live="polite"><small>' + esc(c.d.name) + '</small><span class="' + (K.rev ? 'kmean' : 'kterm') + '">' + esc(side[0]) + '</span>' +
      (K.open ? '<span class="kback ' + (K.rev ? 'kterm' : 'kmean') + '">' + esc(side[1]) + '</span>' + (c.w[2] ? '<em>' + esc(c.w[2]) + '</em>' : '') : '<i>Klepni a otoč</i>') + '</button>' +
      '<div class="actions kact">' + (K.open ? '<button class="btn no" data-kknow="0">Ještě ne</button><button class="btn ok" data-kknow="1" id="kgo">Umím</button>' : '<button class="btn primary big" data-kflip id="kgo">Otočit</button>') + '</div>' +
      '<p class="muted small keys">Mezerník otočí, šipka vpravo = umím, vlevo = ještě ne.</p>'
      : '<div class="kdone"><h2>' + (K.topic ? 'Tohle téma máš hotové' : 'Umíš všechny pojmy') + '</h2><div class="actions center"><button class="btn primary big" data-kagain>Projít znovu</button><button class="btn ghost big" data-home>Zpět na kurz</button></div></div>') + '</section>';
  const g = $('#kgo'); if (g) g.focus({ preventScroll: true });
}
function flipCard() { if (K.q.length) { K.open = !K.open; renderCards(); } }
function gradeCard(yes) {
  if (!K.open || !K.q.length) return;
  const c = K.q.shift(); K.open = false;
  if (yes) { if (!S.ok[c.k]) { S.ok[c.k] = 1; addXp(1); } }
  else { delete S.ok[c.k]; K.q.splice(Math.min(3, K.q.length), 0, c); } // vrátí se za chvilku
  save(); renderCards();
}
document.addEventListener('change', e => { if (e.target.id === 'ktopic') startCards(e.target.value, K.rev); });

// ---------- zkouška 2026: 9 úloh, 90 minut, 30 bodů ----------
const EXAM_MIN = 90, EXAM_PASS = 10;
const WEIGHT = it => it.t === 'norm' ? 6 : 3;
const fmtLeft = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
function startExam26() {
  const inL = id => i => i.lesson.id === id;
  const pool = f => shuffle(Object.values(ITEMS).filter(f));
  const en = i => (i.tb || []).includes('STUDENT');
  const q = [].concat(
    pool(i => inL('zk3')(i) && i.t === 'sql' && !i.hard).slice(0, 4),
    pool(i => inL('zk3')(i) && i.t === 'sql' && i.hard).slice(0, 1),
    pool(i => inL('zk5')(i) && !en(i)).slice(0, 1),
    pool(i => inL('zk5')(i) && en(i)).slice(0, 1),
    pool(i => inL('zk4')(i) && i.t === 'cmds' && i.need === 10).slice(0, 1),
    pool(i => inL('zk6')(i) && i.t === 'norm').slice(0, 1));
  L = { title: 'Zkouška 2026', queue: q, idx: 0, firstWrong: new Set(), done: 0, start: Date.now(), exam: true, exam26: true, deadline: Date.now() + EXAM_MIN * 60000, answers: [] };
  L.total = L.queue.length; view = 'lesson'; renderItem();
}
function solHTML(it) {
  if (it.t === 'norm') return '<pre>' + it.tables.map(t => esc(t.n) + '(' + t.a.map(esc).join(', ') + ')').join('\n') + '</pre>';
  if (it.t === 'mc') return esc(it.o[it.a]);
  return '<pre>' + esc(it.sol) + '</pre>';
}
function timeUp() {
  if (!L || !(L.exam26 || L.math)) return;
  if (L.math) {
    if (cur && cur.state === 'answer') check(!!cur.ui && !!cur.ui.ready() && !!cur.ui.ready()); // druhé volání: rozdělaná tabulka se počítá i neúplná
    while (L && L.idx < L.queue.length) { L.timedOut = true; check(true); }
    return;
  }
  if (cur && cur.state === 'answer') {
    cur.state = 'feedback';
    let r = null;
    try { if (hasAnswer(cur.it)) r = evaluate(cur.it); } catch (e) { r = null; }
    L.answers.push({ it: cur.it, ok: r ? r.ok : false, r: r || { sol: solHTML(cur.it) }, given: r ? givenText(cur.it) : '' });
  }
  for (let i = L.idx + 1; i < L.queue.length; i++) L.answers.push({ it: L.queue[i], ok: false, r: { sol: solHTML(L.queue[i]) }, given: '' });
  L.timedOut = true;
  finishExam();
}
setInterval(() => {
  if (!L || !L.deadline || view !== 'lesson') return;
  const left = L.deadline - Date.now(), el = $('#timer');
  if (el) { el.textContent = fmtLeft(left); el.classList.toggle('low', left < 10 * 60000); }
  if (left <= 0) timeUp();
}, 1000);
const pts1 = x => String(Math.round(x * 10) / 10).replace('.', ',');
function finishMathExam() {
  const E = L, { pass, min } = L.math, id = L.lessonId;
  E.answers.forEach(a => { a.max = a.it.pts || 5; a.pts = a.skip ? 0 : a.r.self ? null : Math.round(a.max * (a.r.score ?? (a.ok ? 1 : 0)) * 2) / 2; });
  const max = E.answers.reduce((s, a) => s + a.max, 0), ok = E.answers.filter(a => a.ok).length, mins = Math.min(min, Math.max(1, Math.round((Date.now() - E.start) / 60000))), need = Math.round(pass / 100 * max);
  E.answers.forEach(a => { if (a.ok) S.ok[a.it.key] = 1; });
  addXp(ok * 5); save(); renderTop();
  const sum = () => E.answers.reduce((s, a) => s + (a.pts || 0), 0);
  const head = () => { const p = sum(), left = E.answers.filter(a => a.pts === null).length; return '<h1>' + pts1(p) + ' / ' + max + ' bodů</h1><p class="lead">' + (left ? 'Ještě si ohodnoť vlastní odpovědi (' + left + '), porovnej je se vzorem níže.' : p >= need ? 'Test bys udělal, minimum je ' + need + '.' : 'Pod minimem ' + need + ' bodů. Projdi si řešení a zkus to znovu.') + '</p>'; };
  $('#main').innerHTML = '<section class="done band"><div id="mscore">' + head() + '</div><p class="muted">' + (E.timedOut ? 'Čas vypršel. ' : '') + mins + ' min z ' + min + '. +' + ok * 5 + ' XP. ' + (courseOf(id).id === 'de' ? '' : 'Body jsou orientační, u zkoušky opravuje postup i vyučující.') + '</p>' +
    '<ol class="review">' + E.answers.map((a, i) => '<li class="' + (a.ok ? 'ok' : 'no') + '"><p class="q2"><b data-mp="' + i + '">' + (a.pts === null ? '? / ' : pts1(a.pts) + ' / ') + a.max + ' b</b> · ' + esc(a.m ? a.m.q : a.it.q) + '</p>' +
      (a.skip ? '<p class="note">Bez odpovědi.</p>' : a.r.note ? '<p class="note">' + esc(a.r.note) + '</p>' : '') + (a.given ? '<p class="small muted">Tvoje odpověď:</p><pre>' + esc(a.given) + '</pre>' : '') +
      (a.ok && !a.r.self ? '' : '<div class="sol"><span>' + (a.r.self ? 'Vzor' : 'Správně') + ':</span> ' + a.r.sol + '</div>') + '<p class="ex">' + esc((a.m || a.it).ex || '') + '</p>' +
      (a.r.self && !a.skip ? '<div class="runrow" role="group" aria-label="Ohodnoť se">' + [['Mám to', 1], ['Napůl', .5], ['Nemám', 0]].map(([n, k]) => '<button class="btn ghost" data-self="' + i + '" data-k="' + k + '">' + n + '</button>').join('') + '</div>' : '') + '</li>').join('') + '</ol>' +
    '<div class="actions center"><button class="btn ghost big" data-mathexam="' + id + '">Zkusit znovu</button><button class="btn primary big" data-home>Domů</button></div></section>';
  $('#main .review').onclick = ev => {
    const b = ev.target.closest('[data-self]'); if (!b) return;
    const a = E.answers[+b.dataset.self]; a.pts = a.max * +b.dataset.k;
    b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('[data-mp="' + b.dataset.self + '"]').textContent = pts1(a.pts) + ' / ' + a.max + ' b'; $('#mscore').innerHTML = head();
  };
  L = null; window.scrollTo(0, 0);
}
function finishExam26() {
  const half = x => Math.round(x * 2) / 2;
  L.answers.forEach(a => { a.max = WEIGHT(a.it); a.pts = half(a.max * (a.r.score != null ? a.r.score : a.ok ? 1 : 0)); });
  const pts = L.answers.reduce((s, a) => s + a.pts, 0), max = L.answers.reduce((s, a) => s + a.max, 0);
  L.answers.forEach(a => { if (a.ok) { S.ok[a.it.key] = 1; delete S.wrong[a.it.key]; } else S.wrong[a.it.key] = 1; });
  const xp = Math.round(pts * 2); addXp(xp);
  S.exams.push({ d: today(), pct: Math.round(pts / max * 100), pts }); S.exams = S.exams.slice(-20); save();
  const mins = Math.max(1, Math.round((Date.now() - L.start) / 60000)), pass = pts >= EXAM_PASS;
  renderTop();
  $('#main').innerHTML = '<section class="done band"><h1>' + String(pts).replace('.', ',') + ' / ' + max + ' bodů</h1><p class="lead">' + (pass ? 'Test bys udělal (minimum je ' + EXAM_PASS + ' bodů).' : 'Pod minimem ' + EXAM_PASS + ' bodů – projdi si řešení níže a zkus další variantu.') + '</p>' +
    '<p class="muted">' + (L.timedOut ? 'Čas vypršel. ' : '') + mins + ' min z ' + EXAM_MIN + '. +' + xp + ' XP. Body jsou orientační: SQL a RA se tu hodnotí podle výsledku (na zkoušce opravuje i vyučující a může dát částečné body), seznam příkazů a schéma dostanou body poměrně.</p>' +
    '<ol class="review">' + L.answers.map(a => '<li class="' + (a.ok ? 'ok' : 'no') + '"><p class="q2"><b>' + String(a.pts).replace('.', ',') + ' / ' + a.max + ' b</b> · ' + esc(a.it.q) + '</p>' +
      (a.it.t !== 'norm' ? '<p class="small muted">Tvoje odpověď:</p><pre>' + esc(a.given || '(bez odpovědi)') + '</pre>' : '') +
      (a.r.note ? '<p class="note">' + esc(a.r.note) + '</p>' : '') +
      (a.ok ? '' : '<p class="small muted">Řešení:</p>' + a.r.sol + (a.r.tips && a.r.tips.length && a.given ? '<ul class="tips">' + a.r.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '')) + '<p class="ex">' + esc(a.it.ex) + '</p></li>').join('') + '</ol>' +
    '<div class="actions center"><button class="btn ghost big" data-exam26>Další varianta</button><button class="btn primary big" data-home>Domů</button></div></section>';
  L = null; window.scrollTo(0, 0);
}

// ---------- stránka o zkoušce ----------
function renderExamInfo() {
  view = 'examinfo'; renderTop();
  const I = EXAM_INFO, M = MOODLE_INFO, best = S.exams.filter(e => e.pts != null);
  const row = r => '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>';
  $('#main').innerHTML = '<section class="band cheat"><div class="lbar"><button class="iconbtn" data-home aria-label="Zpět">' + ICON.x + '</button><h1>Zkouška 2026</h1></div>' +
    '<p class="lead">' + esc(I.sources) + '</p>' +
    '<div class="actions"><button class="btn primary big" data-exam26>Spustit cvičný test (90 min)</button><button class="btn ghost big" data-theory>Teorie k ústní</button></div>' +
    (best.length ? '<p class="muted small">Tvoje poslední pokusy: ' + best.slice(-5).map(e => String(e.pts).replace('.', ',') + ' b').join(' · ') + '</p>' : '') +
    '<h2>Z čeho se zkouška skládá</h2><table class="stack ref"><thead><tr><th>Část</th><th>Body</th><th>Co tam je</th></tr></thead><tbody>' + I.parts.map(row).join('') + '</tbody></table>' +
    '<h2>Písemný test: 9 úloh</h2><table class="stack ref"><thead><tr><th>Úloha</th><th>Body</th><th>Poznámka</th></tr></thead><tbody>' + I.test.map(row).join('') + '</tbody></table>' +
    '<h2>Zapamatovaná zadání</h2>' + I.remembered.map(r => '<article class="icard"><h3>' + esc(r[0]) + '</h3><p>' + esc(r[1]) + '</p></article>').join('') +
    '<p class="muted">Oba dotazy najdeš v lekci <button class="linkbtn" data-force="zk3">SQL nad e-shopem</button> i s řešením.</p>' +
    '<h2>Tipy</h2><ul class="tiplist">' + I.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<h2>Oficiální pravidla (Moodle a Cookbook)</h2><p class="muted">' + esc(M.source) + '</p>' +
    '<table class="stack ref"><thead><tr><th>Část</th><th>Body</th><th>Co tam je</th></tr></thead><tbody>' + M.points.map(row).join('') + '</tbody></table>' +
    '<table class="stack ref"><thead><tr><th>Body celkem</th><th>Známka</th></tr></thead><tbody>' + M.grades.map(r => '<tr><td>' + esc(r[0]) + '</td><td><b>' + esc(r[1]) + '</b></td></tr>').join('') + '</tbody></table>' +
    '<h3>Okruhy zkouškového testu</h3><ul class="tiplist">' + M.topics.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<h3>Hinty z Moodle</h3><ul class="tiplist">' + M.tips.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<div class="actions"><button class="btn primary" data-force="hs1">Procvičit RA na databázi hospital</button><button class="btn ghost" data-force="hs7">Kvíz: pravidla zkoušky</button></div>' +
    '<h2>Databáze e-shopu</h2><p class="muted">Podtržené = primární klíč, → = cizí klíč. Takhle podobně vypadal seznam tabulek pod SQL editorem na zkoušce.</p>' + schemaBox(ESHOP_TABLES) +
    '<h2>Databáze hospital (DBS portál)</h2><p class="muted">Na ní běží cvičení Lab 3 a Lab 4 z relační algebry. Na portálu: databáze hospital, uživatel i heslo ra_hospital.</p>' + schemaBox(HOSP_TABLES) +
    '<h2>Ordinace (cvičení SQL)</h2>' + schemaBox(OFFICE_TABLES) + '</section>';
  window.scrollTo(0, 0);
}

// ---------- teorie k ústní ----------
function renderTheory() {
  view = 'theory'; renderTop();
  $('#main').innerHTML = '<section class="band cheat theory"><div class="lbar"><button class="iconbtn" data-home aria-label="Zpět">' + ICON.x + '</button><h1>Teorie k ústní</h1></div>' +
    '<p class="lead">U ústní části dostaneš dva pojmy. Odpověz definicí jednou větou, dej příklad (třeba z e-shopu) a přidej pár věcí navíc. Pak přijdou doplňující otázky – rozklikni si je a zkus odpovědět dřív, než uvidíš řešení.</p>' +
    '<div class="actions"><button class="btn primary" data-go="zk1">Procvičit pojmy</button><button class="btn ghost" data-force="zk2">Doplňující otázky</button></div>' +
    '<nav class="toc">' + THEORY.map((t, i) => '<a href="#th' + i + '">' + esc(t.term) + '</a>').join('') + '</nav>' +
    THEORY.map((t, i) => '<article class="icard th" id="th' + i + '"><h3>' + esc(t.term) + (t.oral ? ' <span class="tag ex">Padá na ústní</span>' : '') + '</h3><p><b>' + esc(t.def) + '</b></p>' +
      '<ul>' + t.more.map(m => '<li>' + esc(m) + '</li>').join('') + '</ul>' +
      (t.ask && t.ask.length ? '<h4>Doplňující otázky</h4>' + t.ask.map(q => '<details class="qa"><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>').join('') : '') + '</article>').join('') + '<p class="muted small">' + esc(EXAM_INFO.older) + ' ' + esc(EXAM_INFO.web) + '</p><div class="actions"><button class="btn ghost" data-force="zk8">Procvičit otázky z roku 2021</button></div><div class="actions"><button class="btn primary" data-force="zk7">Procvičit rozšířené okruhy</button></div></section>';
  window.scrollTo(0, 0);
}

// ---------- pískoviště ----------
let sandMode = 'sql', sandDb = null;
function renderSand() {
  view = 'sand'; renderTop();
  $('#main').innerHTML = '<section class="band sand"><div class="lbar"><button class="iconbtn" data-home aria-label="Zpět">' + ICON.x + '</button><h1>Pískoviště</h1></div>' +
    '<div class="seg"><button class="' + (sandMode === 'sql' ? 'on' : '') + '" data-mode="sql">SQL</button><button class="' + (sandMode === 'ra' ? 'on' : '') + '" data-mode="ra">Relační algebra</button></div>' +
    (sandMode === 'ra' ? symBar() : sqlBar()) +
    '<textarea id="ans" class="code" rows="6" ' + NOFIX + ' placeholder="' + (sandMode === 'sql' ? 'SELECT * FROM LEKAR;' : '{LEKAR * ODDELENI}[Jmeno, NazevOdd]') + '"></textarea>' +
    '<div class="runrow"><button class="btn primary" data-sandrun>Spustit</button>' + (sandMode === 'sql' ? '<button class="btn ghost" data-sandreset>Obnovit data</button><span class="muted small">Změny (INSERT, CREATE…) se tu drží, dokud data neobnovíš.</span>' : '') + '</div><div id="preview"></div>' +
    '<h3>Tabulky</h3>' + schemaBox(Object.keys(DB)) + '</section>';
}
function sandRun() {
  const src = answerText(), out = $('#preview');
  try {
    if (sandMode === 'ra') { out.innerHTML = runPreview('ra', src, runUser('ra', src), 200); return; }
    if (quoteProblem(src)) throw new Error(quoteProblem(src));
    if (!SQL) throw new Error('SQL engine se ještě načítá…');
    if (!sandDb) { sandDb = new SQL.Database(); sandDb.exec(schema); }
    const r = sandDb.exec(G.prepSQL(src)), g = groupProblem(src);
    if (g) throw new Error(g);
    out.innerHTML = r.length ? r.map(x => table(x, 200)).join('') : '<p class="muted">Příkaz proběhl.</p>';
  } catch (e) { out.innerHTML = '<p class="err">Chyba: ' + esc(sandMode === 'ra' ? e.message : sqlMsg(e.message, src)) + '</p>'; }
}

// ---------- tahák ----------
function renderCheat() {
  view = 'cheat'; renderTop();
  const sheet = course && course.cards ? ['Tahák: všechny pojmy', course.cards.map(d => [d.name, d.words])] : course && { mat: ['Tahák z matiky', MATH_CHEAT], eko: ['Tahák z ekonomie', ECON_CHEAT], de: ['Tahák z němčiny', DE_CHEAT] }[course.id];
  if (sheet) {
    $('#main').innerHTML = '<section class="band cheat"><div class="lbar"><button class="iconbtn" data-home aria-label="Zpět">' + ICON.x + '</button><h1>' + sheet[0] + '</h1></div>' +
      sheet[1].map(([n, rows]) => '<h2>' + esc(n) + '</h2><table class="ref"><tbody>' + rows.map(r => '<tr><td>' + esc(r[0]) + '</td><td><b>' + esc(r[1]) + '</b></td></tr>').join('') + '</tbody></table>').join('') + '</section>';
    window.scrollTo(0, 0); return;
  }
  const ra = [['Relace', 'R', 'ODDELENI'], ['Projekce', 'R[a, b]', 'POKOJ[CisloPokoje, Luzka]'], ['Selekce', 'R(podmínka)', "LEKAR(Specializace = 'chirurg')"], ['Selekce + projekce', 'R(p)[a]', 'POKOJ(Luzka > 2)[CisloPokoje]'], ['Přirozené spojení', 'R * S', 'LEKAR * ODDELENI'], ['Obecné spojení', 'R[a = b]S', 'ODDELENI[Primar = CisloLekare]LEKAR'], ['Levé polospojení', 'R <* S', 'POKOJ <* HOSPITALIZACE'], ['Levé antispojení', 'R !<* S', 'LEK !<* PREDPIS'], ['Pravé antispojení', 'R !*> S', 'PREDPIS !*> LEK'], ['Sjednocení', 'R ∪ S', 'LEKAR[Jmeno] ∪ PACIENT[Jmeno]'], ['Rozdíl', 'R \\ S', 'POKOJ[CisloPokoje] \\ HOSPITALIZACE[CisloPokoje]'], ['Průnik', 'R ∩ S', 'A[x] ∩ B[x]'], ['Kartézský součin', 'R × S', 'POJISTOVNA × ODDELENI'], ['Dělení', 'R ÷ S', 'VYSETRENI[RodneCislo, TypVys] ÷ VYSETRENI[TypVys]'], ['Přejmenování', 'R⟨a → b⟩', 'LEKAR⟨Plat → P2⟩'], ['Seskupení', '{ … }', '{LEKAR * ODDELENI}[Jmeno]'], ['Přejmenování v projekci (DBS portál)', 'R[a->b]', "DOC[DNA->Doktor]"], ['Θ-polospojení zleva / zprava', 'R<p]S · R[p>S', 'DOC<DOC.DID=VIS.DID]VIS'], ['Θ-antispojení zleva / zprava', 'R!<p]S · R![p>S', 'DOC!<DOC.DID=VIS.DID]VIS'], ['Mezikrok', 'X := výraz', "X := DOC(SPE='orthoped')"]];
  const facts = [['Doménová integrita se definuje v', 'CREATE TABLE (ne CHECK)'], ['Coddovo pravidlo „každý údaj dosažitelný přes tabulku, sloupec a PK“', 'pravidlo přístupu'], ['Po agendovém zpracování následovalo', 'integrované zpracování dat'], ['Zdola nahoru', 'univerzální relace, do 25 atributů'], ['Shora dolů', 'nad 25 atributů (prakticky neomezeně), profesionální'], ['Počet tabulek 1:1 / 1:N / M:N', '1 / min. 2 / min. 3'], ['Trigger se spustí', 'při INSERT, UPDATE nebo DELETE'], ['Typy pohledů', 'jednoduchý (1 tabulka), komplexní (více tabulek)'], ['Vlastnosti normalizace', 'ověření modelu, dekompozice, není deterministická, kombinovatelná se syntézou'], ['Logická nezávislost dat', 'změna schématu nevynutí změnu programu'], ['Relačně úplný jazyk', 'umí všechny operace relační algebry'], ['Konec SQL*Plus dávky', 'prázdný řádek'], ['[ ] v syntaxi', 'nepovinná část příkazu'], ['COUNT(sloupec) vs COUNT(*)', 'COUNT(sloupec) nepočítá NULL'], ['Interní schéma popisuje', 'fyzické uložení dat'], ['DBS', 'DB + SŘBD']];
  $('#main').innerHTML = '<section class="band cheat"><div class="lbar"><button class="iconbtn" data-home aria-label="Zpět">' + ICON.x + '</button><h1>Tahák</h1></div>' +
    '<h2>Relační algebra (notace kuchařky)</h2><table class="stack ref"><thead><tr><th>Operace</th><th>Zápis</th><th>Příklad</th></tr></thead><tbody>' + ra.map(r => '<tr><td>' + esc(r[0]) + '</td><td><code>' + esc(r[1]) + '</code></td><td><code>' + esc(r[2]) + '</code></td></tr>').join('') + '</tbody></table>' +
    '<p class="muted">( ) = selekce, [ ] = projekce, { } = seskupení. Přirozené spojení spojuje přes všechny stejně pojmenované atributy – proto se před ním často projektuje. Agregace, ORDER BY a LIKE v čisté RA nejsou.</p>' +
    '<p class="muted">DBS portál: selekce a projekce se váže jen k relaci těsně před ní, na výsledek spojení ji dáš přes { }. Hodnoty v apostrofech rozlišují velikost písmen, data piš \'01.01.1920\'. Negace rozdílem nebo !<*, nikdy přes !=. „Všechny“ = ÷.</p>' +
    '<h2>SQL – pořadí klauzulí</h2><pre>SELECT [DISTINCT] sloupce | agregace\nFROM tabulky\n[WHERE podmínka pro řádky]\n[GROUP BY sloupce]\n[HAVING podmínka pro skupiny]\n[ORDER BY sloupec [DESC]];</pre>' +
    '<pre>-- vnořený dotaz na minimum (zápočet 2022)\nSELECT CisloPokoje, TypPokoje FROM POKOJ\nWHERE Luzka = (SELECT MIN(Luzka) FROM POKOJ);\n\n-- role a práva (zkouška 2012, 2013)\nCREATE ROLE sestra;\nGRANT SELECT, UPDATE ON pacient TO sestra;\nGRANT sestra TO novakova, dvorakova;\n\n-- pohled\nCREATE VIEW aktualne_hospitalizovani (rodne_cislo, pokoj) AS\n  SELECT RodneCislo, CisloPokoje FROM hospitalizace\n  WHERE Propusteni IS NULL;</pre>' +
    '<h2>Fakta, která padají na písemce</h2><table class="stack ref"><thead><tr><th>Otázka</th><th>Odpověď</th></tr></thead><tbody>' + facts.map(r => '<tr><td>' + esc(r[0]) + '</td><td><b>' + esc(r[1]) + '</b></td></tr>').join('') + '</tbody></table></section>';
}

// ---------- události ----------
let lastField = null;
document.addEventListener('focusin', e => { if (e.target.matches('#ans, .gapin')) lastField = e.target; });
function insertSym(sym) {
  const a = (lastField && document.contains(lastField)) ? lastField : ($('#ans') || $('.gapin')); if (!a) return;
  const parts = { '{ }': ['{', '}'], '[ ]': ['[', ']'], '( )': ['(', ')'], "' '": ["'", "'"], '⟨ → ⟩': ['⟨', ' → ⟩'] }[sym];
  const v = a.value; let s = a.selectionStart, e = a.selectionEnd;
  // kurzor těsně před koncovým apostrofem: další znak patří až za text, ne do něj
  const atEnd = s === e && v[s] === "'" && (v.slice(0, s).match(/'/g) || []).length % 2 === 1;
  if (atEnd && sym !== '%') { s = ++e; if (sym === "' '") { a.focus(); a.setSelectionRange(s, s); return; } }
  let pre = v.slice(0, s), ins, back = 0;
  if (parts) { ins = parts[0] + v.slice(s, e) + parts[1]; back = parts[1].length; }
  else if ('%.('.includes(sym)) ins = sym;
  else if (',;)'.includes(sym)) { pre = pre.replace(/ +$/, ''); ins = sym + (sym === ',' ? ' ' : ''); }
  else ins = (/[\p{L}\p{N}_)\]}'*]$/u.test(pre) ? ' ' : '') + sym + (/^(COUNT|SUM|AVG|MIN|MAX)$/.test(sym) ? '' : ' ');
  a.value = pre + ins + v.slice(e);
  const at = pre.length + ins.length - back;
  a.focus(); a.setSelectionRange(at, at); clearWarn();
}
// mínus a zlomek: číselná klávesnice v mobilu je nemá; mínus přepíná znaménko
function mathKey(sym) {
  const a = document.activeElement; if (!a || !a.matches('#math input')) return;
  if (sym === '−') a.value = /^\s*[-−–]/.test(a.value) ? a.value.replace(/^\s*[-−–]\s*/, '') : '−' + a.value;
  else if (!a.value.includes('/')) a.value += '/';
  a.setSelectionRange(a.value.length, a.value.length); clearWarn();
}
// klepnutí na lištu nesmí schovat klávesnici
document.addEventListener('mousedown', e => { if (e.target.closest('.symb')) e.preventDefault(); });
// chytré uvozovky a pomlčky z mobilu hned zobrazit jako obyčejné znaky
function tidyField(e) {
  const a = e.target; if (!a.matches || !a.matches('textarea.code, .gapin, .inp')) return;
  if (e.type === 'input') clearWarn();
  if (e.isComposing || a.matches('.inp')) return;
  const t = plainPunct(a.value); if (t === a.value) return;
  const at = plainPunct(a.value.slice(0, a.selectionStart)).length;
  a.value = t; a.setSelectionRange(at, at);
}
document.addEventListener('input', tidyField);
document.addEventListener('compositionend', tidyField);
document.addEventListener('click', e => {
  const t = e.target.closest('button, [data-go]'); if (!t) return;
  const d = t.dataset;
  if (d.course) { openCourse(d.course); return; }
  if (d.resume) { openCourse(courseOf(d.resume).id); showIntro(d.resume); return; }
  if (d.menu !== undefined) { openCourse(null); return; }
  if (d.msym) { mathKey(d.msym); return; }
  if (d.start) { startLesson(d.start); return; }
  if (d.hint !== undefined) { showHint(); return; }
  if (d.introm !== undefined) { showIntroModal(); return; }
  if (d.go) { const st = Object.values(SECTIONS).flatMap(s => s.lessons.map((l, i) => ({ s, i, l }))).find(x => x.l.id === d.go); if (st && !lessonState(st.s, st.i).unlocked) { showLocked(st); return; } showIntro(d.go); }
  else if (d.force !== undefined) showIntro(d.force);
  else if (d.exam !== undefined) startExam();
  else if (d.exam26 !== undefined) startExam26();
  else if (d.ecoexam !== undefined) startEcoExam();
  else if (d.oral !== undefined) renderOral();
  else if (d.cards !== undefined) startCards();
  else if (d.kflip !== undefined) flipCard();
  else if (d.kknow) gradeCard(d.kknow === '1');
  else if (d.krev !== undefined) startCards(K.topic, !K.rev);
  else if (d.kagain !== undefined) startCards(K.topic, K.rev);
  else if (d.odraw !== undefined) drawOral();
  else if (d.oshow !== undefined) showOral();
  else if (d.oknow) markOral(d.oknow === '1');
  else if (d.mathexam !== undefined) startMathExam(d.mathexam);
  else if (d.examinfo !== undefined) renderExamInfo();
  else if (d.theory !== undefined) renderTheory();
  else if (d.wrong !== undefined) startWrong();
  else if (d.sand !== undefined) renderSand();
  else if (d.cheat !== undefined) renderCheat();
  else if (d.home !== undefined) { $('#modal').hidden = true; renderHome(); }
  else if (d.quit !== undefined) { L = null; renderHome(); }
  else if (d.opt !== undefined && cur && cur.state === 'answer') { cur.sel = +d.opt; document.querySelectorAll('.opt').forEach(b => b.classList.toggle('sel', b === t)); }
  else if (d.pick !== undefined && cur) { const tok = cur.tokens.find(x => x.i === +d.pick); if (tok && !cur.chosen.includes(tok)) { cur.chosen.push(tok); renderBuild(); } }
  else if (d.unpick !== undefined && cur && cur.state === 'answer') { cur.chosen.splice(+d.unpick, 1); renderBuild(); }
  else if (d.sym) insertSym(d.sym);
  else if (d.run !== undefined && cur) {
    const out = $('#preview');
    try { out.innerHTML = runPreview(cur.it.t, answerText(), runUser(cur.it.t, answerText(), cur.it.post), 30); }
    catch (err) { out.innerHTML = '<p class="err">Chyba: ' + esc(cur.it.t === 'ra' ? err.message : sqlMsg(err.message, answerText())) + '</p>'; }
  }
  else if (d.syntax !== undefined && cur) {
    const out = $('#preview');
    try { runUser(cur.it.t, answerText()); out.innerHTML = '<p class="okmsg">Syntaxe je v pořádku.</p>'; }
    catch (err) { out.innerHTML = '<p class="err">Chyba: ' + esc(cur.it.t === 'ra' ? err.message : sqlMsg(err.message, answerText())) + '</p>'; }
  }
  else if (d.check !== undefined) check(false);
  else if (d.skip !== undefined) check(true);
  else if (d.next !== undefined) next();
  else if (d.mode) { sandMode = d.mode; renderSand(); }
  else if (d.sandrun !== undefined) sandRun();
  else if (d.sandreset !== undefined) { if (sandDb) sandDb.close(); sandDb = null; $('#preview').innerHTML = '<p class="muted">Data obnovena.</p>'; }
  else if (d.reset !== undefined) showReset();
  else if (d.doreset !== undefined) { S = emptyProgress(); save(); $('#modal').hidden = true; renderHome(); }
  else if (d.close !== undefined) $('#modal').hidden = true;
  else if (d.backup !== undefined) showBackup();
  else if (d.account !== undefined) showAccount();
  else if (d.login !== undefined) login();
  else if (d.accmerge !== undefined) finishLogin('merge');
  else if (d.accremote !== undefined) finishLogin('remote');
  else if (d.logout !== undefined) logout(false);
  else if (d.logoutforce !== undefined) logout(true);
  else if (d.syncnow !== undefined) syncNow().then(showAccount);
  else if (d.jump !== undefined) showSkip();
  else if (d.skipto) skipTo(d.skipto);
  else if (d.copycode !== undefined) copyCode();
  else if (d.loadcode !== undefined) loadCode();
});
function modal(html) { const m = $('#modal'); m.innerHTML = '<div class="mbox" role="dialog" aria-modal="true">' + html + '</div>'; m.hidden = false; const b = m.querySelector('button'); if (b) b.focus(); }
function showLocked(x) { modal('<h3>' + esc(x.l.name) + ' je zatím zamčená</h3><p>Odemkne se po dokončení předchozí lekce. Pokud látku už znáš, můžeš ji spustit hned, nebo sem přeskočit – předchozí lekce se označí jako hotové.</p><div class="actions"><button class="btn primary" data-skipto="' + x.l.id + '">Přeskočit sem</button><button class="btn ghost" data-force="' + x.l.id + '">Jen spustit</button><button class="btn ghost" data-close>Zpět</button></div>'); $('#modal').hidden = false; }
document.addEventListener('click', e => { if (e.target.dataset && e.target.dataset.force) $('#modal').hidden = true; }, true);
// ---------- přeskočení lekcí a záloha pokroku ----------
function skipTo(id) {
  for (const s of SECTIONS) {
    const i = s.lessons.findIndex(l => l.id === id);
    if (i < 0) continue;
    for (let k = 0; k < i; k++) { const lid = s.lessons[k].id, st = S.lessons[lid] || { done: 0 }; if (!st.done) st.done = 1; S.lessons[lid] = st; }
    save(); $('#modal').hidden = true; renderHome();
    const n = document.querySelector('.node[data-go="' + id + '"]'); if (n) n.scrollIntoView({ block: 'center' });
    return;
  }
}
function showSkip() {
  let h = '<h3>Přeskočit na lekci</h3><p>Vyber lekci, kde jsi skončil. Všechny lekce před ní v téže části se označí jako hotové a odemknou se.</p><div class="skiplist">';
  for (const s of courseSections()) {
    h += '<h4>' + esc(s.name) + '</h4>';
    s.lessons.forEach((l, i) => { const st = S.lessons[l.id] || {}; h += '<button class="skipbtn' + (st.done ? ' done' : '') + '" data-skipto="' + l.id + '">' + (i + 1) + '. ' + esc(l.name) + (st.done ? ' ✓' : '') + '</button>'; });
  }
  modal(h + '</div><div class="actions"><button class="btn ghost" data-close>Zavřít</button></div>');
}
function showBackup() {
  const code = encodeProgress(S);
  modal('<h3>Záloha pokroku</h3><p>Když se ti v prohlížeči mažou data, zkopíruj si tenhle kód (třeba do poznámek nebo do e-mailu sobě). Příště ho vložíš dolů a pokračuješ, kde jsi skončil.</p>' +
    '<textarea id="bcode" class="code" rows="4" readonly spellcheck="false">' + esc(code) + '</textarea>' +
    '<div class="actions"><button class="btn primary" data-copycode>Kopírovat kód</button></div><p id="bmsg" class="muted small" aria-live="polite"></p>' +
    '<h4>Načíst ze zálohy</h4><textarea id="bin" class="code" rows="3" ' + NOFIX + ' placeholder="Sem vlož kód DBT1-…"></textarea>' +
    '<div class="actions"><button class="btn" data-loadcode>Načíst pokrok</button><button class="btn ghost" data-close>Zavřít</button></div><p id="berr" class="small" aria-live="polite"></p>');
}
function copyCode() {
  const t = $('#bcode'), done = () => { $('#bmsg').textContent = 'Zkopírováno. Ulož si ho někam mimo tento prohlížeč.'; };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(done, () => { t.select(); document.execCommand('copy'); done(); });
  else { t.select(); document.execCommand('copy'); done(); }
}
function loadCode() {
  try {
    const p = decodeProgress($('#bin').value);
    S = Object.assign(emptyProgress(), p);
    save(); $('#modal').hidden = true; renderHome();
    modal('<h3>Pokrok načten</h3><p>Hotových lekcí: ' + Object.values(S.lessons).filter(x => x.done).length + ', XP: ' + S.xp + '.</p><div class="actions"><button class="btn primary" data-close>Pokračovat</button></div>');
  } catch (e) { $('#berr').textContent = e.message; $('#berr').style.color = 'var(--bad)'; }
}
function showReset() { modal('<h3>Smazat celý postup?</h3><p>Přijdeš o XP, sérii i dokončené lekce ' + (acc ? 'uložené pod jménem ' + esc(acc.name) + ', tedy na všech zařízeních' : 'v tomto prohlížeči') + '.</p><div class="actions"><button class="btn no" data-doreset>Smazat</button><button class="btn ghost" data-close>Zrušit</button></div>'); }

// ---------- účet a synchronizace ----------
function saveAcc() { try { acc ? localStorage.setItem(ACC_KEY, JSON.stringify(acc)) : localStorage.removeItem(ACC_KEY); } catch (e) { } }
function syncText() {
  if (!store) return 'Postup se ukládá v tomto prohlížeči.';
  if (!acc) return 'Postup je jen v tomto prohlížeči. Zadej svoje jméno a budeš ho mít všude.';
  return { ok: 'Postup je uložený pod jménem ' + acc.name + '.', busy: 'Ukládám postup pod jménem ' + acc.name + '…', err: 'Server je teď nedostupný. Postup je uložený tady a odešle se později.' }[syncState];
}
function setSync(st) { syncState = st; const el = $('#syncline'); if (el) el.textContent = syncText(); }
function queueSync(ms = 1500) { if (!store || !acc) return; clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, ms); }
function syncNow() {
  clearTimeout(syncTimer);
  if (!store || !acc) return Promise.resolve(false);
  if (syncing) { syncAgain = true; return syncing; }
  const a = acc, before = JSON.stringify(S);
  setSync('busy');
  syncing = syncOnce(store, a, () => S, s => { if (acc === a) { S = s; saveLocal(); } }, () => { if (acc === a) saveAcc(); })
    .then(() => { setSync('ok'); return true; }, () => { setSync('err'); return false; })
    .then(ok => {
      syncing = null;
      if (syncAgain) { syncAgain = false; queueSync(); }
      if (acc === a && JSON.stringify(S) !== before) { if (view === 'home' && $('.hero')) { const y = window.scrollY; renderHome(); window.scrollTo(0, y); } else renderTop(); }
      return ok;
    });
  return syncing;
}
const doneCount = s => Object.values(s.lessons).filter(x => x.done).length;
const summary = s => 'hotové lekce: ' + doneCount(s) + ', XP: ' + s.xp;
function showAccount() {
  if (!store) return;
  if (acc) {
    modal('<h3>' + esc(acc.name) + '</h3><p>' + esc(syncText()) + '</p><p class="muted small">Na jiném zařízení zadej stejné jméno: ' + esc(acc.name) + '.</p>' +
      '<div class="actions"><button class="btn primary" data-close>Zavřít</button><button class="btn ghost" data-syncnow>Synchronizovat</button><button class="btn ghost" data-logout>Odhlásit</button></div>');
    return;
  }
  modal('<h3>Kdo jsi?</h3><p>Napiš svoje jméno nebo přezdívku. Na jiném zařízení zadej stejné a budeš pokračovat tam, kde jsi skončil. Žádné heslo není.</p>' +
    '<form id="accform"><label class="fld">Jméno<input id="accname" class="inp" type="text" autocomplete="username" autocapitalize="words" spellcheck="false" maxlength="80"></label>' +
    '<p class="muted small">Když se půl roku nic neuloží, postup se z účtu smaže.</p><p id="accerr" class="err small" aria-live="polite"></p>' +
    '<div class="actions"><button class="btn primary" type="submit" data-login>Pokračovat</button><button class="btn ghost" type="button" data-close>Zavřít</button></div></form>');
  $('#accname').focus();
}
async function login() {
  const name = $('#accname').value.trim(), err = $('#accerr'), btn = $('[data-login]');
  if (normName(name).length < 2) { err.textContent = 'Zadej jméno, aspoň 2 znaky.'; return; }
  if (btn.disabled) return;
  btn.disabled = true; err.textContent = '';
  try {
    const id = await accountId(name), remote = await store.load(id);
    if (!btn.isConnected || $('#modal').hidden) return;
    joining = { name, id, remote };
  } catch (e) {
    err.textContent = 'Nepodařilo se připojit. Zkontroluj internet a zkus to znovu. V práci může připojení blokovat firemní síť, pak použij Zálohu pokroku.';
    btn.disabled = false; return;
  }
  const r = joining.remote, back = '<button class="btn ghost" data-account>Jiné jméno</button></div>';
  if (!r) {
    modal('<h3>' + esc(name) + ' je volné jméno</h3><p>' + (hasProgress(S) ? 'Uloží se pod něj postup z tohoto prohlížeče: ' + summary(S) + '.' : 'Začneš od nuly.') + ' Pokud už postup máš, zkontroluj, jestli jméno píšeš stejně.</p>' +
      '<div class="actions"><button class="btn primary" data-accmerge>Začít jako ' + esc(name) + '</button>' + back);
  } else if (hasProgress(S)) {
    modal('<h3>' + esc(name) + ' už tu postup má. Jsi to ty?</h3><p>Pod jménem: ' + summary(r.S) + '.<br>V tomto prohlížeči: ' + summary(S) + '.</p><p>Pokud jsou oba tvoje, spoj je. Pokud v tomto prohlížeči cvičil někdo jiný, načti jen svůj.</p>' +
      '<div class="actions"><button class="btn primary" data-accmerge>Spojit oba</button><button class="btn ghost" data-accremote>Načíst jen můj</button>' + back);
  } else {
    modal('<h3>' + esc(name) + ' už tu postup má. Jsi to ty?</h3><p>Uloženo: ' + summary(r.S) + '.</p><div class="actions"><button class="btn primary" data-accremote>Ano, pokračovat</button>' + back);
  }
}
async function finishLogin(how) {
  if (!joining) return;
  const { name, id, remote } = joining; joining = null;
  acc = { name, id, base: null, pending: null };
  if (how === 'remote') { S = Object.assign(emptyProgress(), remote.S); acc.base = remote.S; saveLocal(); }
  saveAcc(); $('#modal').hidden = true; L = null; renderHome();
  if (!(await syncNow()) && acc) modal('<h3>Zatím neuloženo</h3><p>' + esc(syncText()) + '</p><div class="actions"><button class="btn primary" data-close>Pokračovat</button></div>');
}
async function logout(force) {
  if (!acc) return;
  if (!force && !(await syncNow())) {
    modal('<h3>Postup se nepodařilo odeslat</h3><p>Když se teď odhlásíš, přijdeš o to, co ještě není odeslané.</p><div class="actions"><button class="btn primary" data-close>Zůstat přihlášený</button><button class="btn no" data-logoutforce>Přesto odhlásit</button></div>');
    return;
  }
  clearTimeout(syncTimer);
  acc = null; saveAcc(); S = emptyProgress(); saveLocal(); L = null; syncState = 'ok';
  $('#modal').hidden = true; renderHome();
}
document.addEventListener('submit', e => { if (e.target.id === 'accform') e.preventDefault(); });
document.addEventListener('visibilitychange', () => { syncNow(); });
window.addEventListener('online', () => { syncNow(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') $('#modal').hidden = true; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#modal').hidden) { $('#modal').hidden = true; return; }
  if (view === 'cards' && $('#modal').hidden && !e.target.matches('select')) {
    if (e.key === ' ') { e.preventDefault(); if (!e.repeat) flipCard(); }
    else if (e.key === 'ArrowRight') gradeCard(true);
    else if (e.key === 'ArrowLeft') gradeCard(false);
    return;
  }
  if (view !== 'lesson' || !cur) { if (view === 'sand' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sandRun(); } return; }
  if (e.key === 'Enter' && cur.state === 'answer' && e.target.matches('#math input')) {
    // Enter skočí na další prázdné políčko, na konci zkontroluje
    const f = [...document.querySelectorAll('#math .mi')], i = f.indexOf(e.target), n = f.slice(i + 1).concat(f.slice(0, i)).find(x => !x.value.trim());
    if (n) { e.preventDefault(); n.focus(); return; }
  }
  const inField = e.target.matches('textarea, input[type=text], input:not([type])');
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || (!inField || e.target.tagName === 'INPUT'))) {
    if (e.target.tagName === 'BUTTON' && !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    if (cur.state === 'feedback') next(); else check(false);
    return;
  }
  if (!inField && cur.state === 'answer' && (cur.it.t === 'mc' || cur.m && cur.m.ui === 'mc') && /^[1-9]$/.test(e.key)) {
    const b = document.querySelectorAll('.opt')[+e.key - 1]; if (b) b.click();
  }
});
$('#brand').addEventListener('click', () => { L = null; openCourse(null); });
startSky(); startUpdates();
renderHome();
syncNow();
if (store) store.cleanup().catch(() => { });
