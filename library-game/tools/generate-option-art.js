const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const start = source.indexOf('const puzzles =') + 'const puzzles ='.length;
const marker = source.indexOf('/* =====================================================================\n   二、全域設定', start);
const objectEnd = source.lastIndexOf('};', marker) + 2;
const puzzles = vm.runInNewContext('(' + source.slice(start, objectEnd).replace(/;\s*$/, '') + ')');
const out = path.join(root, 'assets');
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));

const wordCount = (text, thing) => {
  if (new RegExp(`three ${thing}`).test(text)) return 3;
  if (new RegExp(`two ${thing}`).test(text)) return 2;
  if (new RegExp(`one ${thing}`).test(text) || new RegExp(`a ${thing}`).test(text)) return 1;
  return 0;
};

const battery = (x, y, flip = false) => `<g transform="translate(${x} ${y}) ${flip ? 'rotate(180 55 100)' : ''}">
  <rect x="8" y="18" width="94" height="170" rx="22" fill="#c79a28" stroke="#5a3b12" stroke-width="8"/><rect x="17" y="38" width="76" height="130" rx="13" fill="#f1c94d"/>
  <rect x="36" y="0" width="38" height="24" rx="7" fill="#b8bcc3" stroke="#565b64" stroke-width="6"/><text x="55" y="82" text-anchor="middle" font-size="46" font-weight="900" fill="#44300d">+</text><text x="55" y="150" text-anchor="middle" font-size="48" font-weight="900" fill="#44300d">−</text></g>`;

const bulb = (x, y, on) => `<g transform="translate(${x} ${y})">${on ? '<circle cx="70" cy="62" r="68" fill="#ffd85a" opacity=".38" filter="url(#glow)"/>' : ''}
  <path d="M70 8c-37 0-62 27-62 59 0 25 13 39 29 52 8 7 11 17 12 26h42c1-9 4-19 12-26 16-13 29-27 29-52C132 35 107 8 70 8Z" fill="${on ? '#fff3a0' : '#cdd4da'}" stroke="#4f5962" stroke-width="8"/>
  <path d="M42 65c17 12 39 12 56 0M49 145h42M51 161h38M57 177h26" fill="none" stroke="#5a4a2a" stroke-width="9" stroke-linecap="round"/></g>`;
const pin = (x, y, rotate = 0) => `<g transform="translate(${x} ${y}) rotate(${rotate} 55 75)"><path d="M20 18h70l-17 35v28H37V53Z" fill="#d34b6d" stroke="#6d1831" stroke-width="7"/><path d="M55 81v70" stroke="#b8c0c8" stroke-width="9"/><path d="M55 147l-8-17h16Z" fill="#dbe1e6"/></g>`;
const eraser = (x, y, rotate = 0) => `<g transform="translate(${x} ${y}) rotate(${rotate} 65 40)"><rect x="4" y="5" width="122" height="70" rx="16" fill="#ef7293" stroke="#7b2940" stroke-width="8"/><path d="M78 8v64" stroke="#f7c2d0" stroke-width="8"/></g>`;
const wire = d => `<path d="${d}" fill="none" stroke="#154a74" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;

function analyse(option) {
  const d = option.d.toLowerCase();
  let batteries = wordCount(d, 'batter(?:y|ies)'), bulbs = wordCount(d, 'bulb(?:s)?');
  if (/no batter|without any battery/.test(d)) batteries = 0;
  if (/no bulb/.test(d)) bulbs = 0;
  return { d, batteries: Math.min(3, batteries), bulbs: Math.min(3, bulbs), ok: !!option.ok,
    missingBattery: /no batter|without any battery/.test(d), missingBulb: /no bulb/.test(d),
    parallel: /parallel|separate branches|two branches/.test(d), gap: /gap|broken wire|hangs in the air|does not touch|not touch|not connected back/.test(d),
    pin: /pushpin/.test(d), eraser: /rubber eraser/.test(d), plusPlus: /plus to plus|facing each other plus/.test(d),
    unconnected: /sitting|lying next|lying in a row|not connected|beside/.test(d), short: /short circuit|directly connecting|connected directly/.test(d),
    oneEnd: /only one terminal|only one end/.test(d), sameEnd: /same end/.test(d), sideTouch: /touching only the side/.test(d) };
}

function circuitArt(option, inv) {
  const c = analyse(option); let art = '';
  /* 每張候選圖都必須使用題目給的完整材料，差別只能在「接法」。 */
  c.batteries = inv.battery || 0;
  c.bulbs = inv.bulb || 0;
  c.pin = !!inv.pin;
  c.eraser = !!inv.eraser;
  if (c.ok) { c.gap = false; c.unconnected = false; }
  if (c.missingBattery || c.missingBulb) c.gap = true;
  const bg = `<defs><radialGradient id="paper"><stop stop-color="#fffdf5"/><stop offset="1" stop-color="#e9d5a6"/></radialGradient><filter id="glow"><feGaussianBlur stdDeviation="16" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="800" height="800" rx="58" fill="url(#paper)"/><rect x="24" y="24" width="752" height="752" rx="44" fill="none" stroke="#715027" stroke-width="10"/><rect x="44" y="44" width="712" height="712" rx="34" fill="none" stroke="#d1aa4b" stroke-width="4"/>`;
  if (c.short) {
    art += battery(105, 285) + wire('M160 285 V170 H430 V590 H160 V485');
    for (let i = 0; i < c.bulbs; i++) art += bulb(500 + i * 120, 270, false);
  } else if (c.parallel && c.batteries > 0) {
    art += battery(82, 300); if (c.batteries > 1) art += battery(190, 300, c.plusPlus);
    const left = c.batteries > 1 ? 300 : 190;
    art += wire(`M${left} 325 H660 M${left} 475 H660 M${left} 325 V475 M660 325 V475`);
    const count = Math.max(2, c.bulbs), ys = count === 3 ? [145, 325, 505] : [220, 430];
    ys.forEach((y, i) => { art += c.gap && i === 1 ? wire(`M${left} ${y + 60} H385 M490 ${y + 60} H660`) : wire(`M${left} ${y + 60} H660`); art += bulb(360, y, c.ok && !(c.gap && i === 1)); });
    if (c.oneEnd) art += `<rect x="630" y="270" width="70" height="260" fill="#ead9b0" opacity=".95"/>`;
  } else if (c.batteries === 0) {
    for (let i = 0; i < Math.max(1, c.bulbs); i++) art += bulb(75 + i * 220, 255, false);
    if (c.pin) art += pin(525, 325, 90); if (c.eraser) art += eraser(515, 500, -10);
    if (!c.unconnected) art += wire('M140 545 H650');
  } else {
    const by = 470; for (let i = 0; i < c.batteries; i++) art += battery(55 + i * 105, by, c.plusPlus && i === 1);
    for (let i = 0; i < Math.max(1, c.bulbs); i++) art += bulb(300 + i * 185, 160, c.ok && !c.gap && !c.eraser && !c.plusPlus);
    const startX = 110 + Math.max(0, c.batteries - 1) * 105;
    if (c.gap) art += wire(`M${startX} ${by} V240 H345 M455 240 H660 V650 H${startX} V${by + 190}`);
    else if (c.sameEnd) art += wire(`M${startX} ${by} V240 H660 V650 H${startX} V${by + 70}`);
    else if (c.sideTouch) art += wire(`M${startX} ${by} V240 H350 M510 240 H660 V650 H${startX} V${by + 190}`);
    else art += wire(`M${startX} ${by} V240 H660 V650 H${startX} V${by + 190}`);
    if (c.pin) art += pin(c.gap ? 370 : 405, c.gap ? 178 : 190, 90);
    if (c.eraser) art += eraser(c.gap ? 360 : 405, c.gap ? 205 : 205, 0);
    if (c.unconnected) art += `<rect x="580" y="145" width="145" height="485" fill="#ead9b0" opacity=".92"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">${bg}${art}</svg>`;
}

for (const diff of ['easy', 'hard']) for (const puzzle of puzzles.room1[diff]) puzzle.options.forEach((option, index) => {
  const code = `r1_${puzzle.id}_${String(index + 1).padStart(2, '0')}`;
  fs.writeFileSync(path.join(out, code + '.svg'), circuitArt(option, puzzle.inv));
});

const doorScenes = {
  hospital:['🏥','➕','🩺','#4d88a8','#b7e3ef'], library:['📚','📖','🪶','#6b3f8e','#c5a9dd'], postoffice:['📮','✉️','📦','#a83c43','#f0b0a3'], zoo:['🦁','🌿','🐾','#597d38','#c6dd8a'], bakery:['🥖','🥐','🍞','#9a5a2c','#f1c078'], park:['🌳','🌼','🦋','#3c7b58','#a9df9b'], supermarket:['🛒','🍎','🥕','#3c8584','#9fdfcf'], gym:['🏀','🏋️','🏆','#a54d35','#f0ad72'], airport:['✈️','☁️','🧳','#356a9a','#9ed1ed'], museum:['🏛️','🏺','🖼️','#776144','#dbc493'], bank:['🏦','🪙','💰','#526d46','#d3c57d'], cinema:['🎬','🍿','🎞️','#74375f','#cf9fc4'], rainy:['☔','🌧️','💧','#385f8a','#88b6de'], sunny:['☀️','🌻','✨','#b27622','#f8d36b'], snowy:['⛄','❄️','🧣','#6085a6','#d8eef5'], windy:['🌬️','🍃','🪁','#4b7f7c','#a9ddd4'], cloudy:['☁️','🌥️','🕊️','#67727d','#c4cbd0'], foggy:['🌫️','🏮','🌲','#58666a','#bec8c7'], artroom:['🎨','🖌️','🖼️','#9a4668','#efb4c9'], musicroom:['🎹','🎵','🎻','#5c4b91','#bdb0e8'], sciencelab:['🔬','🧪','⚗️','#3a7a7c','#9fe1d4'], computerroom:['💻','⌨️','🖱️','#375b88','#8fb8e7'], cafeteria:['🍱','🥛','🍎','#9a6135','#ecc18c']
};
for (const [id, door] of Object.entries(puzzles.room3.doors)) {
  const [main, extra1, extra2, dark, light] = doorScenes[id] || [door.emoji,'✨','📚','#405a78','#9bc4de'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900"><defs><linearGradient id="scene" y2="1"><stop stop-color="${light}"/><stop offset=".55" stop-color="${dark}"/><stop offset="1" stop-color="#09131f"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="12" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><path d="M52 860V275Q52 55 300 24Q548 55 548 275V860Z" fill="#241308" stroke="#e1b755" stroke-width="20"/><path d="M88 836V286Q88 104 300 68Q512 104 512 286V836Z" fill="url(#scene)" stroke="#70441d" stroke-width="12"/><circle cx="300" cy="360" r="190" fill="#07101c35" stroke="#ffe69a" stroke-width="7"/><text x="300" y="445" text-anchor="middle" font-size="260" filter="url(#glow)">${esc(main)}</text><text x="155" y="680" text-anchor="middle" font-size="100">${esc(extra1)}</text><text x="440" y="680" text-anchor="middle" font-size="100">${esc(extra2)}</text><path d="M125 760Q300 700 475 760" fill="none" stroke="#ffe69a" stroke-width="9" opacity=".75"/><circle cx="460" cy="775" r="22" fill="#ffe69a" filter="url(#glow)"/></svg>`;
  fs.writeFileSync(path.join(out, `r3_door_${id}.svg`), svg);
}
console.log('Generated 60 material-based circuit illustrations and 23 full-scene magical door illustrations.');
