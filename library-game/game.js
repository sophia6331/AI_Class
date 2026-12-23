/* =====================================================================
   神秘圖書館的時間裂縫 ── game.js
   =====================================================================

   ★★★ 如何修改題目（給出題的小朋友看）★★★
   ---------------------------------------------------------------------
   1. 所有題目、選項、答案、提示、難度參數，都在下面的 `puzzles` 物件裡。
      結構：puzzles.room1 ~ room4，每間房有 easy（青少年分館）與 hard（古代禁書庫），
            每個難度各有 3 題，遊戲開始時會「隨機抽 1 題」。
   2. 只改引號 '' 裡面的文字就好，不要刪掉逗號 , 和大括號 { }。
   3. 各房間的題目格式：
      ● room1 期刊室（電路）：每題有 inv（材料數量）、question、hint、options（10 個接法）
            options 每個：sk=簡易符號（圖片還沒換上前顯示）、d=英文畫面描述（給生圖用）、
                         ok=true 代表「這個接法能讓燈全亮」、why=答錯時的說明
            每次會從 10 個選項中抽「1 個 ok:true + 2 個 ok:false」顯示。
      ● room2 蛇影迴廊：每題有 question、correct（正確答案）、wrong（錯誤答案們）、hint
            難度參數（蛇速度、格子大小…）在 params 裡。
      ● room3 文學室（英文）：book 是燒焦的書（用 ▓▓▓ 表示燒掉的字），
            doors.correct / doors.wrong 是門的代號（代號在 puzzles.room3.doors 裡定義）。
            每次會從 doors 中抽「1 個正確 + 2 個錯誤」。
      ● room4 鼠患密室：rule=條件說明，target=符合條件的老鼠標籤，other=不符合的標籤。
   4. 想加新房間、新道具、換圖片：
      ● 圖片：把圖存成 assets/代號.png（代號可在 IMAGE_PROMPTS.md 查到），沒有圖時自動用 emoji 代替。
      ● 全域規則（總時間、生命、提示卡次數…）在下方 CONFIG。
      ● 想加新房間：複製某個 puzzles.roomX 區塊 → 在 CONFIG.roomOrder 加入名稱 →
        在檔案後半段的 Rooms 物件新增同名函式（參考 Rooms.room3 最簡單）。
   5. 測試小技巧：網址後面加 ?dev=1 會出現「跳關/加命」測試列，並在選項上顯示答案標記。
   ===================================================================== */

/* =====================================================================
   一、題庫  puzzles   （★ 要改題目，只要改這裡 ★）
   ===================================================================== */
const puzzles = {

  /* ---------- 首頁 / 通用文字 ---------- */
  meta: {
    title: '神秘圖書館的時間裂縫',
    story: [
      '深夜，神秘圖書館的鐘聲大作，一道金色的時間裂縫在書架間裂開，把你吞了進去。',
      '這裡的房間會不斷改變，時間也一直倒流——只要失敗，一切就會重來。',
      '你的目標：在 3 分鐘內解開 4 間房間的謎題，逃出圖書館！'
    ],
    paths: {                       // 首頁兩個按鈕（只顯示名稱）
      easy: { name: '青少年分館', icon: '📗' },
      hard: { name: '古代禁書庫', icon: '📕' }
    },
    rewind: {                      // 時間倒流畫面的原因文字
      lives: '你的生命用完了……',
      time: '沙漏的最後一粒沙落下了……',
      room: '這間房間的時間用完了……',
      ammo: '彈珠用完了，老鼠還在竄動……'
    },
    win: '時間裂縫關閉！\n你成功逃出神秘圖書館！',
    winSub: '鐘聲停了，書架恢復了安靜。你帶著滿滿的知識走出大門。'
  },

  /* ==================================================================
     房間 1：期刊室（自然課：電路串聯與並聯）
     ================================================================== */
  room1: {
    name: '期刊室',
    goal: '接出正確的電路，讓所有燈泡亮起來！',
    timeLimit: { easy: 50, hard: 45 },            // 本房間秒數上限
    layout: { type: 'grid', cols: 3 },            // 選項排列：grid（幾欄）
    clear: '燈泡全都亮了！書架轟隆隆地移開，露出通往下一間的走廊。',
    cutscene: {
      easy: [
        '鐘聲響起，書架在你眼前緩緩移動……',
        '你跌進一間堆滿舊期刊的房間。桌上散落著電池、燈泡和圖釘，牆上的電燈全都熄滅了。',
        '找出正確的電路接法，讓燈泡亮起來！'
      ],
      hard: [
        '鐘聲響起，書架在黑暗中低聲移位……',
        '這裡是古代禁書庫的期刊室，空氣裡有金屬與灰塵的味道。電路零件散落一地，其中有些根本派不上用場。',
        '判斷串聯與並聯的條件，點亮所有的燈——你只有 3 條命。'
      ]
    },
    /* 材料目錄（inv 裡用 key 指定數量）。code 是圖片代號，d 是生圖描述 */
    items: {
      battery: { icon: '🔋', name: '電池', code: 'item_battery', d: 'one AA battery with clearly marked + and − ends' },
      bulb:    { icon: '💡', name: '燈泡', code: 'item_bulb',    d: 'one small light bulb on a base, not glowing' },
      pin:     { icon: '📌', name: '圖釘（金屬，會導電）', code: 'item_pin', d: 'one shiny metal pushpin' },
      eraser:  { icon: '🧽', name: '橡皮擦（塑膠，不導電）', code: 'item_eraser', d: 'one pink rubber eraser' }
    },
    /* 選項圖片代號自動產生：r1_題目id_兩位數編號，例如 r1_e1_03 */
    easy: [
      { id: 'e1',
        inv: { battery: 1, bulb: 1, pin: 1 },
        question: '電路中間有一個缺口，要用「圖釘」來補。哪一張接法能讓燈泡亮起來？',
        hint: '電流要走完整的一圈：電池(＋) → 燈泡 → 圖釘 → 電池(－)，中間不能有缺口。',
        options: [
          { sk: '🔋→💡→📌→🔋（一整圈）', d: 'one battery, one bulb and a metal pushpin bridging the gap, forming one complete closed loop, bulb glowing', ok: true, why: '電流走完整圈了！' },
          { sk: '🔋→💡→📌，另一處仍有缺口', d: 'one battery, one bulb and one metal pushpin; the pushpin fully bridges its assigned gap, but a separate visible break remains elsewhere in the loop, bulb off', ok: false, why: '圖釘雖然接好了，但電路另一邊還有缺口。' },
          { sk: '💡→📌　（沒有電池）', d: 'a bulb and a pushpin connected by wires, no battery anywhere, bulb off', ok: false, why: '沒有電池，就沒有電流。' },
          { sk: '🔋→📌→🔋（沒有燈泡）', d: 'a battery and a pushpin connected in a loop, no bulb in the circuit', ok: false, why: '電路裡沒有燈泡，題目要讓燈泡亮喔。' },
          { sk: '🔋→🧽→💡（橡皮擦補洞）', d: 'one battery and one bulb, the gap is bridged by a pink rubber eraser, bulb off', ok: false, why: '橡皮擦不導電，而且你的材料裡沒有橡皮擦。' },
          { sk: '🔋→💡→📌，回線接回同一極', d: 'one battery, one bulb and one metal pushpin all connected, but both return wires lead to the same battery terminal, bulb off', ok: false, why: '材料都有用到，但電路兩端接在電池同一極，不會形成完整迴路。' },
          { sk: '🔋 💡→📌（圖釘沒碰到電池）', d: 'a battery, a bulb and a pushpin, but the pushpin does not touch the battery, small gap remains', ok: false, why: '圖釘要確實碰到電池才通電。' },
          { sk: '💡 只碰電池側面', d: 'a bulb touching only the side of a battery, wires missing, bulb off', ok: false, why: '燈泡要接到電池的兩端。' },
          { sk: '🔋🔋→💡→📌', d: 'two batteries connected to one bulb and a pushpin, bulb glowing bright', ok: false, why: '你的材料只有 1 顆電池喔！' },
          { sk: '📌→📌→💡（兩根圖釘）', d: 'two pushpins and a bulb connected in a row, no battery, bulb off', ok: false, why: '沒有電池，而且你只有 1 根圖釘。' }
        ] },
      { id: 'e2',
        inv: { battery: 2, bulb: 2 },
        question: '兩顆燈泡都要亮！把燈泡「一顆接著一顆」排成一條路，叫做串聯。哪一張接法正確？',
        hint: '串聯：電池 → 燈泡 → 燈泡 → 回到電池，只有一條路，而且不能有缺口。',
        options: [
          { sk: '🔋🔋→💡→💡→回（兩顆電池接一圈）', d: 'two batteries connected end to end (plus to minus) in series with two bulbs in one closed loop, both bulbs glowing', ok: true, why: '兩顆燈泡串在同一條路上，都亮了！' },
          { sk: '🔋→💡→💡→回（一顆電池）', d: 'one battery in series with two bulbs in one closed loop, both bulbs glowing dimly', ok: true, why: '燈泡雖然比較暗，但兩顆都亮了！' },
          { sk: '🔋→💡→回　＋　💡 沒接', d: 'one battery connected to one bulb in a loop, a second bulb lying next to it not connected', ok: false, why: '第二顆燈泡沒有接進電路。' },
          { sk: '🔋🔋（＋碰＋）→💡→💡', d: 'two batteries facing each other plus to plus, connected with two bulbs, bulbs off', ok: false, why: '兩顆電池要「正接負」，同極相碰電會互相抵消。' },
          { sk: '🔋→💡→💡　（有缺口）', d: 'one battery and two bulbs in a row with a gap in the wire, bulbs off', ok: false, why: '電路有缺口，電流走不完。' },
          { sk: '🔋→💡💡（另一端懸空）', d: 'a battery connected to two bulbs but the last wire hangs in the air, not connected back to battery', ok: false, why: '最後一條線要接回電池。' },
          { sk: '💡💡　（沒有電池）', d: 'two bulbs connected together with wires and no battery', ok: false, why: '沒有電池就沒有電。' },
          { sk: '🔋🔋→回（沒有燈泡）', d: 'two batteries connected in a loop by wires only, no bulbs', ok: false, why: '電路裡沒有燈泡。' },
          { sk: '🔋🔋🔋→💡→💡', d: 'three batteries in series with two bulbs, bulbs very bright', ok: false, why: '你只有 2 顆電池喔！' },
          { sk: '🔋→💡→📌→💡', d: 'one battery, two bulbs and a metal pushpin in a loop, bulbs glowing', ok: false, why: '你的材料沒有圖釘。' }
        ] },
      { id: 'e3',
        inv: { battery: 1, bulb: 2 },
        question: '兩顆燈泡都要亮，而且要接成「並聯」——像兩條分開的小路，每顆燈泡各有自己的路回到電池。',
        hint: '並聯：電池的＋端分出兩條路，各通過一顆燈泡，再一起回到電池的－端。',
        options: [
          { sk: '🔋→（💡／💡 兩條分路）→回', d: 'one battery with two bulbs wired in parallel, two separate branches each with one bulb, both bulbs glowing', ok: true, why: '兩條分路各有一顆燈，這就是並聯！' },
          { sk: '🔋→💡→💡→回（串聯）', d: 'one battery with two bulbs in series on a single path, both glowing dimly', ok: false, why: '這是串聯，只有一條路。' },
          { sk: '並聯，但一條支路斷了', d: 'two bulbs in parallel branches but one branch has a broken wire, only one bulb glowing', ok: false, why: '其中一條支路斷掉，只有一顆會亮。' },
          { sk: '兩燈並聯，沒接電池', d: 'two bulbs wired in parallel but not connected to any battery', ok: false, why: '沒有接到電池。' },
          { sk: '🔋→💡　＋　💡 單獨放著', d: 'a battery and one bulb in a loop, the other bulb sitting alone unconnected', ok: false, why: '有一顆燈泡沒有接進電路。' },
          { sk: '兩燈並聯，只接電池一端', d: 'two parallel bulbs connected to only one terminal of the battery', ok: false, why: '要同時接到電池的＋和－。' },
          { sk: '🔋🔋＋兩燈並聯', d: 'two batteries with two parallel bulbs', ok: false, why: '你只有 1 顆電池。' },
          { sk: '一燈在路上、一燈被橡皮擦隔開', d: 'two bulbs in parallel but one branch contains a rubber eraser blocking the wire', ok: false, why: '橡皮擦不導電，那條支路是斷的。' },
          { sk: '💡💡 並排，沒有電池', d: 'two bulbs placed side by side with wires, no battery', ok: false, why: '沒有電池。' },
          { sk: '🔋→導線→回，燈泡在旁邊', d: 'a battery connected directly to itself with a plain wire, two bulbs sitting beside it not in the loop', ok: false, why: '電流直接走導線，燈泡沒有接在路上（短路）。' }
        ] }
    ],
    hard: [
      { id: 'h1',
        inv: { battery: 2, bulb: 1, pin: 1, eraser: 1 },
        question: '燈泡要亮起來。電路中間有個缺口，必須用「適合的材料」補起來。',
        hint: '缺口只能用導體補；電池若有兩顆，方向要接對（正接負）。',
        options: [
          { sk: '🔋→💡→📌→回', d: 'one battery, one bulb and a metal pushpin bridging the gap in one closed loop, bulb glowing', ok: true, why: '' },
          { sk: '🔋🔋（正接負）→💡→📌→回', d: 'two batteries connected plus to minus in series, a bulb and a metal pushpin closing the loop, bulb glowing brightly', ok: true, why: '' },
          { sk: '🔋🔋（＋碰＋）→💡→📌→回', d: 'two batteries facing each other plus to plus, bulb and pushpin in the loop, bulb off', ok: false, why: '' },
          { sk: '🔋→💡→🧽→回', d: 'one battery and a bulb with a pink rubber eraser bridging the gap, bulb off', ok: false, why: '' },
          { sk: '🔋→💡→（圖釘沒碰到右邊）', d: 'one battery, one bulb and a pushpin hanging in the gap without touching the other wire, bulb off', ok: false, why: '' },
          { sk: '🔋🔋→💡→🧽→回', d: 'two batteries in series, a bulb and a rubber eraser in the gap, bulb off', ok: false, why: '' },
          { sk: '圖釘橫跨在燈泡兩端', d: 'a battery and a bulb, with a metal pushpin laid across both terminals of the bulb creating a shortcut around it, bulb off', ok: false, why: '' },
          { sk: '💡→📌→🧽（沒有電池）', d: 'a bulb, a pushpin and an eraser connected in a row, no battery', ok: false, why: '' },
          { sk: '燈泡底部沒碰到電池＋極', d: 'a battery and a bulb where the bottom contact of the bulb does not touch the positive terminal, small gap, bulb off', ok: false, why: '' },
          { sk: '📌→🧽→💡', d: 'a pushpin, a rubber eraser and a bulb lying in a row without any battery', ok: false, why: '' }
        ] },
      { id: 'h2',
        inv: { battery: 2, bulb: 2 },
        question: '兩顆燈泡都要亮，而且「拿掉其中一顆燈泡後，另一顆仍然會亮」。哪一張接法符合？',
        hint: '想想看：串聯只有一條路，拿掉一顆整條路就斷了；怎樣的接法，每顆燈都有自己獨立的路？',
        options: [
          { sk: '1 顆電池＋兩燈並聯', d: 'one battery with two bulbs in parallel branches, both glowing', ok: true, why: '' },
          { sk: '2 顆電池串聯＋兩燈並聯', d: 'two batteries in series powering two bulbs wired in parallel branches, both glowing brightly', ok: true, why: '' },
          { sk: '2 顆電池串聯＋兩燈串聯', d: 'two batteries in series with two bulbs in series on a single path, both bulbs glowing', ok: false, why: '' },
          { sk: '1 顆電池＋兩燈串聯', d: 'one battery with two bulbs in series on a single path, both glowing dimly', ok: false, why: '' },
          { sk: '兩燈並聯，電池＋碰＋', d: 'two parallel bulbs powered by two batteries connected plus to plus, bulbs off', ok: false, why: '' },
          { sk: '兩燈並聯，其中一條支路有缺口', d: 'two parallel branches, one branch has a gap in the wire, only one bulb glowing', ok: false, why: '' },
          { sk: '電池兩端被一條導線直接連起來', d: 'a battery with a plain wire directly connecting its two ends (short circuit) and two bulbs beside the wire, bulbs off', ok: false, why: '' },
          { sk: '三顆燈泡並聯', d: 'three bulbs in parallel branches powered by one battery', ok: false, why: '' },
          { sk: '兩燈並聯，只接到電池一端', d: 'two bulbs in parallel connected to only one end of a battery', ok: false, why: '' },
          { sk: '兩電池並排＋兩燈串聯', d: 'two batteries side by side connected together powering two bulbs in series, bulbs glowing', ok: false, why: '' }
        ] },
      { id: 'h3',
        inv: { battery: 2, bulb: 2, pin: 1, eraser: 1 },
        question: '兩顆燈泡要「串聯」，而且要用「導體」把兩顆燈泡之間連起來。哪一張接法正確？',
        hint: '串聯＝只有一條路。燈泡之間的連接，要選會導電的材料，且數量不能超過你擁有的。',
        options: [
          { sk: '🔋→💡→📌→💡→回', d: 'one battery, two bulbs in series connected by a metal pushpin between them in one loop, both glowing dimly', ok: true, why: '' },
          { sk: '🔋🔋→💡→📌→💡→回', d: 'two batteries in series, two bulbs connected in series with a metal pushpin between them, both glowing brightly', ok: true, why: '' },
          { sk: '🔋→💡→🧽→💡→回', d: 'one battery and two bulbs with a pink rubber eraser between the bulbs, bulbs off', ok: false, why: '' },
          { sk: '兩燈並聯＋圖釘', d: 'one battery with two bulbs in parallel branches and a pushpin on one branch', ok: false, why: '' },
          { sk: '串聯但有一處缺口', d: 'one battery and two bulbs in a row with a gap in the loop, bulbs off', ok: false, why: '' },
          { sk: '🔋🔋（＋碰＋）→💡→📌→💡', d: 'two batteries plus to plus with two bulbs and a pushpin in series, bulbs off', ok: false, why: '' },
          { sk: '圖釘只碰到一顆燈泡', d: 'a battery and two bulbs, a pushpin touching only one bulb and leaving a gap to the other', ok: false, why: '' },
          { sk: '用了 2 根圖釘', d: 'one battery, two bulbs and two metal pushpins in a loop, both glowing dimly', ok: false, why: '' },
          { sk: '💡→📌→💡（沒有電池）', d: 'two bulbs connected by a pushpin, no battery', ok: false, why: '' },
          { sk: '🔋→📌→🔋（燈泡在旁邊）', d: 'two batteries connected by a pushpin forming a loop, two bulbs sitting beside it not in the circuit', ok: false, why: '' }
        ] }
    ]
  },

  /* ==================================================================
     房間 2：蛇影迴廊（數學 / 成語）
     ================================================================== */
  room2: {
    name: '蛇影迴廊',
    goal: '避開蛇影，走到正確答案的地磚！',
    timeLimit: { easy: 60, hard: 55 },
    clear: '地磚亮起金光，書架後的暗門打開了。蛇影悄悄退回黑暗之中。',
    cutscene: {
      easy: [
        '鐘聲再度響起……時間開始扭曲。',
        '你握緊手電筒，走向下一道未知的門……走廊的地磚突然浮現數字，書架後傳來蛇鱗摩擦的聲音。',
        '操縱手電筒照亮的角色，避開蛇影並走到正確答案所在的地磚！'
      ],
      hard: [
        '鐘聲再度響起……時間開始扭曲。',
        '你握緊手電筒，走向下一道未知的門……走廊陷入一片漆黑，只有手電筒照到的地方看得見。',
        '地磚浮現文字，書架後傳來蛇鱗摩擦的聲音——蛇在暗處，牠比上一次更快。小心走到正確答案的地磚！'
      ]
    },
    /* 難度參數：改這裡可以調整蛇的速度與難度 */
    params: {
      easy: { cols: 6, rows: 6, snakeMs: 850, snakeLen: 3, chase: 0.25, answers: 4,
              lightRadius: null,            // null＝整個走廊都看得見
              wrongPenalty: { life: 0, time: 5 },   // 踩到錯誤答案：扣幾條命／扣幾秒
              bonusHeart: false },
      hard: { cols: 7, rows: 7, snakeMs: 420, snakeLen: 5, chase: 0.6, answers: 6,
              lightRadius: 3,               // 手電筒照亮範圍（格）；蛇在範圍外看不見
              wrongPenalty: { life: 1, time: 0 },
              bonusHeart: true }            // 地上有一顆愛心：撿到加 1 命
    },
    easy: [
      { id: 'e1', question: '7 × 8 ＝ ？', correct: '56', wrong: ['54', '48', '63', '64', '49', '58'], hint: '九九乘法：七八五十六。' },
      { id: 'e2', question: '分數 3/4 化成小數是多少？', correct: '0.75', wrong: ['0.34', '0.43', '0.25', '0.7', '7.5', '0.8'], hint: '3 ÷ 4＝？也可以想成 75/100。' },
      { id: 'e3', question: '成語「畫蛇添＿＿」，空格要填哪個字？', correct: '足', wrong: ['腳', '手', '尾', '眼', '角'], hint: '畫蛇的時候多畫了蛇的腳，結果多此一舉。' }
    ],
    hard: [
      { id: 'h1', question: '解方程式 2x ＋ 5 ＝ 17，x ＝ ？', correct: '6', wrong: ['12', '5', '11', '7', '4', '8'], hint: '先把 5 移到右邊：2x ＝ 12。' },
      { id: 'h2', question: '(−3)² ＋ (−2)³ ＝ ？', correct: '1', wrong: ['−1', '17', '−17', '5', '13', '0'], hint: '(−3)² ＝ 9，(−2)³ ＝ −8。' },
      { id: 'h3', question: '哪一個成語的意思是「做事之前，心中已經有完整的盤算」？', correct: '胸有成竹', wrong: ['紙上談兵', '守株待兔', '畫蛇添足', '亡羊補牢', '對牛彈琴'], hint: '畫竹子之前，心裡已經有一幅完整的竹子。' }
    ]
  },

  /* ==================================================================
     房間 3：文學室（英文，108 課綱：易＝國小 5~6 年級、難＝國中 2~3 年級）
     ================================================================== */
  room3: {
    name: '文學室',
    goal: '讀懂燒焦的書，選出通往下一間的那道門！',
    timeLimit: { easy: 45, hard: 40 },
    /* 畫面配置：free＝每個物件用百分比自由擺位（x、y＝左上角位置，w、h＝大小，單位 %）。
       想改成別的門口排列，只要改 slots 的座標，或增加 slots 的數量。 */
    layout: {
      type: 'free',
      aspect: '16 / 9',
      book: { x: 22, y: 2, w: 56, h: 46 },
      slots: [
        { x: 4,  y: 52, w: 26, h: 44 },
        { x: 37, y: 52, w: 26, h: 44 },
        { x: 70, y: 52, w: 26, h: 44 }
      ]
    },
    clear: '門後湧出一陣溫暖的風，焦黑的書頁在你身後化成灰燼。',
    cutscene: {
      easy: [
        '鐘聲再度響起……時間開始扭曲。',
        '你推開沉重的門，走進一間曾經失火的英文檔案室。焦黑的書頁散落一地，只有一本書還剩下一些字。',
        '讀懂書上的線索，選出通往下一間的那道門！'
      ],
      hard: [
        '鐘聲再度響起……時間開始扭曲。',
        '焦味撲鼻而來。這是一間被大火吞噬過的英文檔案室，牆上的門牌都剝落了，只有一本半焦的書留著線索。',
        '書上有些字被燒掉了——靠上下文推理，選出正確的出口！'
      ]
    },
    /* 門的目錄：id 是代號，label 是門牌上的英文，emoji 是沒有圖時的代用圖，d 是生圖描述 */
    doors: {
      hospital:    { label: 'Hospital',      emoji: '🏥', d: 'a hospital building icon with a red cross' },
      library:     { label: 'Library',       emoji: '📚', d: 'a stack of library books' },
      postoffice:  { label: 'Post Office',   emoji: '📮', d: 'a red mailbox with letters' },
      zoo:         { label: 'Zoo',           emoji: '🦁', d: 'a friendly lion and zoo animals' },
      bakery:      { label: 'Bakery',        emoji: '🥖', d: 'fresh bread and baguettes' },
      park:        { label: 'Park',          emoji: '🌳', d: 'trees and a park bench' },
      supermarket: { label: 'Supermarket',   emoji: '🛒', d: 'a shopping cart full of groceries' },
      gym:         { label: 'Gym',           emoji: '🏋️', d: 'dumbbells and a basketball' },
      airport:     { label: 'Airport',       emoji: '✈️', d: 'an airplane taking off' },
      museum:      { label: 'Museum',        emoji: '🏛️', d: 'a museum building with columns' },
      bank:        { label: 'Bank',          emoji: '🏦', d: 'a bank building with coins' },
      cinema:      { label: 'Cinema',        emoji: '🎬', d: 'a movie clapperboard and popcorn' },
      rainy:       { label: 'Rainy',         emoji: '☔', d: 'a rain cloud with raindrops and an umbrella' },
      sunny:       { label: 'Sunny',         emoji: '☀️', d: 'a bright smiling sun' },
      snowy:       { label: 'Snowy',         emoji: '⛄', d: 'a snowman and snowflakes' },
      windy:       { label: 'Windy',         emoji: '🌬️', d: 'swirling wind lines blowing leaves' },
      cloudy:      { label: 'Cloudy',        emoji: '☁️', d: 'a grey cloudy sky' },
      foggy:       { label: 'Foggy',         emoji: '🌫️', d: 'thick fog over a quiet street' },
      artroom:     { label: 'Art Room',      emoji: '🎨', d: 'a painter palette with brushes' },
      musicroom:   { label: 'Music Room',    emoji: '🎵', d: 'a piano and music notes' },
      sciencelab:  { label: 'Science Lab',   emoji: '🔬', d: 'a microscope and test tubes' },
      computerroom:{ label: 'Computer Room', emoji: '💻', d: 'a laptop computer' },
      cafeteria:   { label: 'Cafeteria',     emoji: '🍱', d: 'a school lunch tray with food' }
    },
    easy: [
      { id: 'e1',
        book: ['Dear friend,', 'Are you ▓▓▓▓? Do not worry!', 'Go to the ▓▓▓▓▓▓▓▓. You can see a doctor and get some medicine there.'],
        hint: '「你不舒服嗎？別擔心！去那個可以看醫生、拿藥的地方。」',
        doors: { correct: ['hospital'], wrong: ['library', 'bakery', 'zoo', 'park', 'supermarket', 'gym', 'airport', 'museum', 'postoffice'] } },
      { id: 'e2',
        book: ['Look outside, my friend!', 'It is raining and cold today.', 'Take your umbrella and open the ▓▓▓▓▓ door.'],
        hint: '「看看外面！今天又下雨又冷。帶著你的雨傘，打開 ＿＿ 的門。」raining 是「下雨」。',
        doors: { correct: ['rainy'], wrong: ['sunny', 'snowy', 'windy', 'cloudy', 'foggy', 'park', 'zoo', 'gym', 'library'] } },
      { id: 'e3',
        book: ['Today is Wednesday.', 'I have ▓▓▓▓ class in the morning.', 'I like drawing and painting. I use colorful pencils and brushes.'],
        hint: '「我喜歡畫畫和塗顏色，會用彩色鉛筆和畫筆。」去哪一間教室上課呢？',
        doors: { correct: ['artroom'], wrong: ['musicroom', 'sciencelab', 'gym', 'computerroom', 'library', 'cafeteria', 'bakery', 'zoo', 'park'] } }
    ],
    hard: [
      { id: 'h1',
        book: ['▓▓▓▓ you want to escape, listen carefully.', 'The exit is the place where people send letters and parcels.', 'A mail carrier works there every ▓▓▓▓▓▓▓.'],
        hint: 'parcel＝包裹，mail carrier＝郵差。誰會在這裡寄信、寄包裹？',
        doors: { correct: ['postoffice'], wrong: ['bank', 'library', 'bakery', 'supermarket', 'airport', 'hospital', 'cinema', 'museum', 'gym'] } },
      { id: 'h2',
        book: ['I would like to deposit my savings in a safe place,', 'and I also need to ▓▓▓▓▓▓▓▓ some cash for my rent.', 'Which place should I visit?'],
        hint: 'deposit＝存（款），savings＝積蓄，cash＝現金。',
        doors: { correct: ['bank'], wrong: ['supermarket', 'airport', 'cinema', 'library', 'hospital', 'bakery', 'museum', 'park', 'gym'] } },
      { id: 'h3',
        book: ['If it rains tomorrow, we won\'t go to the park.', 'Instead, we will go to the place where we can watch the ▓▓▓▓▓▓ movie with popcorn and a soft drink.'],
        hint: '注意 Instead（取而代之）：不去公園，改去哪裡看電影？',
        doors: { correct: ['cinema'], wrong: ['park', 'library', 'museum', 'gym', 'supermarket', 'zoo', 'hospital', 'bakery', 'airport'] } }
    ]
  },

  /* ==================================================================
     房間 4：鼠患密室（數學條件計數）
     ================================================================== */
  room4: {
    name: '鼠患密室',
    goal: '先撿起道具，再只射擊「符合條件」的老鼠！',
    timeLimit: { easy: 60, hard: 55 },
    clear: '最後一隻目標老鼠逃進了牆縫。鼠群散去，出口的大門緩緩打開！',
    cutscene: {
      easy: [
        '鐘聲再度響起……地板下傳來窸窸窣窣的聲音。',
        '燈一亮，書堆間閃爍著無數雙小眼睛——這裡是鼠患密室！',
        '先找到桌上的彈弓，再依照條件射擊正確的老鼠。彈珠不多，別亂射！'
      ],
      hard: [
        '鐘聲再度響起……地板下傳來窸窸窣窣的聲音。',
        '牆縫、書堆、地板——到處都是竄動的黑影。古老的彈弓被遺落在這間密室的某個角落。',
        '彈弓只有在「綠燈」亮起的時候才能擊發，彈珠也只有一點點。看清楚條件，再扣下扳機！'
      ]
    },
    /* 難度參數 */
    params: {
      easy: { targetCount: 3, otherCount: 4, spawnInitial: 4, spawnMs: 2200, speed: 0.10,
              ammoExtra: 3,           // 彈珠 ＝ 目標數 ＋ 這個數字
              cooldownMs: 350, fireWindow: null,       // fireWindow＝null 代表隨時可射
              showTargetLeft: true },
      hard: { targetCount: 4, otherCount: 6, spawnInitial: 5, spawnMs: 1700, speed: 0.20,
              ammoExtra: 1,
              cooldownMs: 800,
              fireWindow: { periodMs: 3200, openMs: 1500 },  // 每 3.2 秒內只有 1.5 秒（綠燈）可擊發
              showTargetLeft: false }
    },
    item: { name: '彈弓', icon: '🏹', code: 'item_slingshot', d: 'a wooden toy slingshot with a blue marble' },
    easy: [
      { id: 'e1', rule: '只射擊標著「偶數」的老鼠',
        target: ['2', '4', '6', '8', '10', '12', '14', '16'], other: ['1', '3', '5', '7', '9', '11', '13', '15'],
        hint: '偶數：個位數是 0、2、4、6、8。' },
      { id: 'e2', rule: '只射擊「算式答案是 12」的老鼠',
        target: ['3×4', '6+6', '20−8', '24÷2', '2×6', '15−3', '4×3'], other: ['3×5', '7+4', '18−8', '21÷3', '5×2', '9+4', '2×7'],
        hint: '先把每隻老鼠身上的算式算出來。' },
      { id: 'e3', rule: '只射擊「5 的倍數」的老鼠',
        target: ['5', '10', '15', '20', '25', '30', '35', '40'], other: ['6', '12', '13', '21', '22', '28', '33', '44'],
        hint: '5 的倍數：個位數是 0 或 5。' }
    ],
    hard: [
      { id: 'h1', rule: '只射擊標著「質數」的老鼠',
        target: ['2', '3', '5', '7', '11', '13', '17', '19', '23'], other: ['1', '4', '9', '15', '21', '25', '27', '33', '39', '49'],
        hint: '質數：只有 1 和自己兩個因數。1 不是質數。' },
      { id: 'h2', rule: '只射擊「算式結果是負數」的老鼠',
        target: ['3−7', '−2+(−5)', '4−10', '(−6)+2', '5×(−2)', '−8÷2'], other: ['7−3', '(−4)×(−2)', '−6+9', '(−12)÷(−3)', '0×(−5)', '(−3)²', '−(−5)'],
        hint: '0 不是負數；負負得正。' },
      { id: 'h3', rule: '只射擊「既是 2 的倍數、又是 3 的倍數」的老鼠',
        target: ['6', '12', '18', '24', '30', '36', '42'], other: ['2', '3', '4', '8', '9', '10', '14', '15', '16', '20', '21', '27'],
        hint: '同時是 2 和 3 的倍數，就是 6 的倍數。' }
    ]
  }
};

/* =====================================================================
   二、全域設定 CONFIG（規則、時間、生命、提示卡……）
   ===================================================================== */
const CONFIG = {
  totalTime: 180,          // 全遊戲總秒數（過場、過關畫面、倒流畫面不計時）
  startLives: 3,           // 開始時的生命
  maxLives: 5,             // 撿到愛心最多可加到幾條命
  hintCards: 1,            // 整個遊戲可用的提示卡次數
  optionsShown: 3,         // 房間 1、3 每次顯示幾個選項
  typeSpeedMs: 45,         // 過場打字速度（毫秒/字）
  cutsceneHoldMs: 1000,    // 文字全部出現後停留多久再進入題目
  onFail: 'restartAll',    // 失敗後：'restartAll'＝回到第 1 間；'restartRoom'＝留在這一間重來
  roomOrder: ['room2', 'room1', 'room3', 'room4'],   // 房間順序；第一、二關連同各自前言對調
  assetDir: 'assets/',     // 圖片資料夾
  assetExt: 'png'          // 圖片副檔名
};

/* =====================================================================
   三、圖片素材清單（代號 → 生圖描述）。圖存成 assets/代號.png 就會自動換上。
   房間 1 的選項圖、房間 3 的門圖，會根據上面的 puzzles 自動產生代號（見 listAllAssets）。
   ===================================================================== */
const ASSETS = {
  style: {
    bg: 'Wide 16:9 background illustration for a children\'s escape-room game, mysterious magical library with a glowing golden time rift, storybook flat vector style, deep navy and warm gold palette, soft lighting, no text, no characters',
    sprite: 'Cute flat vector sprite for a children\'s puzzle game, clean thick outline, soft storybook style, warm parchment and navy palette with gold accents, centered subject, transparent background, no text, 1:1',
    circuit: 'Clear educational science illustration for junior high students, simple schematic-style picture on a plain white background, battery ends clearly marked + and −, wires drawn as thick coloured lines, no text, no labels, 1:1',
    door: 'A tall wooden library door in storybook flat vector style, slightly ajar, with a blank hanging wooden sign above it (leave the sign empty, the label is added by the game), and a small icon of the following above the sign: '
  },
  list: {
    bg_start:     { group: '背景', size: '1920x1080', d: 'Title screen: a glowing golden crack in the air between tall bookshelves, floating books and clock gears' },
    bg_cutscene:  { group: '背景', size: '1920x1080', d: 'A dark library corridor lit only by a flashlight beam, drifting dust' },
    bg_room1:     { group: '背景', size: '1920x1080', d: 'Periodical room: shelves of old magazines, a desk with scattered batteries, bulbs and pushpins, unlit wall lamps' },
    bg_room2:     { group: '背景', size: '1920x1080', d: 'A long dim library corridor with checkered stone floor, shadows of snakes behind shelves' },
    bg_room3:     { group: '背景', size: '1920x1080', d: 'A burnt English archive room, charred shelves and ash, three empty doorways in the back wall' },
    bg_room4:     { group: '背景', size: '1920x1080', d: 'A cluttered reading room with piles of books and mouse holes in the baseboard, warm lamp light' },
    bg_rewind:    { group: '背景', size: '1920x1080', d: 'A giant clock face spinning backwards with swirling blue-purple time energy' },
    bg_win:       { group: '背景', size: '1920x1080', d: 'The golden time rift closing in a calm bright library, sparkles, sunrise through windows' },
    char_player:  { group: '角色', size: '512x512', d: 'A young student explorer holding a flashlight, top-down friendly view, facing forward' },
    snake_head:   { group: '蛇影迴廊', size: '256x256', d: 'Top-down cartoon snake head, green with yellow eyes, not scary' },
    snake_body:   { group: '蛇影迴廊', size: '256x256', d: 'Top-down cartoon snake body segment, green scales pattern, square-ish so it tiles' },
    item_heart:   { group: '道具', size: '256x256', d: 'A glowing red heart pickup' },
    item_slingshot:{ group: '道具', size: '256x256', d: 'A wooden toy slingshot with a blue marble' },
    mouse:        { group: '鼠患密室', size: '256x256', d: 'A cute cartoon grey mouse running, top-down/side view, with a blank round tag on its back (the number is added by the game)' },
    hint_card:    { group: '道具', size: '256x256', d: 'A golden hint card with a light bulb symbol' }
  }
};

/* 列出所有需要的圖（遊戲預載 + 產生素材清單用）。★ 一般不用改這裡 ★ */
function optCode1(p, i) { return 'r1_' + p.id + '_' + String(i + 1).padStart(2, '0'); }
function listAllAssets() {
  const out = [], S = ASSETS.style;
  Object.entries(ASSETS.list).forEach(([code, v]) => out.push({ code, group: v.group, size: v.size,
    prompt: v.d + '. ' + (v.group === '背景' ? S.bg : S.sprite) }));
  const R1 = puzzles.room1;
  Object.values(R1.items).forEach(it => out.push({ code: it.code, group: '房間1-材料圖示', size: '256x256', prompt: it.d + '. ' + S.sprite }));
  ['easy', 'hard'].forEach(df => R1[df].forEach(p => p.options.forEach((o, i) =>
    out.push({ code: optCode1(p, i), group: '房間1-選項圖（' + (df === 'easy' ? '青少年分館' : '古代禁書庫') + '，題 ' + p.id + '）',
      size: '800x800', prompt: 'Circuit picture: ' + o.d + '. ' + S.circuit + (o.ok ? '' : '')}))));
  Object.entries(puzzles.room3.doors).forEach(([id, d]) =>
    out.push({ code: 'r3_door_' + id, group: '房間3-門', size: '600x900', prompt: S.door + d.d + '.' }));
  const it = puzzles.room4.item; if (!ASSETS.list[it.code]) out.push({ code: it.code, group: '道具', size: '256x256', prompt: it.d + '. ' + S.sprite });
  return out;
}
/* ===== END OF EDITABLE DATA（以下是程式邏輯，一般不用改）===== */

/* =====================================================================
   四、程式邏輯
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 小工具 ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const rand = (a, b) => Math.random() * (b - a) + a;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickN = (a, n) => shuffle(a).slice(0, n);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DEV = /[?&]dev=1/.test(location.search);

  /* ---------- 圖片素材：有圖就用圖，沒圖用 emoji 代替 ---------- */
  const Assets = {
    ok: {},
    url(code) {
      const room1Vector = /^r1_[eh]\d_\d{2}$/.test(code);
      const room3Scene = /^r3_door_/.test(code);
      return CONFIG.assetDir + code + (room1Vector ? '.svg' : room3Scene ? '.png' : '.' + CONFIG.assetExt);
    },
    preload() {
      listAllAssets().forEach(a => {
        /* 房間 3 為高解析度場景圖：只在當題需要時載入，避免首頁一次預載 23 張。 */
        if (/^r3_door_/.test(a.code)) { this.ok[a.code] = true; return; }
        const im = new Image();
        im.onload = () => { this.ok[a.code] = true; };
        im.onerror = () => { this.ok[a.code] = false; };
        im.src = this.url(a.code);
      });
    },
    /* 回傳 HTML：有圖→<img>，沒圖→fallback 內容 */
    html(code, fallback, cls = '') {
      return this.ok[code]
        ? '<img class="asset ' + cls + '" src="' + this.url(code) + '" alt="" draggable="false">'
        : '<span class="fb ' + cls + '">' + fallback + '</span>';
    },
    /* 套用背景圖（有圖才換） */
    bg(el, code) { el.style.backgroundImage = this.ok[code] ? 'url(' + this.url(code) + ')' : ''; }
  };

  /* ---------- 遊戲狀態 ---------- */
  const state = {
    diff: null, roomIdx: 0, lives: 3, totalLeft: 180, roomLeft: 0, hints: 1,
    puzzle: null, running: false, lastPick: {}, cleanups: [], debug: {}
  };
  const Rooms = {};
  let cutToken = 0;

  /* ---------- 畫面切換 / HUD / 提示 ---------- */
  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  }
  const fmt = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function updateHud() {
    $('#hud-lives').textContent = '❤️'.repeat(Math.max(0, state.lives)) + '🖤'.repeat(Math.max(0, CONFIG.startLives - state.lives));
    $('#hud-total').textContent = fmt(state.totalLeft);
    $('#hud-totalbar').style.width = Math.max(0, state.totalLeft / CONFIG.totalTime * 100) + '%';
    $('#hud-room').textContent = '∞';
    $('#hud-room').classList.remove('low');
    const hb = $('#hud-hint');
    hb.textContent = '💡 提示卡 ×' + state.hints;
    hb.disabled = state.hints <= 0 || !state.running;
  }
  let toastTimer;
  function toast(msg, kind) {
    const t = $('#toast');
    t.textContent = msg; t.className = 'toast ' + (kind || ''); t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2200);
  }
  function shake() { const a = $('#app'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); }

  /* ---------- 給房間使用的 API ---------- */
  const G = {
    isRunning: () => state.running,
    toast,
    addCleanup: fn => state.cleanups.push(fn),
    /* 扣 1 命。回傳剩餘生命。 */
    loseLife(msg) {
      if (!state.running) return state.lives;
      state.lives--; updateHud(); shake();
      if (msg) toast(msg, 'bad');
      if (state.lives <= 0) fail('lives');
      return state.lives;
    },
    gainLife(msg) { if (state.lives < CONFIG.maxLives) { state.lives++; updateHud(); } if (msg) toast(msg, 'good'); },
    penalizeTime(sec, msg) { state.totalLeft -= sec; updateHud(); if (msg) toast(msg, 'bad'); },
    roomClear
  };

  function runCleanups() { state.cleanups.splice(0).forEach(fn => { try { fn(); } catch (e) { /* ignore */ } }); }

  /* ---------- 計時（只有 running 時才走） ---------- */
  let lastT = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = Math.min(0.5, (now - lastT) / 1000); lastT = now;
    if (!state.running) return;
    state.totalLeft -= dt; updateHud();
    if (state.totalLeft <= 0) fail('time');
  }, 100);

  /* ---------- 流程：首頁 → 過場 → 房間 → 過關 → … → 通關 ---------- */
  function initStart() {
    const M = puzzles.meta;
    $('#start-title').innerHTML = '<span class="title-main">神秘圖書館</span><span class="title-sub">的時間裂縫</span>';
    /* 首頁故事像旁白一樣逐句淡入；每句保留完整閱讀時間，不使用逐字效果。 */
    $('#start-story').innerHTML = M.story.map((l, i) =>
      '<p class="story-line" style="--line:' + i + '">' + esc(l) + '</p>'
    ).join('');
    $('#paths').style.setProperty('--story-lines', M.story.length);
    $('#paths').innerHTML = '';
    ['easy', 'hard'].forEach(df => {
      const b = document.createElement('button');
      b.className = 'btn path ' + df; b.type = 'button';
      b.innerHTML = '<span class="pi">' + M.paths[df].icon + '</span>' + esc(M.paths[df].name);
      b.onclick = () => startGame(df);
      $('#paths').appendChild(b);
    });
    Assets.bg($('#screen-start'), 'bg_start');
    show('screen-start');
  }

  function resetRun() {
    state.lives = CONFIG.startLives; state.totalLeft = CONFIG.totalTime; state.hints = CONFIG.hintCards;
    state.running = false; runCleanups();
  }
  function startGame(diff) { state.diff = diff; state.roomIdx = 0; resetRun(); gotoRoom(0); }

  async function gotoRoom(idx) {
    const my = ++cutToken; state.roomIdx = idx; state.running = false; runCleanups();
    const key = CONFIG.roomOrder[idx], R = puzzles[key];
    show('screen-cutscene');
    Assets.bg($('#screen-cutscene'), 'bg_cutscene');
    $('#cut-room').textContent = '第 ' + (idx + 1) + ' 間　' + R.name;
    const box = $('#cut-text'); box.innerHTML = '';
    for (const line of R.cutscene[state.diff]) {
      const p = document.createElement('p'); box.appendChild(p);
      for (const ch of line) { if (my !== cutToken) return; p.textContent += ch; await sleep(CONFIG.typeSpeedMs); }
      await sleep(350);
    }
    if (my !== cutToken) return;
    await sleep(CONFIG.cutsceneHoldMs);          // 全部出現後停留 1 秒
    if (my !== cutToken) return;
    beginRoom();
  }
  $('#skip-btn').onclick = () => { if ($('#screen-cutscene').classList.contains('active')) beginRoom(); };

  function beginRoom() {
    cutToken++;                                   // 讓還在跑的打字中止
    const idx = state.roomIdx, key = CONFIG.roomOrder[idx], R = puzzles[key], list = R[state.diff];
    const lk = key + state.diff; let pi;
    do { pi = Math.floor(Math.random() * list.length); } while (list.length > 1 && pi === state.lastPick[lk]);
    state.lastPick[lk] = pi; state.puzzle = list[pi]; state.debug = {};
    state.roomLeft = Infinity;
    $('#room-name').textContent = '第 ' + (idx + 1) + ' 間・' + R.name;
    $('#room-goal').textContent = '目標：' + R.goal;
    $('#hint-box').hidden = true; $('#toast').hidden = true;
    const stage = $('#stage'); stage.innerHTML = ''; stage.className = 'stage ' + key;
    Assets.bg($('#screen-room'), 'bg_' + key);
    show('screen-room');
    Rooms[key].enter({ stage, puzzle: state.puzzle, R, diff: state.diff, P: R.params ? R.params[state.diff] : null });
    state.running = true; updateHud();
  }

  $('#hud-hint').onclick = () => {
    if (!state.running || state.hints <= 0) return;
    state.hints--; updateHud();
    const hb = $('#hint-box'); hb.textContent = '💡 提示：' + state.puzzle.hint; hb.hidden = false;
  };

  function roomClear() {
    if (!state.running) return;
    state.running = false; updateHud();
    const last = state.roomIdx >= CONFIG.roomOrder.length - 1;
    $('#clear-text').textContent = puzzles[CONFIG.roomOrder[state.roomIdx]].clear;
    $('#clear-btn').textContent = last ? '衝向出口 ▶' : '進入下一間 ▶';
    $('#overlay-clear').hidden = false;
  }
  $('#clear-btn').onclick = () => {
    $('#overlay-clear').hidden = true; runCleanups();
    if (state.roomIdx >= CONFIG.roomOrder.length - 1) win(); else gotoRoom(state.roomIdx + 1);
  };

  function fail(reason) {
    if (!state.running) return;
    state.running = false; runCleanups(); updateHud();
    $('#rewind-reason').textContent = puzzles.meta.rewind[reason] || puzzles.meta.rewind.time;
    Assets.bg($('#screen-rewind'), 'bg_rewind');
    show('screen-rewind');
  }
  $('#rewind-btn').onclick = () => {
    if (CONFIG.onFail === 'restartRoom') { const i = state.roomIdx; resetRun(); gotoRoom(i); }
    else { state.roomIdx = 0; resetRun(); gotoRoom(0); }
  };

  function win() {
    $('#win-text').textContent = puzzles.meta.win; $('#win-sub').textContent = puzzles.meta.winSub;
    Assets.bg($('#screen-win'), 'bg_win'); show('screen-win');
  }
  $('#win-btn').onclick = () => { resetRun(); initStart(); };

  /* ---------- 共用：選項排版（grid 或 free 自由擺位） ---------- */
  function layoutOptions(container, nodes, cfg) {
    if (cfg.type === 'grid') {
      container.classList.add('layout-grid'); container.style.setProperty('--cols', cfg.cols);
      nodes.forEach(n => container.appendChild(n));
    } else {
      nodes.forEach((n, i) => {
        const s = cfg.slots[i]; if (!s) return;
        n.style.left = s.x + '%'; n.style.top = s.y + '%'; n.style.width = s.w + '%'; n.style.height = s.h + '%';
        container.appendChild(n);
      });
    }
  }
  /* 從「正確 / 錯誤」清單抽出 n 個選項，其中正好 1 個正確，並打亂順序 */
  function drawChoices(corrects, wrongs, n) { return shuffle([].concat(pickN(corrects, 1), pickN(wrongs, n - 1))); }

  /* =====================================================================
     房間 1：期刊室（電路）
     ===================================================================== */
  Rooms.room1 = {
    enter(c) {
      const { stage, puzzle: p, R, diff } = c;
      const all = p.options.map((o, i) => Object.assign({ code: optCode1(p, i) }, o));
      /*
         只從通過教學性審核的選項抽題。每個干擾選項都保留題目要求的主要元件，
         差異集中在電路接法，避免靠「少電池／少燈泡／多材料」直接猜答案。
         數字為原始選項的 1-based 編號，保留既有 SVG 檔名與版本對照。
      */
      const reviewedPool = {
        e1: [1, 2, 6, 7],
        e2: [1, 2, 3, 4, 5, 6],
        e3: [1, 2, 3, 5, 6],
        h1: [1, 2, 3, 4, 5, 6, 7],
        h2: [1, 2, 3, 4, 5, 6, 9, 10],
        h3: [1, 2, 3, 4, 6, 7]
      };
      const allowed = new Set(reviewedPool[p.id] || all.map((_, i) => i + 1));
      const audited = all.filter((_, i) => allowed.has(i + 1));
      const shown = drawChoices(audited.filter(o => o.ok), audited.filter(o => !o.ok), CONFIG.optionsShown);
      const inv = Object.entries(p.inv).map(([k, n]) => {
        const it = R.items[k];
        return '<div class="inv-item' + (n === 0 ? ' none' : '') + '"><span class="inv-ic">' + Assets.html(it.code, it.icon) + '</span><span>' + esc(it.name) + ' ×' + n + '</span></div>';
      }).join('');
      stage.innerHTML = '<div class="r1-top"><div class="q-card">' + esc(p.question) + '</div>' +
        '<div class="inv"><b>你的材料</b>' + inv + '</div></div><div class="opts" id="opts"></div>';
      const nodes = shown.map((o, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'opt';
        if (DEV) b.dataset.ok = o.ok ? '1' : '0';
        b.innerHTML = '<span class="badge">' + 'ABC'[i] + '</span><div class="opt-img">' +
          Assets.html(o.code, '<span class="sketch">' + esc(o.sk) + '</span><small class="code">' + o.code + '</small>') + '</div>';
        b.onclick = () => {
          if (!G.isRunning() || b.disabled) return;
          if (o.ok) {
            b.classList.add('good'); nodes.forEach(n => { n.disabled = true; });
            toast('✔ 電路接通了！所有燈泡都亮了 💡', 'good'); setTimeout(G.roomClear, 900);
          } else {
            b.classList.add('bad'); b.disabled = true;
            G.loseLife(diff === 'easy' ? '✘ ' + o.why : '✘ 這個接法行不通！');
          }
        };
        return b;
      });
      layoutOptions($('#opts', stage), nodes, R.layout);
    }
  };

  /* =====================================================================
     房間 2：蛇影迴廊
     ===================================================================== */
  Rooms.room2 = {
    enter(c) {
      const { stage, puzzle: p, P } = c;
      const cols = P.cols;
      const mobileRatio = Math.min(1.35, innerHeight / Math.max(innerWidth, 1) * .58);
      const rows = innerWidth <= 560 ? Math.max(P.rows, Math.min(9, Math.round(cols * mobileRatio))) : P.rows;
      stage.innerHTML = '<div class="q-card">' + esc(p.question) + '</div>' +
        '<div class="board-wrap"><div class="board" style="--cols:' + cols + ';--rows:' + rows + '"></div></div>' +
        '<div class="dpad"><button data-d="0,-1" aria-label="上">▲</button><button data-d="-1,0" aria-label="左">◀</button>' +
        '<button data-d="1,0" aria-label="右">▶</button><button data-d="0,1" aria-label="下">▼</button></div>';
      const board = $('.board', stage);
      const tiles = []; for (let i = 0; i < cols * rows; i++) { const t = document.createElement('div'); t.className = 'tile'; board.appendChild(t); tiles.push(t); }
      const at = (x, y) => tiles[y * cols + x];
      const place = (el, x, y) => { el.style.left = x * 100 / cols + '%'; el.style.top = y * 100 / rows + '%'; el.style.width = 100 / cols + '%'; el.style.height = 100 / rows + '%'; };

      const start = { x: Math.floor(cols / 2), y: rows - 1 };
      let player = { x: start.x, y: start.y };
      let snake = [], dir = [1, 0], invuln = false, done = false, lastMove = 0;
      /* 蛇身在小格轉彎時容易裁切、斷裂；改成單一清楚蛇頭，避免隱形碰撞。 */
      const len = 1;
      function initSnake() { snake = []; for (let i = 0; i < len; i++) snake.push({ x: len - 1 - i, y: 0 }); dir = [1, 0]; }
      initSnake();

      /* 擺放答案與愛心（避開起點與蛇的出生區） */
      const free = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        if (Math.abs(x - start.x) + Math.abs(y - start.y) < 2) continue;
        if (y <= 1 && x <= len + 1) continue;
        free.push({ x, y });
      }
      const spots = pickN(free, P.answers + (P.bonusHeart ? 1 : 0));
      const texts = shuffle([p.correct].concat(pickN(p.wrong, P.answers - 1)));
      const answers = new Map();
      texts.forEach((t, i) => {
        const s = spots[i]; answers.set(s.x + ',' + s.y, { text: t, correct: t === p.correct });
        const el = at(s.x, s.y); el.textContent = t; el.classList.add('ans'); if (t.length > 2) el.classList.add('long');
        if (DEV && t === p.correct) { el.dataset.correct = '1'; state.debug.correct = { x: s.x, y: s.y }; }
      });
      let heart = null;
      if (P.bonusHeart) { heart = spots[P.answers]; at(heart.x, heart.y).innerHTML = Assets.html('item_heart', '❤️'); }

      /* 角色與蛇的圖層 */
      const playerEl = document.createElement('div'); playerEl.className = 'actor player';
      playerEl.innerHTML = Assets.html('char_player', '🧒'); board.appendChild(playerEl);
      const segEls = snake.map((_, i) => {
        const e = document.createElement('div'); e.className = 'actor seg' + (i === 0 ? ' head' : '');
        e.style.transition = 'left ' + P.snakeMs + 'ms linear, top ' + P.snakeMs + 'ms linear';
        e.innerHTML = i === 0 ? Assets.html('snake_head', '🐍') : Assets.html('snake_body', '<i class="dot"></i>');
        board.appendChild(e); return e;
      });
      if (P.lightRadius) board.classList.add('dark');

      function render(snap) {
        if (snap) segEls.forEach(e => { e.style.transition = 'none'; });
        place(playerEl, player.x, player.y);
        segEls.forEach((e, i) => {
          place(e, snake[i].x, snake[i].y);
          if (P.lightRadius) {
            const d = Math.hypot(snake[i].x - player.x, snake[i].y - player.y);
            e.classList.toggle('hid', d > P.lightRadius + 0.3);
          }
        });
        if (P.lightRadius) {
          board.style.setProperty('--px', (player.x + 0.5) * 100 / cols + '%');
          board.style.setProperty('--py', (player.y + 0.5) * 100 / rows + '%');
          board.style.setProperty('--r', (P.lightRadius + 0.5) * board.clientWidth / cols + 'px');
        }
        if (snap) { void board.offsetWidth; segEls.forEach(e => { e.style.transition = 'left ' + P.snakeMs + 'ms linear, top ' + P.snakeMs + 'ms linear'; }); }
        if (DEV) state.debug.snake = snake.map(s => ({ x: s.x, y: s.y })), state.debug.player = { x: player.x, y: player.y };
      }
      render(true);

      function snakeStep() {
        const h = snake[0], dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        const cand = dirs.filter(([dx, dy]) => {
          const nx = h.x + dx, ny = h.y + dy;
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) return false;
          if (dx === -dir[0] && dy === -dir[1]) return false;
          return !snake.slice(0, -1).some(s => s.x === nx && s.y === ny);
        });
        if (!cand.length) { snake.reverse(); dir = [snake[0].x - snake[1].x, snake[0].y - snake[1].y]; return; }
        let pick;
        if (Math.random() < P.chase) {
          const dist = d => Math.abs(h.x + d[0] - player.x) + Math.abs(h.y + d[1] - player.y);
          const best = Math.min(...cand.map(dist)); pick = pickN(cand.filter(d => dist(d) === best), 1)[0];
        } else {
          const straight = cand.find(d => d[0] === dir[0] && d[1] === dir[1]);
          pick = straight && Math.random() < 0.5 ? straight : pickN(cand, 1)[0];
        }
        dir = pick; snake.unshift({ x: h.x + pick[0], y: h.y + pick[1] }); snake.pop();
      }

      function hit() {
        invuln = true; playerEl.classList.add('blink');
        player = { x: start.x, y: start.y }; initSnake(); render(true);
        G.loseLife('🐍 被蛇咬到了！回到起點');
        setTimeout(() => { invuln = false; playerEl.classList.remove('blink'); }, 1300);
      }
      const checkHit = () => { if (!invuln && !done && snake.some(s => s.x === player.x && s.y === player.y)) hit(); };

      function step(dx, dy) {
        if (!G.isRunning() || done) return;
        const now = Date.now(); if (now - lastMove < 110) return; lastMove = now;
        const nx = player.x + dx, ny = player.y + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) return;
        player = { x: nx, y: ny }; render();
        const key = nx + ',' + ny, a = answers.get(key);
        if (a) {
          answers.delete(key); const el = at(nx, ny);
          if (a.correct) {
            done = true; el.classList.add('good'); toast('✔ 答對了！暗門打開了', 'good'); setTimeout(G.roomClear, 800);
            return;
          }
          el.classList.add('burnt');
          const pen = P.wrongPenalty;
          if (pen.time) G.penalizeTime(pen.time, '✘ 不是這個答案！ −' + pen.time + ' 秒');
          if (pen.life) G.loseLife('✘ 踩到錯誤的地磚！');
        }
        if (heart && nx === heart.x && ny === heart.y) { heart = null; at(nx, ny).innerHTML = ''; G.gainLife('❤️ 撿到愛心！生命 +1'); }
        checkHit();
      }

      /* 輸入：方向鍵 / WASD / 螢幕按鈕 / 點擊地磚 */
      const keyMap = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
      const onKey = e => { const m = keyMap[e.key]; if (m) { e.preventDefault(); step(m[0], m[1]); } };
      document.addEventListener('keydown', onKey); G.addCleanup(() => document.removeEventListener('keydown', onKey));
      stage.querySelectorAll('.dpad button').forEach(b => {
        b.addEventListener('pointerdown', e => { e.preventDefault(); const [dx, dy] = b.dataset.d.split(',').map(Number); step(dx, dy); });
      });
      board.addEventListener('pointerdown', e => {
        const r = board.getBoundingClientRect();
        const tx = Math.floor((e.clientX - r.left) / r.width * cols), ty = Math.floor((e.clientY - r.top) / r.height * rows);
        const dx = tx - player.x, dy = ty - player.y; if (!dx && !dy) return;
        if (Math.abs(dx) >= Math.abs(dy)) step(Math.sign(dx), 0); else step(0, Math.sign(dy));
      });

      const timer = setInterval(() => { if (!G.isRunning() || done) return; snakeStep(); render(); checkHit(); }, P.snakeMs);
      G.addCleanup(() => clearInterval(timer));
    }
  };

  /* =====================================================================
     房間 3：文學室（燒焦的英文書 + 三道門）
     ===================================================================== */
  Rooms.room3 = {
    enter(c) {
      const { stage, puzzle: p, R, diff } = c;
      const L = R.layout, doors = R.doors;
      const ids = drawChoices(p.doors.correct, p.doors.wrong, Math.min(CONFIG.optionsShown, L.slots.length));
      const bookHtml = p.book.map(line => '<p>' + esc(line).replace(/▓+/g, m => '<span class="burn" style="width:' + (m.length * 0.62) + 'em"></span>') + '</p>').join('');
      stage.innerHTML = '<div class="free-stage" style="aspect-ratio:' + L.aspect + '"><div class="book"></div></div>';
      const fs = $('.free-stage', stage), book = $('.book', fs);
      Object.assign(book.style, { left: L.book.x + '%', top: L.book.y + '%', width: L.book.w + '%', height: L.book.h + '%' });
      book.innerHTML = '<div class="book-title">📖 被燒掉一半的書</div>' + bookHtml;
      const nodes = ids.map(id => {
        const d = doors[id], code = 'r3_door_' + id;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'door';
        if (DEV) b.dataset.ok = p.doors.correct.includes(id) ? '1' : '0';
        b.innerHTML = '<div class="door-body">' + Assets.html(code, '<span class="door-emoji">' + d.emoji + '</span><small class="code">' + code + '</small>') + '</div><div class="sign">' + esc(d.label) + '</div>';
        b.onclick = () => {
          if (!G.isRunning() || b.disabled) return;
          if (p.doors.correct.includes(id)) {
            b.classList.add('good', 'open'); nodes.forEach(n => { n.disabled = true; });
            toast('✔ 門開了！', 'good'); setTimeout(G.roomClear, 900);
          } else {
            b.classList.add('bad'); b.disabled = true;
            G.loseLife('✘ ' + d.label + ' 的門上了鎖！' + (diff === 'easy' ? ' 再讀一次書上的線索。' : ''));
          }
        };
        return b;
      });
      layoutOptions(fs, nodes, L);
    }
  };

  /* =====================================================================
     房間 4：鼠患密室
     ===================================================================== */
  Rooms.room4 = {
    enter(c) {
      const { stage, puzzle: p, R, P } = c;
      const targets = pickN(p.target, P.targetCount), others = pickN(p.other, P.otherCount);
      const queue = shuffle(targets.map(t => ({ label: t, target: true })).concat(others.map(t => ({ label: t, target: false }))));
      let ammo = P.targetCount + P.ammoExtra, killed = 0, hasGun = false, coolUntil = 0, done = false;
      const t0 = Date.now(), item = R.item;
      stage.innerHTML = '<div class="q-card rule">📜 條件：<b>' + esc(p.rule) + '</b></div>' +
        '<div class="r4-status"><span id="r4-ammo"></span><span id="r4-left"></span><span id="r4-lamp" class="lamp"></span></div>' +
        '<div class="rat-stage" id="rats"></div>';
      const rats = $('#rats', stage);
      const W = () => rats.clientWidth, H = () => rats.clientHeight, SZ = 58;

      /* 道具：撿起後才能射擊 */
      const gun = document.createElement('button'); gun.type = 'button'; gun.className = 'pickup';
      gun.innerHTML = Assets.html(item.code, item.icon) + '<small>撿起' + esc(item.name) + '</small>';
      gun.style.left = rand(10, 80) + '%'; gun.style.top = rand(55, 80) + '%';
      gun.onclick = () => { if (!G.isRunning()) return; hasGun = true; gun.remove(); rats.classList.add('armed'); toast('撿到' + item.name + '了！點老鼠射擊', 'good'); status(); };
      rats.appendChild(gun);

      const mice = [];
      function spawn() {
        const q = queue.shift(); if (!q) return;
        const el = document.createElement('button'); el.type = 'button'; el.className = 'mouse';
        el.innerHTML = Assets.html('mouse', '🐭') + '<span class="tag">' + esc(q.label) + '</span>';
        if (DEV) el.dataset.ok = q.target ? '1' : '0';
        const ang = rand(0, Math.PI * 2), sp = P.speed * W() * rand(0.8, 1.2);
        const m = { el, q, x: rand(0, W() - SZ), y: rand(0, H() - SZ), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, turn: rand(0.6, 1.6), dead: false };
        el.onclick = ev => { ev.stopPropagation(); shoot(m); };
        rats.appendChild(el); mice.push(m);
      }
      for (let i = 0; i < P.spawnInitial; i++) spawn();
      const sp = setInterval(() => { if (G.isRunning() && !done) spawn(); }, P.spawnMs);
      G.addCleanup(() => clearInterval(sp));

      /* 開火時機（困難：綠燈才能射） */
      const windowOpen = () => !P.fireWindow || ((Date.now() - t0) % P.fireWindow.periodMs) < P.fireWindow.openMs;
      function status() {
        $('#r4-ammo').textContent = '🔵 彈珠 ×' + ammo;
        $('#r4-left').textContent = P.showTargetLeft ? '🎯 還剩 ' + (P.targetCount - killed) + ' 隻' : '🎯 已命中 ' + killed;
        const lamp = $('#r4-lamp'); if (!P.fireWindow) { lamp.hidden = true; return; }
        const open = windowOpen(); lamp.className = 'lamp ' + (open ? 'on' : 'off'); lamp.textContent = open ? '🟢 可擊發' : '🔴 卡住了';
      }
      status();
      const li = setInterval(status, 100); G.addCleanup(() => clearInterval(li));

      function shoot(m) {
        if (!G.isRunning() || done || m.dead) return;
        if (!hasGun) { toast('先找到並撿起' + item.name + '！'); return; }
        if (Date.now() < coolUntil) return;
        if (!windowOpen()) { toast('🔴 卡住了！等綠燈再射', 'bad'); return; }
        if (ammo <= 0) return;
        ammo--; coolUntil = Date.now() + P.cooldownMs;
        if (m.q.target) {
          m.dead = true; killed++; m.el.classList.add('hit'); setTimeout(() => m.el.remove(), 350);
          toast('✔ 命中！', 'good');
          if (killed >= P.targetCount) { done = true; status(); setTimeout(G.roomClear, 700); return; }
        } else {
          m.el.classList.add('wrong'); setTimeout(() => m.el.classList.remove('wrong'), 600);
          G.loseLife('✘ 這隻不符合條件！');
        }
        status();
        if (ammo <= 0 && killed < P.targetCount && G.isRunning()) setTimeout(() => { if (G.isRunning() && !done) failAmmo(); }, 500);
      }
      function failAmmo() { fail('ammo'); }   // 彈珠用完 → 時間倒流

      /* 老鼠移動（requestAnimationFrame） */
      let raf, last = performance.now();
      function loop(now) {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (G.isRunning() && !done) mice.forEach(m => {
          if (m.dead) return;
          m.turn -= dt;
          if (m.turn <= 0) { const a = rand(0, Math.PI * 2), s = P.speed * W() * rand(0.8, 1.2); m.vx = Math.cos(a) * s; m.vy = Math.sin(a) * s; m.turn = rand(0.6, 1.6); }
          m.x += m.vx * dt; m.y += m.vy * dt;
          if (m.x < 0) { m.x = 0; m.vx = Math.abs(m.vx); } if (m.x > W() - SZ) { m.x = W() - SZ; m.vx = -Math.abs(m.vx); }
          if (m.y < 0) { m.y = 0; m.vy = Math.abs(m.vy); } if (m.y > H() - SZ) { m.y = H() - SZ; m.vy = -Math.abs(m.vy); }
          m.el.style.transform = 'translate(' + m.x + 'px,' + m.y + 'px)';
          m.el.classList.toggle('flip', m.vx < 0);
        });
        raf = requestAnimationFrame(loop);
      }
      raf = requestAnimationFrame(loop); G.addCleanup(() => cancelAnimationFrame(raf));
    }
  };

  /* ---------- 測試用（?dev=1）：跳關、加命、顯示答案 ---------- */
  function initDev() {
    const bar = document.createElement('div'); bar.className = 'devbar';
    bar.innerHTML = '<b>DEV</b> ' + CONFIG.roomOrder.map((k, i) => '<button data-j="' + i + '">房' + (i + 1) + '</button>').join('') +
      '<button data-a="life">+命</button><button data-a="win">過關</button><button data-a="fail">失敗</button>';
    document.body.appendChild(bar);
    bar.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.j) { if (!state.diff) state.diff = 'easy'; state.roomIdx = +b.dataset.j; resetRunKeep(); beginRoom(); }
      if (b.dataset.a === 'life') G.gainLife();
      if (b.dataset.a === 'win') roomClear();
      if (b.dataset.a === 'fail') fail('time');
    };
    function resetRunKeep() { state.running = false; runCleanups(); state.lives = CONFIG.startLives; state.totalLeft = CONFIG.totalTime; }
    window.__game = { state, Rooms, G, startGame, beginRoom };
  }

  /* ---------- 啟動 ---------- */
  Assets.preload();
  initStart();
  if (DEV) initDev();
  setTimeout(() => Assets.bg($('#screen-start'), 'bg_start'), 600);   // 圖片載入後補套背景
})();
