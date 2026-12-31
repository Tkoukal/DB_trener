// Krátké scénky na úvodní stránce: občas se samy odehrají mezi domy a zase zmizí. Postavičky jsou vlastní, ze světa kolejí a databází.
import { actor, CAP } from './pandulak.js';
const svg = (w, h, body) => '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + body + '</svg>';
const eyes = (x1, x2, y, r) => '<g fill="#2c1a40"><circle cx="' + x1 + '" cy="' + y + '" r="' + r + '"/><circle cx="' + x2 + '" cy="' + y + '" r="' + r + '"/></g>';

// Patička, síťařka na žlutém kabelu; drží se nahoře uprostřed
const PATICKA = svg(60, 84, '<path d="M30 0v26" stroke="#ffd23f" stroke-width="4"/><rect x="25" y="24" width="10" height="13" rx="2" fill="#e8f4f4" stroke="#7fa3a6" stroke-width="1.5"/>' +
  '<path d="M22 45Q17 28 28 17M38 45Q43 26 32 11" fill="none" stroke="#ff9b71" stroke-width="5" stroke-linecap="round"/>' +
  '<path d="M27 62Q20 70 9 70M33 62Q31 74 20 80" fill="none" stroke="#17665f" stroke-width="6.5" stroke-linecap="round"/><path d="M9 66v8M17 77l5 6" stroke="#ff7f6b" stroke-width="6" stroke-linecap="round"/>' +
  '<rect x="20" y="42" width="20" height="23" rx="8" fill="#1f8a80"/><path d="M22 56h16" stroke="#ffd23f" stroke-width="3"/>' +
  '<path d="M20 38Q9 42 6 52" fill="none" stroke="#b4532a" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="36" r="10" fill="#ffd9b8"/>' +
  '<path d="M19 34a11 11 0 0 1 22 0z" fill="#ff7f6b"/><circle cx="36" cy="29" r="3.4" fill="#fff6c9"/>' + eyes(31, 37, 38, 1.4) + '<path d="M31 42q3 2.4 6 0" fill="none" stroke="#2c1a40" stroke-width="1.3" stroke-linecap="round"/>');
// noční hlídač kolejí: reflexní vesta, čepice s kšiltem a baterka namířená přes domy
const HLIDAC = svg(48, 52, '<path d="M8 52V38q0-9 10-9h8q10 0 10 9v14z" fill="#b5543c"/><path d="M12 52V31l7-2 3 6 3-6 7 2v21z" fill="#ffe04a"/><path d="M12 42h20" stroke="#fffaf5" stroke-width="4"/>' +
  '<circle cx="22" cy="19" r="10" fill="#f0c09a"/><g class="blink">' + eyes(22, 29, 18, 1.6) + '</g><path d="M20 24q5-4 10 0-5 3-10 0z" fill="#8f8a94"/><path d="M11 14q0-11 11-11t11 10z" fill="#b5543c"/><path d="M11 14h26" stroke="#7d3425" stroke-width="3.500" stroke-linecap="round"/><circle cx="24" cy="8" r="2.200" fill="#ffe04a"/>' +
  '<path d="M30 38l6-4" stroke="#b5543c" stroke-width="6" stroke-linecap="round"/><rect x="34" y="30" width="9" height="7" rx="2" fill="#5d6a86"/>');
// student vtipálek v pruhovaném tričku stříhá kabel
const VTIPALEK = svg(64, 52, '<path d="M18 52V38q0-9 10-9h8q10 0 10 9v14z" fill="#fffaf5"/><path d="M18 38h28M18 45h28" stroke="#ff6f91" stroke-width="3.500"/>' +
  '<circle cx="32" cy="18" r="10" fill="#ffd9b8"/><g fill="#7a452b"><circle cx="24" cy="10" r="5"/><circle cx="31" cy="6.500" r="5.500"/><circle cx="39" cy="9" r="5"/><circle cx="42" cy="15" r="3.500"/></g>' + eyes(26, 33, 18, 1.6) + '<path d="M23 15l4 1M36 14l-4 1.500" stroke="#2c1a40" stroke-width="1.500" stroke-linecap="round"/><path d="M25 23q5 3 9-1" fill="none" stroke="#2c1a40" stroke-width="1.500" stroke-linecap="round"/>' +
  '<path d="M0 42q8-8 16-4" fill="none" stroke="#6fd79a" stroke-width="4" stroke-linecap="round"/><g class="chew"><path d="M20 40L8 34M20 36L8 42" stroke="#aab4c8" stroke-width="3" stroke-linecap="round"/></g><path d="M26 42l-6-4" stroke="#ffd9b8" stroke-width="6" stroke-linecap="round"/><path d="M4 28l3 4-4 1 3 4" fill="none" stroke="#ffd23f" stroke-width="1.800"/>');
const VLASTOVKA = svg(26, 16, '<path d="M0 8L26 0 12 16l-2-6z" fill="#fffaf5"/><path d="M10 10L26 0 7 7z" fill="#d8c9d6"/>');
// obří klávesa na kolečkách, kterou Tomáš přivolá zálohu
const KLAVESA = svg(76, 48, '<path d="M4 42h68" stroke="#8a5436" stroke-width="5" stroke-linecap="round"/><g fill="#2c1a40"><circle cx="16" cy="43" r="5"/><circle cx="60" cy="43" r="5"/></g><rect x="6" y="14" width="64" height="26" rx="6" fill="#c98f86"/><g class="cap"><rect x="9" y="6" width="58" height="26" rx="6" fill="#fffaf5"/><text x="38" y="24" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="14" fill="#b42f52">Ctrl+Z</text></g>');
// tajný agent: pořád ten samý, v tmavě modrém baloňáku a klobouku, schovaný za novinami s dírami na oči; v okně je po prsa, na dvoře celý
const HAT = '<path d="M5.5 7.500Q6 1 12 2t6.500 5.500z" fill="#39418a"/><path d="M5.600 7.500l.4-2.200h12l.4 2.200z" fill="#ffc46b"/><ellipse cx="12" cy="7.800" rx="10.500" ry="1.900" fill="#39418a"/>';
const FACE = '<circle cx="12" cy="10.500" r="6.500" fill="#ffd0ad"/>' + eyes(9.6, 14.4, 11, 1.3) + '<path d="M3 24l2.500-9 6.500 4 6.500-4L21 24z" fill="#39418a"/><path d="M5.500 15l6.500 4 6.500-4-1.500 7-5-2-5 2z" fill="#6f79c9"/>';
const AGENT = '<svg viewBox="0 0 24 24" aria-hidden="true">' + FACE + HAT + '</svg>';
const agent = helmet => svg(44, 66, '<path d="M17 52v11h-5M27 52v11h5" fill="none" stroke="#6b4a86" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 28h20l5 28H7z" fill="#39418a"/><path d="M9 44h26" stroke="#ffc46b" stroke-width="3.500"/>' +
  '<circle cx="22" cy="16" r="9.500" fill="#ffd0ad"/><path d="M11 24l11 6 11-6-2 9H13z" fill="#6f79c9"/>' +
  // noviny s dírami, kterými kouká
  '<path d="M5 13l17 2 17-2v20l-17 2-17-2z" fill="#fffaf5"/><path d="M22 15v20" stroke="#c9b7ab" stroke-width="1.200"/><path d="M8 25l11 1.200M8 29l11 1.200M25 26.200l11-1.200M25 30.200l11-1.200" stroke="#a893a3" stroke-width="1.600"/>' +
  '<g fill="#ffd0ad"><circle cx="16" cy="19.500" r="3.200"/><circle cx="28" cy="19.500" r="3.200"/></g>' + eyes(16.6, 28.6, 19.5, 1.6) + '<g fill="#ffd0ad"><circle cx="5" cy="27" r="3"/><circle cx="39" cy="27" r="3"/></g>' +
  (helmet ? CAP : '<g transform="translate(5.200 0) scale(1.400)">' + HAT + '</g>'));
// hrdina s raketovým batohem z hasicích přístrojů a obří gumou, letí doprava
const HRDINA = svg(110, 84, '<g class="jet"><path d="M20 44L0 50l18 6z" fill="#ff7f3d"/><path d="M20 47l-11 3 10 3z" fill="#ffe27a"/></g>' +
  '<path d="M44 54L26 64l-12-2M46 58L34 72l-12 2" fill="none" stroke="#3b67c9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 58v8M23 70v8" stroke="#fffaf5" stroke-width="6" stroke-linecap="round"/>' +
  '<rect x="18" y="36" width="34" height="13" rx="6.500" transform="rotate(-8 35 42)" fill="#d63a3a"/><path d="M44 34v13" stroke="#fffaf5" stroke-width="3"/>' +
  '<path d="M38 56q2-18 20-22 14-2 14 9 0 10-14 14-12 4-20-1z" fill="#ff9d2e"/><path d="M45 57q3-14 14-22" fill="none" stroke="#fffaf5" stroke-width="3.500"/>' +
  '<circle cx="74" cy="25" r="11.500" fill="#e8b48c"/><path d="M62 27Q58 10 70 9q3-7 8-2 8-2 8 7-9 0-13 4-4 3-5 10z" fill="#2fa39a"/>' + eyes(77, 83, 25, 1.5) + '<path d="M74 21l5 1M82 22l4-1" stroke="#2c1a40" stroke-width="1.600" stroke-linecap="round"/><path d="M75 30q4 4 8 0" fill="#fff" stroke="#2c1a40" stroke-width="1.200"/>' +
  '<path d="M64 42q10 8 24 8" fill="none" stroke="#ff9d2e" stroke-width="7" stroke-linecap="round"/><circle cx="91" cy="50" r="4" fill="#e8b48c"/>' +
'<g transform="rotate(-14 94 64)"><rect x="80" y="52" width="28" height="30" rx="5" fill="#ff8fb0"/><path d="M80 66V57a5 5 0 0 1 5-5h18a5 5 0 0 1 5 5v9z" fill="#4f8fe0"/><path d="M80 66h28" stroke="#fffaf5" stroke-width="3"/></g>');

// faraon na trůnu na saních, nad hlavami studentů práská bičem
const FARAON = svg(130, 120, '<path d="M4 112h112q10 0 12-10" fill="none" stroke="#8a5436" stroke-width="7" stroke-linecap="round"/><path d="M18 108V98M98 108V98" stroke="#8a5436" stroke-width="6"/><rect x="8" y="90" width="100" height="9" rx="3" fill="#b9753f"/>' +
  '<path d="M18 90V36q0-6 6-6h6v60z" fill="#e0a526"/><rect x="18" y="68" width="50" height="22" rx="3" fill="#e0a526"/><path d="M24 74h38v10H24z" fill="#c23b5a"/>' +
  '<path d="M34 70V52q0-9 11-9h8q10 0 10 9v18z" fill="#c98a5c"/><path d="M32 47q17 14 33 0l-3 11q-13 8-27 0z" fill="#2fa39a"/><path d="M36 53q13 9 25 0" fill="none" stroke="#ffd23f" stroke-width="2.500"/><path d="M34 66h36l6 16H38z" fill="#fffaf5"/><path d="M50 67l12 1 4 14H53z" fill="#ffd23f"/><path d="M70 82v7h9" fill="none" stroke="#c98a5c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path d="M34 50q-4-34 16-36 20 2 16 36l-7 0V26H41v24z" fill="#2f6fc4"/><path d="M35 42h6M34.500 35h6.500M36 28h5M59 42h7M59 35h7M59 28h5" stroke="#ffd23f" stroke-width="2.500"/><rect x="40" y="22" width="20" height="23" rx="8" fill="#c98a5c"/><path d="M38 24q12-8 24 0v-4q-12-8-24 0z" fill="#ffd23f"/><path d="M51 17q5-7 1-10" fill="none" stroke="#6fd79a" stroke-width="3" stroke-linecap="round"/>' +
  eyes(48, 56, 31, 1.7) + '<path d="M44 27l6 1.500M60 27l-5 1.500" stroke="#2c1a40" stroke-width="1.600" stroke-linecap="round"/><path d="M48 39q5-4 9 0" fill="none" stroke="#2c1a40" stroke-width="1.500" stroke-linecap="round"/><path d="M52 45v8" stroke="#2f6fc4" stroke-width="4" stroke-linecap="round"/>' +
  '<g class="whip"><path d="M60 54L78 44" stroke="#c98a5c" stroke-width="6.500" stroke-linecap="round"/><path d="M78 46l5-12" stroke="#8a5436" stroke-width="4" stroke-linecap="round"/><path d="M83 34Q104-8 134 12t44-6" fill="none" stroke="#7a452b" stroke-width="2.500" stroke-linecap="round"/><path class="crack" d="M180-6v-8M187 0l7-5M187 8l8 3" stroke="#ffd23f" stroke-width="2.500" stroke-linecap="round"/></g>');
// student v zápřahu, pokaždé jiné triko, vlasy a batoh
const SKIN = ['#ffd9b8', '#e8b48c', '#b97a50', '#f3c6a0'], SHIRT = ['#e4513d', '#2fa39a', '#ffc05c', '#6f8fe0', '#d673a8', '#7fbf5a'], HAIR = ['#5b3524', '#2c1a40', '#c9772e', '#e8c15a', '#8a4f9e'];
const student = (i, pull = true) => svg(34, 52, '<g' + (pull ? ' transform="rotate(14 17 48)"' : '') + '><path class="leg a" d="M15 34v15h4" /><path class="leg b" d="M19 34v15h4"/><rect x="3" y="18" width="9" height="14" rx="4" fill="' + SHIRT[(i + 2) % 6] + '"/><rect x="8" y="17" width="15" height="20" rx="6" fill="' + SHIRT[i % 6] + '"/>' +
  '<circle cx="17" cy="10" r="7.500" fill="' + SKIN[i % 4] + '"/><path d="M9 11Q7 1 17 1.500q8 0 8 6-8-2-12 0-1 3-4 3.500z" fill="' + HAIR[i % 5] + '"/>' + (i % 3 ? '' : '<circle cx="9" cy="6" r="4" fill="' + HAIR[i % 5] + '"/>') + eyes(18.5, 23, 11, 1.1) + '<path d="M18.500 15q2' + (pull ? '-1.500' : ' 1.500') + ' 4 0" fill="none" stroke="#2c1a40" stroke-width="1.100" stroke-linecap="round"/>' +
  (pull ? '<path d="M16 22l12 4" stroke="' + SKIN[i % 4] + '" stroke-width="4" stroke-linecap="round"/>' : '<path class="swing-arm" d="M16 21l1 11" stroke="' + SKIN[i % 4] + '" stroke-width="4" stroke-linecap="round"/>') + '</g>');

// učitelé jsou vymyšlené typy, ne skuteční lidé: vlasy a doplňky, barva oblečení, věc v ruce, hlášky
const GLASSES = '<g fill="none" stroke="#2c1a40" stroke-width="1.500"><circle cx="27" cy="21" r="3.800"/><circle cx="35.500" cy="21" r="3.800"/></g>';
export const TEACHERS = [
  { skin: '#ffd9b8', top: '#7a4fa3', legs: '#5d6a86', // databáze: drdol a ukazovátko
    head: '<circle cx="19" cy="7" r="6" fill="#8d8796"/><path d="M15 21Q12 7 27 7q11 0 11 9-10-3-15 0-3 5-8 5z" fill="#8d8796"/>' + GLASSES, item: '<path d="M37 44L56 20" stroke="#b9753f" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="20" r="2.500" fill="#e23b4e"/>',
    lines: ['Kdo zapomněl WHERE, ať se přihlásí. Děkuju, celá tabulka.', 'Tohle ve zkoušce nebude. Ale zeptám se na to.'] },
  { skin: '#f3c6a0', top: '#3f8f6b', legs: '#6b4a3a', // matika: plnovous a křída
    head: '<path d="M17 23q0 16 13 16 11 0 9-15-4 4-9 3-7 1-13-4z" fill="#c9772e"/><path d="M17 17q3-5 6-6M37 12q2 2 2 4" stroke="#c9772e" stroke-width="4" stroke-linecap="round"/>', item: '<rect x="40" y="36" width="4" height="11" rx="1.500" fill="#fffaf5" transform="rotate(25 42 41)"/><g fill="#fffaf5" opacity=".7"><circle cx="22" cy="48" r="2"/><circle cx="29" cy="54" r="1.500"/></g>',
    lines: ['Důkaz je zřejmý. Nechám ho za domácí úkol.', 'Vyšlo vám minus tři stoly? Tak je hezky vyrobte.'] },
  { skin: '#b97a50', top: '#fffaf5', legs: '#8a5436', // ekonomie: kšandy a prasátko
    head: '<path d="M16 19Q14 6 28 6t12 10q-6-4-12-3-8 0-12 6z" fill="#2c1a40"/>', item: '<path d="M18 38v20M32 38v20" stroke="#e23b4e" stroke-width="3"/><ellipse cx="43" cy="46" rx="8" ry="6" fill="#ff8fb0"/><path d="M41 41h5" stroke="#b9466b" stroke-width="1.800"/><circle cx="48" cy="45" r="1" fill="#2c1a40"/>',
    lines: ['Zadarmo není nic. Ani tahle konzultace.', 'Poptávka po zápočtech roste, nabídka je bohužel pevná.'] },
  { skin: '#ffd0ad', top: '#e4513d', legs: '#3b67c9', // němčina: šála a slovník
    head: '<path d="M15 32Q10 8 27 7q15 0 12 15-3-7-9-8-6 6-9 6 0 8-2 13z" fill="#e8c15a"/>', item: '<path d="M17 34q9 6 17 0" stroke="#ffc46b" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M20 36v14" stroke="#ffc46b" stroke-width="5" stroke-linecap="round"/><rect x="36" y="38" width="13" height="16" rx="2" fill="#2fa39a"/><path d="M39 43h7M39 47h7" stroke="#fffaf5" stroke-width="1.500"/>',
    lines: ['Der, die, das. Hádejte dál, šance je jedna ku třem.', 'Sloveso přijde na konec. Stejně jako vy na přednášku.'] },
  { skin: '#e8b48c', top: '#5d6a86', legs: '#4a3a5e', // programování: kapuce a obří hrnek
    head: '<path d="M14 30Q9 5 27 5t14 20q-1-13-13-13-10 0-9 18z" fill="#465270"/><path d="M21 15q6-5 14-1" stroke="#5b3524" stroke-width="4" stroke-linecap="round" fill="none"/>', item: '<rect x="37" y="36" width="13" height="14" rx="2.500" fill="#ffc46b"/><path d="M50 39q6 3 0 8" fill="none" stroke="#ffc46b" stroke-width="2.500"/><path d="M41 32q2-3 0-6M46 32q2-3 0-6" fill="none" stroke="#fffaf5" stroke-width="1.600" opacity=".8"/>',
    lines: ['Mně to funguje. Vám to fungovat nemusí, vy to máte na známku.', 'Dokumentace? Tu píšeme zásadně den po odevzdání.'] },
  { skin: '#ffd9b8', top: '#2f7f8f', legs: '#7a4f63', small: true, // právo: malá paní s červenými kudrlinkami a kloboučkem, tlustým zákoníkem a paragrafem místo hole
    head: '<g fill="#d9342b"><circle cx="16" cy="27" r="5"/><circle cx="15" cy="20" r="5.500"/><circle cx="18" cy="13" r="5.500"/><circle cx="26" cy="10" r="5.500"/><circle cx="34" cy="12" r="5"/></g><ellipse cx="26" cy="8" rx="13" ry="2.600" fill="#6f5aa8"/><path d="M18 8q1-7 8-7t8 7z" fill="#6f5aa8"/><circle cx="33" cy="4.500" r="2.800" fill="#ffc46b"/>' + GLASSES, item: '<rect x="12" y="42" width="15" height="18" rx="2" fill="#8a5436"/><path d="M15 47h9M15 51h9" stroke="#ffd23f" stroke-width="1.500"/><path d="M46 78V56" stroke="#b9753f" stroke-width="3.500" stroke-linecap="round"/><text x="46" y="54" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="24" fill="#ffc46b">§</text>',
    lines: ['Z práva nikoho nepustím.'] },
  { skin: '#e8b48c', top: '#ffc05c', legs: '#39418a', // automaty: pleš, motýlek a výherní automat pod paží
    head: '<path d="M22 13q3-3 7-2.500" fill="none" stroke="#fffaf5" stroke-width="2.500" stroke-linecap="round" opacity=".8"/><path d="M25 16.500q2.500-1.500 4 0M33 16.500q2-1.500 4 0" fill="none" stroke="#5b3524" stroke-width="1.800" stroke-linecap="round"/><circle cx="17" cy="22" r="2.800" fill="#d49a70"/>', item: '<path d="M28 35l-6-3.500v7zM28 35l6-3.500v7z" fill="#c23b5a"/><rect x="35" y="36" width="24" height="24" rx="4" fill="#e23b4e"/><rect x="38" y="41" width="18" height="9" rx="1.500" fill="#fffaf5"/><circle cx="41.500" cy="45.500" r="2" fill="#6fbf4a"/><circle cx="47" cy="45.500" r="2" fill="#e23b4e"/><circle cx="52.500" cy="45.500" r="2" fill="#ff9d2e"/><path d="M42 55h10" stroke="#ffd23f" stroke-width="2.500" stroke-linecap="round"/><path d="M59 48h2V38" stroke="#aab4c8" stroke-width="2" fill="none"/><circle cx="60.500" cy="37" r="2.200" fill="#ffd23f"/>',
    lines: ['Automaty… Možná čekáte melounky, jablíčka, třešničky. Ale neee, tyhle automaty dělat nebudeme!'] }
];
const teacher = t => svg(62, 82, '<g' + (t.small ? ' transform="translate(8 18) scale(.78)"' : '') + '><path class="leg a" d="M23 56v22h6" stroke="' + t.legs + '"/><path class="leg b" d="M30 56v22h6" stroke="' + t.legs + '"/><rect x="13" y="32" width="25" height="30" rx="9" fill="' + t.top + '"/><circle cx="28" cy="21" r="11.500" fill="' + t.skin + '"/>' + t.head + eyes(27.5, 35, 21, 1.5) +
  '<path d="M28 27.500q4 2 7 0" fill="none" stroke="#2c1a40" stroke-width="1.500" stroke-linecap="round"/><path d="M26 40l12 5" stroke="' + t.skin + '" stroke-width="5.500" stroke-linecap="round"/>' + t.item + '</g>');

// pár v okně: nejdřív na sebe koukají, za závěsem se vymění za učení u notebooku s červenou lampičkou
const HEART = '<svg viewBox="0 0 16 15" width="16" height="15" aria-hidden="true"><path d="M8 14Q-1 8 1 3.500 4-1 8 3.500 12-1 15 3.500 17 8 8 14z" fill="#ff5f7e"/></svg>';
const HER = '<path d="M19 60V32q0-13 11-13t11 13v10H30z" fill="#7a452b"/><path d="M18 66q0-17 13-17t13 17z" fill="#2fa39a"/><circle cx="32" cy="33" r="10" fill="#f3c6a0"/><path d="M21 33q0-13 12-12 8 1 9 7-9 1-13-2-3 5-8 7z" fill="#7a452b"/>' + eyes(34, 39.500, 33, 1.4) + '<path d="M34 38q3 2 5 0" fill="none" stroke="#2c1a40" stroke-width="1.300" stroke-linecap="round"/>';
const HIM = '<path d="M52 66q0-18 14-18t14 18z" fill="#6f8fe0"/><circle cx="65" cy="30" r="10.500" fill="#e8b48c"/><path d="M55 34q2 8 10 7 8 0 10-8-5 4-10 3-6 1-10-2z" fill="#5b3524" opacity=".55"/><path d="M54 27q0-10 11-10t11 12q-3-6-9-6-7 2-13 4z" fill="#2c1a40"/>' + eyes(57.500, 63, 30, 1.4) + '<path d="M58 35q2.500 2 5 0" fill="none" stroke="#2c1a40" stroke-width="1.300" stroke-linecap="round"/>';
const WINDOW = '<svg viewBox="0 0 96 74" width="96" height="74" aria-hidden="true"><defs><clipPath id="okno"><rect x="5" y="5" width="86" height="61" rx="3"/></clipPath></defs><rect width="96" height="71" rx="6" fill="#fffaf5"/><g clip-path="url(#okno)"><rect x="5" y="5" width="86" height="61" fill="#ffc05c"/><g class="her">' + HER + '</g><g class="him">' + HIM + '</g>' +
  '<g class="study"><path d="M5 60h86v8H5z" fill="#8a5436"/><rect x="36" y="44" width="25" height="16" rx="2" fill="#5d6a86"/><text x="48.500" y="55.500" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="700" font-size="9" fill="#fffaf5">SQL</text><path d="M84 60V48" stroke="#2c1a40" stroke-width="2"/><path d="M77 49l4-9h6l4 9z" fill="#e23b4e"/></g>' +
  '<g class="curtain l"><rect x="5" y="5" width="44" height="61" fill="#d673a8"/><path d="M14 5v61M25 5v61M36 5v61" stroke="#b9558b" stroke-width="2.500"/></g><g class="curtain r"><rect x="47" y="5" width="44" height="61" fill="#d673a8"/><path d="M58 5v61M69 5v61M80 5v61" stroke="#b9558b" stroke-width="2.500"/></g><rect class="red" x="5" y="5" width="86" height="61" fill="#ff2f3f"/></g><rect x="-3" y="68" width="102" height="6" rx="2" fill="#c98f86"/></svg>';
// ten samý žák po setmění: loupežník se škraboškou, pruhovaným svetrem a pytlem na zádech
const robber = i => svg(34, 52, '<path d="M9 20Q-9 18-8 32q1 9 10 8 9-1 9-11z" fill="#b98a5a"/><path d="M-3 28l5 1-1 5-5-1z" fill="#e8c79a"/><path d="M9 21l5 3" stroke="#8a5f38" stroke-width="3" stroke-linecap="round"/><path class="leg a" d="M15 34v15h4"/><path class="leg b" d="M19 34v15h4"/>' +
  '<rect x="8" y="17" width="15" height="20" rx="6" fill="#fffaf5"/><path d="M8.500 22h14M8.500 27.500h14M8.500 33h14" stroke="' + SHIRT[i % 6] + '" stroke-width="2.800"/><circle cx="17" cy="10" r="7.500" fill="' + SKIN[i % 4] + '"/><path d="M9.500 8.500Q9 0 17 0t8 8.500z" fill="' + SHIRT[(i + 2) % 6] + '"/><path d="M9.500 8.500h16" stroke="#4a3a5e" stroke-width="2.400" stroke-linecap="round"/>' +
  '<path d="M10 9.500h15.500v4.500q-3 1.500-5-.5-3 2-6 .5l-4.500-1.500z" fill="#2c1a40"/><g fill="#fff"><circle cx="18.500" cy="11.700" r="1.500"/><circle cx="23" cy="11.700" r="1.500"/></g><path d="M19 15.500q2 1 3.500-.5" fill="none" stroke="#2c1a40" stroke-width="1" stroke-linecap="round"/><path d="M17 22L9 20" stroke="' + SKIN[i % 4] + '" stroke-width="4" stroke-linecap="round"/><path class="alarm" d="M17-14v7M17-4v.500" stroke="#ff7f6b" stroke-width="3" stroke-linecap="round"/>');

const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const done = a => a.finished.catch(() => { });
export const stageLayer = () => '<div class="eggs" id="eggs" aria-hidden="true"></div>';

function add(layer, cls, html, x, y) {
  const el = document.createElement('div'); el.className = cls; el.innerHTML = html;
  el.style.left = x + 'px'; el.style.top = y + 'px'; layer.append(el); return el;
}
// domy v souřadnicích vrstvy
function town(layer) {
  const o = layer.getBoundingClientRect(), box = el => { const r = el.getBoundingClientRect(); return { el, x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
  const houses = [...layer.parentElement.querySelectorAll('.house')];
  return { W: o.width, H: o.height, houses: houses.map(box), wins: houses.flatMap(h => [...h.querySelectorAll('i')]).map(box) };
}

async function swing(layer) {
  const { W, houses } = town(layer), dir = Math.random() < .5 ? 1 : -1, top = -40;
  const len = Math.min(...houses.map(h => h.y)) - top + 10, reach = len * Math.sin(80 * Math.PI / 180) - 60;
  const a = reach < W / 2 ? reach : W / 2, from = dir > 0 ? a : W - a, el = add(layer, 'swing', '<i style="height:' + len + 'px"></i><div>' + PATICKA + '</div>', 0, top);
  el.style.setProperty('--len', len + 'px'); el.lastChild.style.transform = 'scaleX(' + dir + ')';
  // přiletí, dvakrát se zhoupne nad domy a odletí na druhé straně
  const wide = Math.asin(Math.min(.8, W * .32 / len)) * 180 / Math.PI, pose = (x, deg) => 'translateX(' + x + 'px) rotate(' + deg * dir + 'deg)', mid = W / 2;
  const steps = [[from, 80, 0], [mid, -wide, 3000], [mid, wide, 2600], [mid, -wide, 2600], [mid, wide, 2600], [W - from, -80, 3200]], total = steps.reduce((t, k) => t + k[2], 0);
  let t = 0;
  await done(el.animate(steps.map(([x, deg, ms]) => ({ transform: pose(x, deg), offset: (t += ms) / total, easing: 'cubic-bezier(.45,.05,.55,.95)' })), { duration: total, fill: 'both' }));
}

// Tomáš přitáhne klávesu Ctrl+Z, vtipálek zhasne dům, Tomáš na ni skočí a hlídač zase rozsvítí
// přestřelka papírovými vlaštovkami přes domy: hlídač posvítí, vtipálek hází, třetí vlaštovku mu hlídač pošle zpátky
async function duel(layer, guard, prank) {
  const at = (el, dx, dy) => ({ x: el.offsetLeft + dx, y: el.offsetTop + dy }), g = at(guard, 43, 33), p = at(prank, 10, 24), H = layer.clientHeight, W = layer.clientWidth;
  const beam = add(layer, 'beam', '<svg width="' + W + '" height="' + H + '"><polygon points="' + [g.x, g.y - 2, p.x + 44, p.y - 30, p.x + 44, p.y + 28, g.x, g.y + 2].join(' ') + '" fill="#ffe27a"/></svg>', 0, 0);
  const hop = el => done(el.animate([{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], { duration: 380, easing: 'ease-out' }));
  const fly = async (a, b, arc, ms) => {
    const el = add(layer, 'plane', VLASTOVKA, 0, 0), left = b.x < a.x ? -1 : 1, mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - arc, n = 12;
    const pt = t => [(1 - t) ** 2 * a.x + 2 * t * (1 - t) * mx + t * t * b.x, (1 - t) ** 2 * a.y + 2 * t * (1 - t) * my + t * t * b.y];
    await done(el.animate(Array.from({ length: n + 1 }, (_, i) => { const [x, y] = pt(i / n); return { transform: 'translate(' + (x - 13) + 'px,' + (y - 8) + 'px) scaleX(' + left + ') rotate(' + (i / n - .5) * 50 + 'deg)' }; }), { duration: ms, easing: 'linear', fill: 'both' })); el.remove();
  };
  await done(beam.animate([{ opacity: 0 }, { opacity: .4 }, { opacity: .1 }, { opacity: .4 }], { duration: 500, fill: 'both' })); await wait(300);
  const face = { x: g.x - 14, y: g.y - 14 }, over = { x: -40, y: g.y - 60 };
  for (let i = 0; i < 2; i++) { hop(prank); const f = fly(p, i ? over : { x: -40, y: g.y - 20 }, 40 + 25 * i, 1900); await wait(1300); hop(guard); await f; await wait(500); } // dvakrát vedle
  hop(prank); await fly(p, face, 60, 1800); hop(guard); await fly(face, { x: p.x + 24, y: p.y - 4 }, 70, 1500);
  const bonk = prank.animate([{ rotate: '0deg' }, { rotate: '12deg' }, { rotate: '-9deg' }, { rotate: '0deg' }], { duration: 900 }); await done(bonk);
  await done(beam.animate([{ opacity: .4 }, { opacity: 0 }], { duration: 250, fill: 'both' })); beam.remove();
}

async function roofs(layer) {
  const { W, H, houses } = town(layer), l = houses[0], r = houses.at(-1), tom = actor; if (!tom?.el.isConnected) return;
  const up = (h, html, x, w, hgt) => { const el = add(layer, 'perch', html, x, h.y - hgt); el.style.cssText += 'width:' + w + 'px;height:' + hgt + 'px'; return el; };
  const move = (el, show) => done(el.firstChild.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 700, easing: 'ease-out', fill: 'both', direction: show ? 'normal' : 'reverse' }));
  const tx = () => { const b = tom.el.getBoundingClientRect(); return b.left + b.width / 2 - layer.getBoundingClientRect().left; };
  tom.hold();
  const dir = tx() < W / 2 ? 1 : -1, off = -dir * 66, key = add(layer, 'key', KLAVESA + '<i></i>', tx() + off - 38, H - 48); // klávesa jede za Tomášem na provázku
  key.classList.toggle('left', dir < 0);
  await done(key.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 300 }));
  let pull = true; (function follow() { if (!pull || !layer.isConnected) return; key.style.left = tx() + off - 38 + 'px'; requestAnimationFrame(follow); })();
  await tom.walk(dir * 90); pull = false; key.classList.add('parked');
  const prank = up(r, VTIPALEK, r.x + r.w - 64, 64, 52); await move(prank, true); await wait(1500);
  r.el.classList.add('out'); await wait(1700);
  const kx = key.offsetLeft + 38 - tx(), hop = tom.el.animate([{ translate: '0 0' }, { translate: kx / 2 + 'px -70px', offset: .5 }, { translate: kx + 'px -36px', offset: .9 }, { translate: kx + 'px -32px' }], { duration: 650, easing: 'ease-in-out', fill: 'forwards' });
  await done(hop); key.classList.add('down');
  const guard = up(l, HLIDAC, l.x, 48, 52); await move(guard, true); await wait(400);
  await duel(layer, guard, prank);
  guard.classList.add('hop'); await wait(700); r.el.classList.remove('out'); await wait(900);
  await move(prank, false); await wait(700);
  await done(tom.el.animate([{ translate: kx + 'px -32px' }, { translate: kx / 2 + 'px -60px' }, { translate: '0 0' }], { duration: 500 })); hop.cancel(); tom.release();
  await Promise.all([move(guard, false), done(key.animate([{ transform: 'none' }, { transform: 'scale(0)' }], { duration: 350, fill: 'forwards' }))]);
}

// kdy se objeví k-tý agent z n: nejdřív po jedné, pak lavina (0 až 1)
export const spread = (k, n) => n < 2 ? 0 : Math.log2(1 + 31 * k / (n - 1)) / 5;
// jeden agent přijde k Tomášovi a nakopíruje se v jeho helmě po celém dvoře
async function copyGuy(layer) {
  const g = document.getElementById('guy'), W = layer.clientWidth, H = layer.clientHeight; if (!g) return [];
  const gx = g.getBoundingClientRect().left - layer.getBoundingClientRect().left + 22, side = gx < W / 2 ? 1 : -1, x = gx + side * 48;
  const pop = el => el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: .7 }, { transform: 'none' }], { duration: 300, fill: 'both' });
  const boss = add(layer, 'clone', agent(), x - 22, H - 66); pop(boss);
  const out = [{ el: boss, x, y: H, s: 66 }];
  const say = text => {
    const b = add(layer, 'bubble', '<span>' + text + '</span>', 0, 0), left = Math.min(Math.max(x - b.offsetWidth / 2, 20), W - b.offsetWidth - 20);
    b.style.left = left + 'px'; b.style.top = 'auto'; b.style.setProperty('--tip', Math.min(Math.max(x - left, 20), b.offsetWidth - 20) + 'px'); return b;
  };
  let b = say('Pane Tomáši! Vás si vložíme ještě jednou.'); await wait(2800);
  const n = Math.min(6, Math.floor((W - 40) / 62)), step = (W - 40) / n;
  for (let i = 0; i < n; i++) {
    const cx = 20 + step * (i + .5), el = add(layer, 'guy copy', agent(true), cx, 0); el.style.top = 'auto'; if (i % 2) el.classList.add('left');
    pop(el); out.push({ el, x: cx, y: H, s: 66 }); await wait(380);
  }
  b.remove(); b = say('Hotovo. Vloženo řádků: ' + n + '. Unikátní klíč nikdo nehlídal.'); await wait(3600); b.remove();
  return out;
}
async function clones(layer) {
  const { W, houses, wins } = town(layer), spots = wins.map(w => ({ x: w.x + w.w / 2, y: w.y + w.h, s: Math.min(w.h * 1.25, Math.max(w.w, 11)) }));
  for (const h of houses) for (let x = h.x + 14; x < h.x + h.w - 8; x += 30) spots.push({ x, y: h.y, s: 22 });
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  const T = 13000;
  const all = spots.map((p, i) => {
    const el = add(layer, 'clone', AGENT, p.x - p.s / 2, p.y - p.s); el.style.width = el.style.height = p.s + 'px';
    el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.2)', offset: .7 }, { transform: 'none' }], { duration: 260, delay: spread(i, spots.length) * T, fill: 'both' });
    return { el, ...p };
  });
  await wait(3000); const copies = await copyGuy(layer); all.push(...copies);
  await Promise.all(all.flatMap(c => c.el.getAnimations().map(done))); await wait(500);
  // hrdina proletí přes celou scénu a gumou smaže každého, koho mine
  const T2 = 5000, cy = Math.max(Math.min(...houses.map(h => h.y)) - 20, 60), hero = add(layer, 'hero', HRDINA, 0, cy - 42), px = x => 'translateX(' + (x - 55) + 'px)';
  add(layer, 'stamp', 'DELETE', W / 2, cy + 50).animate([{ opacity: 0, transform: 'translateX(-50%) rotate(-6deg) scale(1.8)' }, { opacity: 1, transform: 'translateX(-50%) rotate(-6deg)', offset: .15 }, { opacity: 1, transform: 'translateX(-50%) rotate(-6deg)', offset: .8 }, { opacity: 0, transform: 'translateX(-50%) rotate(-6deg)' }], { duration: 2400, delay: T2 / 2, fill: 'both' });
  const gone = all.map(c => done(c.el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(5px) skewX(-14deg)', opacity: .7, offset: .3 }, { transform: 'translateX(-5px) skewX(14deg)', opacity: .35, offset: .65 }, { transform: 'translateX(8px) scaleY(.2)', opacity: 0 }], { duration: 700, delay: Math.max(0, (c.x + 40) / (W + 150) * T2), fill: 'both' })));
  await Promise.all([...gone, wait(T2 / 2 + 2400), done(hero.animate([{ transform: px(-70) }, { transform: px(W + 80) }], { duration: T2, easing: 'linear', fill: 'both' }))]);
}

// bublina, která drží nad mluvčím a nevyjede z obrazovky
function speak(layer, text, at, bottom) {
  const b = add(layer, 'bubble', '<span>' + text + '</span>', 0, 0), W = layer.clientWidth; b.style.top = 'auto'; b.style.bottom = bottom + 'px';
  (function follow() {
    if (!b.isConnected) return;
    const x = at(), left = Math.min(Math.max(x - b.offsetWidth / 2, 12), W - b.offsetWidth - 12);
    b.style.left = left + 'px'; b.style.setProperty('--tip', Math.min(Math.max(x - left, 20), b.offsetWidth - 20) + 'px'); requestAnimationFrame(follow);
  })();
  return b;
}

// dvacet studentů táhne faraona přes celý dvůr
const PULLERS = 20;
async function pharaoh(layer) {
  const W = layer.clientWidth, len = 140 + PULLERS * 17 + 40, train = add(layer, 'train', '<div class="sled">' + FARAON + '</div><i class="rope" style="width:' + (PULLERS * 17 + 26) + 'px"></i>', 0, 0);
  train.style.top = 'auto'; train.style.width = len + 'px';
  for (let i = 0; i < PULLERS; i++) { const el = add(train, 'puller', student(i), 146 + i * 17, 0); el.style.top = 'auto'; el.style.bottom = i % 2 ? '0' : '7px'; el.style.zIndex = i % 2 ? 2 : 0; el.style.setProperty('--d', -(i * .37 % 1.1) + 's'); }
  const ms = Math.min(28e3, Math.max(19e3, (W + len) / 60 * 1000)), go = train.animate([{ transform: 'translateX(' + -len + 'px)' }, { transform: 'translateX(' + W + 'px)' }], { duration: ms, easing: 'linear', fill: 'both' });
  const say = async (text, x, from, to) => {
    await wait(Math.max(0, from * ms - (go.currentTime || 0))); if (!train.isConnected) return;
    const b = speak(layer, text, () => train.getBoundingClientRect().left - layer.getBoundingClientRect().left + x, 134);
    await wait((to - from) * ms); b.remove();
  };
  const f = x => (x + len) / (W + len), sled = f(40 - 50), end = f(W - 50); // kdy je faraon na obrazovce
  const m = sled + (end - sled) * .5;
  await Promise.all([done(go), say('Táhněte! Pyramida se odevzdává do půlnoci!', 52, sled, m - .01), say('A neměl to být projekt pro dva?', W < 700 ? 200 : 330, m, m + (end - sled) * .4)]);
}

// přijdou dva učitelé, každý řekne svou hlášku a zase odejde
let staff = [];
async function teachers(layer) {
  const W = layer.clientWidth, H = layer.clientHeight, turn = Math.random() < .5 ? 1 : 0;
  for (let i = 0; i < 2; i++) {
    if (!staff.length) staff = TEACHERS.map(t => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const t = staff.pop(), right = (i + turn) % 2, el = add(layer, 'teacher walk', '<div>' + teacher(t) + '</div>', 0, H - 82), stop = W * (right ? .64 : .36) - 31, from = right ? W + 10 : -72, to = right ? -72 : W + 10;
    if (right) el.classList.add('left');
    const go = (a, b) => done(el.animate([{ transform: 'translateX(' + a + 'px)' }, { transform: 'translateX(' + b + 'px)' }], { duration: Math.abs(b - a) / Math.max(90, W / 9) * 1000, easing: 'linear', fill: 'both' }));
    await go(from, stop); el.classList.remove('walk'); await wait(300); if (!el.isConnected) return;
    const text = t.lines[Math.floor(Math.random() * t.lines.length)], b = speak(layer, text, () => stop + 31, t.small ? 80 : 96);
    await wait(2600 + text.length * 60); b.remove(); el.classList.add('walk'); await go(stop, to); el.remove();
  }
}

// pár se na sebe zakouká, zatáhne závěs, okno zčervená, a pak se ukáže, že se jen učili
async function couple(layer) {
  const { W, H, houses } = town(layer), h = houses.reduce((a, b) => b.h * b.w > a.h * a.w ? b : a), x = Math.min(Math.max(h.x + h.w / 2, 60), W - 60), y = h.y + 12;
  const el = add(layer, 'bigwin', WINDOW, x - 48, y), $ = c => el.querySelector(c), run = (n, frames, ms) => n.animate(frames, { duration: ms, easing: 'ease-in-out', fill: 'both' });
  const [l, r] = [$('.curtain.l'), $('.curtain.r')], draw = shut => Promise.all([l, r].map(c => done(run(c, shut ? [{ transform: 'scaleX(.14)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'scaleX(.14)' }], 1300))));
  const heart = (dx, ms) => { const e = add(layer, 'heart', HEART, x - 8 + dx, y + 4); done(e.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: 'translateY(-16px)', opacity: 1, offset: .3 }, { transform: 'translate(' + dx / 3 + 'px,-62px)', opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'both' })).then(() => e.remove()); };
  $('.study').style.display = 'none';
  await done(run(el, [{ transform: 'scale(0)' }, { transform: 'scale(1.08)', offset: .75 }, { transform: 'none' }], 600)); await wait(900);
  run($('.her'), [{ transform: 'none' }, { transform: 'translateX(4px) rotate(3deg)' }], 900); run($('.him'), [{ transform: 'none' }, { transform: 'translateX(-4px) rotate(-3deg)' }], 900);
  await wait(900); heart(0, 2400); await wait(1700);
  await draw(true); await done(run($('.red'), [{ opacity: 0 }, { opacity: .55 }], 1100));
  for (const dx of [-22, 16, -4, 24]) { heart(dx, 2600); await wait(750); }
  await wait(700); $('.study').style.display = ''; $('.her').getAnimations().concat($('.him').getAnimations()).forEach(a => a.cancel());
  await Promise.all([draw(false), done(run($('.red'), [{ opacity: .55 }, { opacity: .16 }], 1300))]); await wait(400);
  if (!el.isConnected) return;
  const b = speak(layer, 'Hele, ten JOIN nám konečně vyšel!', () => x, H - y + 12); await wait(4200); b.remove();
  await done(run(el, [{ transform: 'none' }, { transform: 'scale(0)' }], 450));
}

const SCENES = [swing, roofs, clones, pharaoh, teachers, couple], KEY = 'dbtrener-scenka'; // příště pokračuje další scénkou
function nextScene() {
  let i = 0; try { i = (+localStorage.getItem(KEY) || 0) % SCENES.length; localStorage.setItem(KEY, (i + 1) % SCENES.length); } catch (e) { i = Math.floor(Math.random() * SCENES.length); }
  return SCENES[i];
}
const FIRST = [12e3, 18e3], GAP = [45e3, 75e3];
const seen = el => { const r = el.getBoundingClientRect(); return !document.hidden && r.bottom > innerHeight * .25; };
export async function startScenes() {
  const layer = document.getElementById('eggs'), still = matchMedia('(prefers-reduced-motion: reduce)'); if (!layer) return;
  await wait(rnd(...FIRST));
  while (layer.isConnected) {
    if (seen(layer) && !still.matches) {
      const W = layer.clientWidth, turned = () => { if (layer.clientWidth !== W) layer.replaceChildren(); }; // po otočení telefonu by postavičky visely jinde
      addEventListener('resize', turned);
      await nextScene()(layer); removeEventListener('resize', turned); layer.replaceChildren();
      await wait(rnd(...GAP));
    } else await wait(4000);
  }
}

// dvorem občas projde další žák, po setmění loupežník, který uteče, když na něj Tomáš posvítí
export async function startWalkers() {
  const yard = document.querySelector('.yard'), still = matchMedia('(prefers-reduced-motion: reduce)'); if (!yard) return;
  let last = -1;
  await wait(rnd(1500, 3500));
  while (yard.isConnected) {
    if (!still.matches && seen(yard.closest('.sky')) && yard.querySelectorAll('.walker').length < 4) {
      let i; do i = Math.floor(Math.random() * 60); while (i % 6 === last); last = i % 6; // dva po sobě nemají stejné triko
      const el = document.createElement('div'), left = Math.random() < .5, out = yard.getBoundingClientRect().left + 50, a = -out, b = yard.clientWidth + out;
      el.className = 'walker' + (left ? ' left' : ''); el.innerHTML = '<div><div class="den">' + student(i, false) + '</div><div class="noc">' + robber(i) + '</div></div>'; yard.prepend(el);
      // posun přes left stejně jako u Tomáše, který na iPadu chodí (chodci s transform tam vidět nebyli, příčina neověřená)
      const go = el.animate([{ left: (left ? b : a) + 'px' }, { left: (left ? a : b) + 'px' }], { duration: (b - a) / rnd(38, 62) * 1000, easing: 'linear', fill: 'both' });
      const spy = setInterval(() => {
        const g = document.getElementById('guy'); if (!g || document.documentElement.dataset.cas !== 'noc') return;
        const d = el.getBoundingClientRect().left - g.getBoundingClientRect().left - 10, ahead = g.classList.contains('left') ? -d : d;
        if (ahead > 15 && ahead < 125) { clearInterval(spy); el.classList.add('spotted'); go.updatePlaybackRate(3.2); }
      }, 150);
      done(go).then(() => { clearInterval(spy); el.remove(); });
    }
    await wait(rnd(5000, 12000));
  }
}
