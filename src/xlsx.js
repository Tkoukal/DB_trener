/* Zapíše úlohu do souboru .xlsx: list Zadání, list Úloha (stejné buňky jako v aplikaci) a list Kontrola.
   Bez knihovny: xlsx je zip s několika soubory XML, tady bez komprese. */
import { at, addr } from './sheet.js';

const x = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', M = 'xmlns="' + NS + 'spreadsheetml/2006/main"';
// styly: 0 nic, 1 tučně, 2 zadané číslo, 3 žlutá odpověď, 4 text se zalomením
const STYLES = HEAD + '<styleSheet ' + M + '><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDDEBF7"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF2B3"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf xfId="0"/><xf fontId="1" applyFont="1" xfId="0"/><xf fillId="2" borderId="1" applyFill="1" applyBorder="1" xfId="0"/><xf fillId="3" borderId="1" applyFill="1" applyBorder="1" xfId="0"/><xf xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
// cells: { A1: { v: hodnota | f: vzorec anglicky s čárkami, s: styl } }
function sheet(cells, widths) {
  const rows = {}; for (const a in cells) { const [r, c] = at(a); (rows[r] ||= []).push([c, a, cells[a]]); }
  return HEAD + '<worksheet ' + M + '><cols>' + widths.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols><sheetData>' + Object.keys(rows).map(Number).sort((a, b) => a - b).map(r => '<row r="' + (r + 1) + '">' + rows[r].sort((a, b) => a[0] - b[0]).map(([, a, q]) => {
    const s = ' r="' + a + '" s="' + (q.s || 0) + '"';
    return q.f ? '<c' + s + ' t="str"><f>' + x(q.f) + '</f></c>' : typeof q.v === 'number' ? '<c' + s + '><v>' + q.v + '</v></c>' : q.v === undefined ? '<c' + s + '/>' : '<c' + s + ' t="inlineStr"><is><t xml:space="preserve">' + x(q.v) + '</t></is></c>';
  }).join('') + '</row>').join('') + '</sheetData></worksheet>';
}
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const y of b) c = crcT[(c ^ y) & 255] ^ (c >>> 8); return ~c >>> 0; };
function zip(files) {
  const enc = new TextEncoder(), parts = [], dir = []; let off = 0;
  const le = (...p) => { const b = new Uint8Array(p.reduce((s, [, n]) => s + n, 0)); let i = 0; for (const [v, n] of p) for (let k = 0; k < n; k++) b[i++] = Math.floor(v / 256 ** k) & 255; return b; };
  for (const [name, body] of files) {
    const n = enc.encode(name), d = enc.encode(body), meta = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x5c21, 2], [crc(d), 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]];
    const h = le([0x04034b50, 4], ...meta); parts.push(h, n, d);
    dir.push(le([0x02014b50, 4], [20, 2], ...meta, [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]), n); off += h.length + n.length + d.length;
  }
  const size = dir.reduce((s, b) => s + b.length, 0), all = [...parts, ...dir, le([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [off, 4], [0, 2])];
  const out = new Uint8Array(off + size + 22); let i = 0; for (const b of all) { out.set(b, i); i += b.length; } return out;
}
/* tasks: [{ name, q, text, cells, want: { adresa: správná hodnota }, tips: [řádky] }] */
export function makeXlsx(tasks) {
  const sheets = []; const one = tasks.length === 1;
  for (const t of tasks) {
    const nm = one ? 'Úloha' : t.name, cells = {};
    for (const a in t.cells) cells[a] = { v: t.cells[a], s: typeof t.cells[a] === 'number' ? 2 : 1 };
    for (const a in t.want) cells[a] = { s: 3 };
    const [R] = Object.keys(cells).map(at).reduce(([r], [q]) => [Math.max(r, q)], [0]);
    if (!one) { cells[addr(R + 2, 0)] = { v: t.q, s: 1 }; if (t.text) cells[addr(R + 3, 0)] = { v: t.text }; }
    else sheets.push(['Zadání', sheet({ A1: { v: t.q, s: 1 }, A2: { v: t.text || '', s: 4 }, A4: { v: 'Počítej na listu Úloha. Modrá čísla jsou ze zadání, do žlutých buněk patří vzorce.', s: 4 }, A5: { v: 'List Kontrola ti řekne, co sedí. Hotový žlutý blok můžeš zkopírovat a vložit zpátky do aplikace.', s: 4 } }, [90])]);
    sheets.push([nm, sheet(cells, [20, ...Array(11).fill(12)])]);
  }
  const chk = { A1: { v: 'Úloha', s: 1 }, B1: { v: 'Buňka', s: 1 }, C1: { v: 'Výsledek', s: 1 } }; let r = 1;
  for (const t of tasks) for (const a in t.want) {
    const nm = one ? 'Úloha' : t.name, ref = "'" + nm + "'!" + a, w = t.want[a];
    chk[addr(r, 0)] = { v: nm }; chk[addr(r, 1)] = { v: a };
    chk[addr(r++, 2)] = { f: 'IF(' + ref + '="","prázdné",' + (typeof w === 'number' ? 'IFERROR(IF(ABS(' + ref + '-(' + w + '))<=' + Math.max(0.0051, Math.abs(w) * 1e-4) + ',"OK","nesedí"),"není číslo")' : 'IF(' + ref + '="' + w + '","OK","nesedí")') + ')' };
  }
  sheets.push(['Kontrola', sheet(chk, [20, 10, 14])]);
  return zip([
    ['[Content_Types].xml', HEAD + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map((_, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>'],
    ['_rels/.rels', HEAD + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + NS + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', HEAD + '<workbook ' + M + ' xmlns:r="' + NS + 'officeDocument/2006/relationships"><sheets>' + sheets.map(([n], i) => '<sheet name="' + x(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>'],
    ['xl/_rels/workbook.xml.rels', HEAD + '<Relationships xmlns="' + NS + 'package/2006/relationships">' + sheets.map((_, i) => '<Relationship Id="rId' + (i + 1) + '" Type="' + NS + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="' + NS + 'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', STYLES], ...sheets.map(([, b], i) => ['xl/worksheets/sheet' + (i + 1) + '.xml', b])
  ]);
}
