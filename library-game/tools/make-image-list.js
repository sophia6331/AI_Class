/* 產生素材清單：node tools/make-image-list.js
   讀取 game.js 的題庫區（END OF EDITABLE DATA 之前），輸出 IMAGE_PROMPTS.md 與 image-list.csv */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const data = src.split('/* ===== END OF EDITABLE DATA')[0];
const ctx = vm.runInNewContext(data + '\n;({ puzzles, ASSETS, CONFIG, list: listAllAssets() })');
const rows = ctx.list;
const groups = {};
rows.forEach(r => (groups[r.group] = groups[r.group] || []).push(r));
const ext = ctx.CONFIG.assetExt, dir = ctx.CONFIG.assetDir;
let md = `# 素材清單與生圖 Prompt\n\n- 共 **${rows.length}** 張圖。全部存放在 \`${dir}\`，檔名＝「代號.${ext}」。\n- 沒有圖的時候，遊戲會自動用 emoji／文字代用，所以可以分批補圖。\n- 房間 1 的選項圖、房間 3 的門圖，代號由題庫自動產生；改了題目後請重新執行 \`node tools/make-image-list.js\` 更新本清單。\n- 圖中**不要出現文字**（門牌、標籤文字由遊戲用 HTML 疊上去，避免生圖錯字）。\n\n`;
Object.entries(groups).forEach(([g, list]) => {
  md += `## ${g}（${list.length} 張）\n\n| 代號 | 存檔檔名 | 建議尺寸 | Prompt |\n|---|---|---|---|\n`;
  list.forEach(r => { md += `| \`${r.code}\` | \`${dir}${r.code}.${ext}\` | ${r.size} | ${r.prompt.replace(/\|/g, '/')} |\n`; });
  md += '\n';
});
fs.writeFileSync(path.join(root, 'IMAGE_PROMPTS.md'), md);
const csv = '﻿code,file,group,size,prompt\n' + rows.map(r => [r.code, dir + r.code + '.' + ext, r.group, r.size, r.prompt].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
fs.writeFileSync(path.join(root, 'image-list.csv'), csv);
// 檢查題庫
let bad = 0;
['easy', 'hard'].forEach(d => {
  ctx.puzzles.room1[d].forEach(p => { const ok = p.options.filter(o => o.ok).length; if (p.options.length !== 10 || ok < 1) { bad++; console.warn('room1', d, p.id, '選項數/正解數異常', p.options.length, ok); } });
  ctx.puzzles.room3[d].forEach(p => { const n = p.doors.correct.length + p.doors.wrong.length; if (n !== 10) { bad++; console.warn('room3', d, p.id, '門數量不是 10：', n); }
    [...p.doors.correct, ...p.doors.wrong].forEach(id => { if (!ctx.puzzles.room3.doors[id]) { bad++; console.warn('room3 缺少門代號', id); } }); });
});
console.log('完成：', rows.length, '張圖；題庫檢查', bad ? '有 ' + bad + ' 個問題' : '通過');
