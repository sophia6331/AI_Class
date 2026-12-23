const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const start = source.indexOf('const puzzles =') + 'const puzzles ='.length;
const marker = source.indexOf('/* =====================================================================\n   二、全域設定', start);
const end = source.lastIndexOf('};', marker) + 2;
const puzzles = vm.runInNewContext('(' + source.slice(start, end).trim().replace(/;$/, '') + ')');
const out = path.join(root, 'assets');

const W = (d, extra = '') => `<path d="${d}" fill="none" stroke="#164f79" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#b8c1c9" stroke="#4f5962" stroke-width="5"/>`;
const jdot = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#164f79"/>`;
const count = (text, noun) => {
  for (const [word, n] of [['three',3],['two',2],['one',1],['a',1]]) if (new RegExp(`\\b${word} ${noun}`).test(text)) return n;
  return 0;
};

function facts(option, inv) {
  const d = option.d.toLowerCase();
  const noBattery = /no battery|without any battery/.test(d), noBulb = /no bulb/.test(d);
  return {
    d,
    batteries: noBattery ? 0 : (count(d, 'batter(?:y|ies)') || inv.battery || 0),
    bulbs: noBulb ? 0 : (count(d, 'bulb(?:s)?') || inv.bulb || 0),
    pins: count(d, '(?:metal )?pushpin(?:s)?') || (/pushpin/.test(d) ? inv.pin || 1 : 0),
    erasers: /rubber eraser/.test(d) ? 1 : 0,
    parallel: /parallel|separate branches|two branches/.test(d),
    gap: /gap|broken wire|hangs in the air|not touch|does not touch|not connected back/.test(d) && !option.ok,
    hanging: /hangs in the air|not connected back/.test(d),
    float: /hanging in the gap/.test(d),
    leftGap: /bottom contact/.test(d),
    short: /short circuit|shortcut|directly connecting|connected directly/.test(d),
    plusPlus: /plus to plus|facing each other plus/.test(d),
    oneTerminal: /only one terminal|only one end/.test(d),
    /* 選項圖不先顯示結果：玩家必須由接法判斷燈泡會不會亮。 */
    oneGlow: false,
    glow: false,
    op: /dimly/.test(d) ? 0.2 : /bright/.test(d) ? 0.55 : 0.38,
    ok: !!option.ok
  };
}

/* ---------- 零件 ----------
   電池：+ 為紅色、− 為藍色；左右端子圓點在 (x+5,y+56) 與 (x+155,y+56)。 */
function battery(x, y, reverse = false) {
  const px = reverse ? 105 : 55, mx = reverse ? 55 : 105;
  return `<g transform="translate(${x} ${y})"><rect x="18" y="15" width="124" height="82" rx="18" fill="#f0c13d" stroke="#654613" stroke-width="7"/>${dot(5,56)}${dot(155,56)}<rect x="67" y="2" width="28" height="16" rx="4" fill="#b9c1c8" stroke="#596169" stroke-width="4"/><path d="M${px-9} 50h18M${px} 41v18" fill="none" stroke="#d63b3b" stroke-width="7" stroke-linecap="round"/><path d="M${mx-10} 50h20" fill="none" stroke="#1f5fbf" stroke-width="7" stroke-linecap="round"/></g>`;
}

/* 燈泡：端子在 (x,y+70*s) 與 (x+160*s,y+70*s) */
function bulbInline(x, y, on, op = 0.38, s = 1) {
  return `<g transform="translate(${x} ${y})${s === 1 ? '' : ` scale(${s})`}">${on ? `<circle cx="80" cy="18" r="60" fill="#ffd653" opacity="${op}" filter="url(#glow)"/>` : ''}${dot(0,70)}${dot(160,70)}<path d="M80-38c-34 0-57 24-57 53 0 22 12 35 27 47 7 6 10 14 11 22h38c1-8 4-16 11-22 15-12 27-25 27-47 0-29-23-53-57-53Z" fill="${on ? '#fff2a0' : '#d3d9df'}" stroke="#52606a" stroke-width="7"/><path d="M54 18q26 17 52 0M61 84h38M64 99h32M69 114h22" fill="none" stroke="#5b4927" stroke-width="7" stroke-linecap="round"/></g>`;
}

function pinBridge(x, y, vertical = true) {
  return vertical
    ? `<g transform="translate(${x} ${y})">${dot(50,0)}${dot(50,130)}<path d="M50 9v112" stroke="#c4ccd2" stroke-width="10"/><path d="M15 38h70L70 70H30Z" fill="#df5e83" stroke="#711e39" stroke-width="6"/></g>`
    : `<g transform="translate(${x} ${y})">${dot(0,50)}${dot(130,50)}<path d="M9 50h112" stroke="#c4ccd2" stroke-width="10"/><path d="M38 15v70l32-15V30Z" fill="#df5e83" stroke="#711e39" stroke-width="6"/></g>`;
}

function eraserBridge(x, y, vertical = true) {
  return vertical
    ? `<g transform="translate(${x} ${y})">${dot(45,0)}${dot(45,130)}<rect x="10" y="28" width="70" height="75" rx="14" fill="#ef7e9d" stroke="#7b2b46" stroke-width="7"/><path d="M13 66h64" stroke="#ffd0dc" stroke-width="7"/></g>`
    : `<g transform="translate(${x} ${y})">${dot(0,45)}${dot(130,45)}<rect x="27" y="10" width="76" height="70" rx="14" fill="#ef7e9d" stroke="#7b2b46" stroke-width="7"/><path d="M65 13v64" stroke="#ffd0dc" stroke-width="7"/></g>`;
}

/* 旋轉後的燈泡本體（底座朝右），不含端子圓點，供 h1_09 自行標出接點 */
function bulbBody(tx, ty, rot = -90) {
  return `<g transform="translate(${tx} ${ty}) rotate(${rot})"><path d="M80-38c-34 0-57 24-57 53 0 22 12 35 27 47 7 6 10 14 11 22h38c1-8 4-16 11-22 15-12 27-25 27-47 0-29-23-53-57-53Z" fill="#d3d9df" stroke="#52606a" stroke-width="7"/><path d="M54 18q26 17 52 0M61 84h38M64 99h32M69 114h22" fill="none" stroke="#5b4927" stroke-width="7" stroke-linecap="round"/></g>`;
}

const frame = () => `<defs><radialGradient id="paper"><stop stop-color="#fffdf5"/><stop offset="1" stop-color="#ead6a6"/></radialGradient><filter id="glow"><feGaussianBlur stdDeviation="14" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="800" height="800" rx="58" fill="url(#paper)"/><rect x="24" y="24" width="752" height="752" rx="44" fill="none" stroke="#715027" stroke-width="10"/><rect x="43" y="43" width="714" height="714" rx="34" fill="none" stroke="#d2aa4b" stroke-width="4"/>`;

/* ---------- 串聯方框迴路 ----------
   上排放燈泡/圖釘/橡皮擦，下排放電池；導線一律只畫到端子圓心。
   項目：{t:'bulb'|'pin'|'eraser'|'battery'|'gap', on, op, rev, touch(緊貼前一個零件), g(與前一個的導線長度), w(gap 寬)} */
const WID = { bulb: 160, pin: 130, eraser: 130, battery: 150 };
function layout(items, L, R) {
  const ws = items.map(it => it.t === 'gap' ? (it.w || 80) : WID[it.t]);
  const gs = items.map((it, i) => i === 0 ? 0 : (it.touch ? 0 : (it.g == null ? 60 : it.g)));
  const block = ws.reduce((s, w) => s + w, 0) + gs.reduce((s, g) => s + g, 0);
  let x = Math.round(L + (R - L - block) / 2);
  return items.map((it, i) => { x += gs[i]; const r = { it, xl: x, xr: x + ws[i] }; x += ws[i]; return r; });
}
function drawEl(it, xl, ty) {
  if (it.t === 'bulb') return bulbInline(xl, ty - 70, !!it.on, it.op);
  if (it.t === 'pin') return pinBridge(xl, ty - 50, false);
  if (it.t === 'eraser') return eraserBridge(xl, ty - 45, false);
  if (it.t === 'battery') return battery(xl - 5, ty - 56, !!it.rev);
  return '';
}
function loop(o) {
  const L = 100, R = 700, TY = o.TY || 270, BY = o.BY || 616;
  const top = layout(o.top || [], L, R), bot = layout(o.bottom || [], L, R);
  let a = '';
  const rowWires = (row, y) => {
    let s = '';
    for (let i = 0; i < row.length - 1; i++) {
      const p = row[i], q = row[i + 1];
      if (p.it.t !== 'gap' && q.it.t !== 'gap' && q.xl > p.xr) s += W(`M${p.xr} ${y}H${q.xl}`);
    }
    return s;
  };
  a += rowWires(top, TY) + rowWires(bot, BY);
  const tl = top.length ? top[0].xl : R, tr = top.length ? top[top.length - 1].xr : R;
  const bl = bot.length ? bot[0].xl : R, br = bot.length ? bot[bot.length - 1].xr : null;
  const toBr = br == null ? '' : `H${br}`;
  /* 左側 */
  if (o.leftGap) a += W(`M${tl} ${TY}H${L}V${TY + 70}`) + W(`M${L} ${TY + 170}V${BY}H${bl}`);
  else a += W(`M${tl} ${TY}H${L}V${BY}H${bl}`);
  /* 右側 */
  const r = o.right;
  let rightEl = '';
  if (o.sameEnd) a += W(`M${tr} ${TY}H${R}V700H${bl}V${BY}`);
  else if (o.hang) a += W(`M${tr} ${TY}H${R}V${BY}H${R - 70}`);
  else if (r === 'gap') a += W(`M${tr} ${TY}H${R}V${TY + 130}`) + W(`M${R} ${TY + 230}V${BY}${toBr}`);
  else if (r && (r.t === 'pin' || r.t === 'eraser')) {
    const y0 = r.y || 365;
    const upEnd = r.float ? y0 - 50 : y0;
    const lowStart = r.float ? y0 + 180 : r.lowGap ? y0 + 200 : y0 + 130;
    a += W(`M${tr} ${TY}H${R}V${upEnd}`) + W(`M${R} ${lowStart}V${BY}${toBr}`);
    rightEl = r.t === 'pin' ? pinBridge(R - 50, y0, true) : eraserBridge(R - 45, y0, true);
  } else a += W(`M${tr} ${TY}H${R}V${BY}${toBr}`);
  top.forEach(p => a += drawEl(p.it, p.xl, TY));
  bot.forEach(p => a += drawEl(p.it, p.xl, BY));
  return { svg: a + rightEl, top, bot };
}

/* ---------- 一般串聯題（由 d 描述推導） ---------- */
function series(f, pid) {
  const bulb = () => ({ t: 'bulb', on: f.glow, op: f.op });
  const bats = [];
  for (let i = 0; i < f.batteries; i++) bats.push({ t: 'battery', rev: f.plusPlus && f.batteries === 2 && i === 0, g: 30 });
  const o = { bottom: bats };
  let top = [];
  if (pid === 'h3' && f.bulbs === 2) {
    /* h3：圖釘 / 橡皮擦畫在「兩顆燈泡之間」 */
    if (f.gap && f.pins) top = [bulb(), { t: 'pin', touch: true }, { t: 'gap', w: 80 }, bulb()];
    else if (f.gap) top = [bulb(), { t: 'gap', w: 110 }, bulb()];
    else if (f.erasers) top = [bulb(), { t: 'eraser', touch: true }, Object.assign(bulb(), { touch: true })];
    else if (f.pins) {
      top = [bulb(), { t: 'pin', touch: true }, Object.assign(bulb(), { touch: true })];
      if (f.pins > 1) o.right = { t: 'pin' };
    } else top = [bulb(), bulb()];
  } else {
    for (let i = 0; i < f.bulbs; i++) top.push(bulb());
    if (f.pins || f.erasers) o.right = { t: f.pins ? 'pin' : 'eraser', lowGap: f.gap, float: f.float };
    else if (f.leftGap) o.leftGap = true;
    else if (f.hanging) o.hang = true;
    else if (f.gap) o.right = 'gap';
  }
  o.top = top;
  return loop(o).svg;
}

/* ---------- 並聯：左右母線只畫到最上面那條支路 ---------- */
function parallel(f) {
  let a = '';
  const n = f.batteries;
  const three = f.bulbs === 3, s = three ? 0.8 : 1;
  const ys = three ? [225, 380, 535] : [285, 485];
  const bxs = n === 1 ? [320] : n === 2 ? [230, 410] : n === 3 ? [140, 320, 500] : [];
  bxs.forEach((x, i) => a += battery(x, 610, f.plusPlus && n === 2 && i === 0));
  for (let i = 0; i < bxs.length - 1; i++) a += W(`M${bxs[i] + 155} 666H${bxs[i + 1] + 5}`);
  const y0 = ys[0];
  if (!n) a += W(`M110 ${y0}V666H690V${y0}`);
  else {
    const lt = bxs[0] + 5, rt = bxs[n - 1] + 155;
    a += W(`M${lt} 666H110V${y0}`);
    /* 只接電池一端：右母線停在電池右端子前，留出明顯空隙，電池上不畫線 */
    a += f.oneTerminal ? W(`M690 ${y0}V666H${rt + 80}`) : W(`M${rt} 666H690V${y0}`);
  }
  const rx = 260 + 160 * s;
  ys.forEach((y, i) => {
    a += W(`M110 ${y}H260`);
    if (f.gap && i === ys.length - 1) a += W(`M${rx} ${y}H505`) + W(`M585 ${y}H690`);
    else if (f.erasers && i === ys.length - 1) a += W(`M${rx} ${y}H475`) + eraserBridge(475, y - 45, false) + W(`M605 ${y}H690`);
    else if (f.pins && i === 0) a += W(`M${rx} ${y}H475`) + pinBridge(475, y - 50, false) + W(`M605 ${y}H690`);
    else a += W(`M${rx} ${y}H690`);
    if (i > 0) a += jdot(110, y) + jdot(690, y);
  });
  ys.forEach((y, i) => a += bulbInline(260, y - 70 * s, f.oneGlow ? i === 0 : f.glow, f.op, s));
  return a;
}

function shortCircuit(f) {
  let a = '';
  const bx = 160; a += battery(bx, 520, false);
  a += W(`M${bx + 5} 576H100V200H470V576H${bx + 155}`);
  for (let i = 0; i < f.bulbs; i++) a += bulbInline(520, 190 + i * 220, false);
  if (f.pins) a += pinBridge(260, 315, false);
  return a;
}

/* ---------- 個別重畫 ---------- */
const bOff = (extra) => Object.assign({ t: 'bulb', on: false }, extra);
const pinI = (extra) => Object.assign({ t: 'pin' }, extra);
const batI = (rev) => ({ t: 'battery', rev: !!rev, g: 30 });
/* 迴路下移，上方留空間放「沒接進電路」的零件 */
const withLoose = (top, bottom) => loop({ TY: 470, BY: 640, top, bottom }).svg;
const SPECIAL = {
  /* e1_02：材料齊全，圖釘也完整接上，但左邊導線另有一個斷點。 */
  e1_02: () => loop({ top: [bOff()], bottom: [batI()], right: { t: 'pin' }, leftGap: true }).svg,
  /* 缺零件：畫成接好線的完整方框，缺的位置以一般導線代替 */
  e1_03: () => loop({ top: [bOff(), pinI()], bottom: [] }).svg,
  e1_04: () => loop({ top: [pinI()], bottom: [batI()] }).svg,
  e1_10: () => loop({ top: [bOff(), pinI(), pinI()], bottom: [] }).svg,
  e2_03: () => withLoose([{ t: 'bulb', on: false }], [batI()]) + bulbInline(320, 130, false),
  e3_05: () => withLoose([{ t: 'bulb', on: false }], [batI()]) + bulbInline(320, 130, false),
  e2_07: () => loop({ top: [bOff(), bOff()], bottom: [] }).svg,
  e2_08: () => loop({ top: [], bottom: [batI(), batI()] }).svg,
  e3_09: () => loop({ top: [bOff(), bOff()], bottom: [] }).svg,
  e3_04: f => parallel(Object.assign({}, f, { batteries: 0, glow: false })),
  h1_08: () => loop({ top: [bOff(), pinI(), { t: 'eraser' }], bottom: [] }).svg,
  h3_09: () => loop({ top: [bOff(), pinI({ touch: true }), bOff({ touch: true })], bottom: [] }).svg,
  h3_10: () => withLoose([], [batI(), pinI({ g: 30 }), batI()]) + bulbInline(150, 130, false) + bulbInline(430, 130, false),
  h1_10: () => bulbInline(80, 200, false) + pinBridge(300, 220, false) + eraserBridge(500, 225, false),
  /* 接法錯誤 */
  /* e1_06：材料齊全，圖釘在迴路中，但兩條回線最後接回電池同一極。 */
  e1_06: () => loop({ top: [bOff(), pinI()], bottom: [batI()], sameEnd: true }).svg,
  /* 直立電池＋旁邊的燈泡：燈泡底座只碰到黃色外殼側面中央；沒有導線、沒有端子圓點 */
  e1_08: () => `<g transform="translate(400 400) scale(1.6) translate(-420 -354)">`
    + `<rect x="300" y="300" width="82" height="124" rx="18" fill="#f0c13d" stroke="#654613" stroke-width="7"/>`
    + `<rect x="327" y="284" width="28" height="16" rx="4" fill="#b9c1c8" stroke="#596169" stroke-width="4"/>`
    + `<path d="M332 330h18M341 321v18" fill="none" stroke="#d63b3b" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M331 396h20" fill="none" stroke="#1f5fbf" stroke-width="7" stroke-linecap="round"/>`
    + bulbBody(499, 282, 90) + `</g>`,
  /* 單一閉合迴路，唯一斷點：燈泡底部接點 ↔ 電池正極（空隙約一個接點直徑） */
  h1_09: () => `<g transform="translate(400 400) scale(1.25) translate(-400 -402)">`
    + W('M332 426V510H587V375') + bulbBody(248, 455, -90) + dot(372, 375) + dot(332, 401) + battery(432, 319) + `</g>`,
  h1_07: () => {
    const r = loop({ top: [bOff()], bottom: [batI()] }), b = r.top[0];
    return r.svg + W(`M${b.xl} 270V380H${b.xl + 15}`) + W(`M${b.xr} 270V380H${b.xr - 15}`) + pinBridge(b.xl + 15, 330, false);
  },
  /* 兩顆電池方向一致、上下兩條平行支路並聯（左母線接正極、右母線接負極）；上方兩燈首尾相接串聯 */
  h2_10: () => `<g transform="translate(0 29)">`
    + W('M195 230H130V580H325') + W('M325 460H130') + W('M355 230H445')
    + W('M605 230H670V580H475') + W('M475 460H670')
    + bulbInline(195, 160, false) + bulbInline(445, 160, false)
    + battery(320, 404) + battery(320, 524) + jdot(130, 460) + jdot(670, 460) + `</g>`
};

function render(option, inv, code, pid) {
  const f = facts(option, inv);
  const art = SPECIAL[code] ? SPECIAL[code](f) : f.short ? shortCircuit(f) : f.parallel ? parallel(f) : series(f, pid);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">${frame()}${art}</svg>`;
}

const seen = new Map(), audit = [];
for (const level of ['easy', 'hard']) for (const puzzle of puzzles.room1[level]) puzzle.options.forEach((option, index) => {
  const code = `r1_${puzzle.id}_${String(index + 1).padStart(2, '0')}`;
  const svg = render(option, puzzle.inv, code.slice(3), puzzle.id), key = `${puzzle.id}:${svg.replace(/\s+/g, ' ')}`;
  if (seen.has(key)) throw new Error(`Duplicate art in one puzzle: ${seen.get(key)} and ${code}`);
  seen.set(key, code); fs.writeFileSync(path.join(out, code + '.svg'), svg);
  const f = facts(option, puzzle.inv);
  audit.push(`${code}\t${option.ok ? 'CORRECT' : 'WRONG'}\tbattery=${f.batteries}\tbulb=${f.bulbs}\tpin=${f.pins}\teraser=${f.erasers}\tparallel=${f.parallel}\tgap=${f.gap}\tshort=${f.short}\t${option.d}`);
});
fs.writeFileSync(path.join(root, 'R1_ASSET_AUDIT.txt'), audit.join('\r\n') + '\r\n');
console.log(`Generated ${audit.length} terminal-connected room-1 circuit SVGs; no masking rectangles are used for gaps.`);
