/* 天紀紫微斗數：教學頁內嵌小工具（排盤引擎 iztro，MIT） */
(function () {
  "use strict";
  var IZTRO = "https://cdn.jsdelivr.net/npm/iztro@2.7.1/dist/iztro.min.js";
  var PLACES = [["不校正經度", null], ["基隆市", 121.74], ["臺北市", 121.56], ["新北市", 121.46], ["桃園市", 121.30], ["新竹市", 120.97], ["新竹縣", 121.01], ["苗栗縣", 120.82], ["臺中市", 120.68], ["彰化縣", 120.54], ["南投縣", 120.68], ["雲林縣", 120.53], ["嘉義市", 120.45], ["嘉義縣", 120.30], ["臺南市", 120.20], ["高雄市", 120.30], ["屏東縣", 120.49], ["宜蘭縣", 121.75], ["花蓮縣", 121.60], ["臺東縣", 121.15], ["澎湖縣", 119.57], ["金門縣", 118.32], ["連江縣", 119.95]];
  // 台灣夏令時間（IANA tz Asia/Taipei），含起日、不含迄日
  var DST = [[19460515, 19461001], [19470415, 19471101], [19480501, 19481001], [19490501, 19491001], [19500501, 19501001], [19510501, 19511001], [19520301, 19521101], [19530401, 19531101], [19540401, 19541101], [19550401, 19551001], [19560401, 19561001], [19570401, 19571001], [19580401, 19581001], [19590401, 19591001], [19600601, 19601001], [19610601, 19611001], [19740401, 19741001], [19750401, 19751001], [19790701, 19791001]];
  var TNAME = ["早子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥", "晚子"];
  var MU = ["祿", "權", "科", "忌"];

  var STARS = {
    "紫微": ["統籌、自尊、重視格局", "能穩住場面，適合帶人、做決策", "愛面子、不易低頭，容易聽好話"],
    "天機": ["思考快、善變通、愛企劃", "學習與分析能力強，點子多", "想太多、計畫常改，行動慢一步"],
    "太陽": ["熱心、外放、樂於付出", "有影響力，願意照顧別人", "容易勞碌、替人作嫁，忽略自己"],
    "武曲": ["果斷、務實、重執行", "理財與管理數字的能力強", "態度剛硬，不擅長表達感情"],
    "天同": ["溫和、隨和、懂得享受", "人緣好，能化解緊張氣氛", "比較被動，遇到麻煩想先躲"],
    "廉貞": ["能幹、有原則、好勝", "專業與才藝並重，抗壓性高", "情緒起伏大，太執著於對錯"],
    "天府": ["穩重、包容、善於守成", "資源整合與長期經營能力強", "偏保守，不太願意冒險"],
    "太陰": ["細膩、內斂、重視家庭", "觀察入微，擅長規劃與理財", "想得多、情緒放心裡"],
    "貪狼": ["多才、交際廣、學得快", "社交與跨領域能力強", "興趣太多容易分心、貪多"],
    "巨門": ["口才好、愛研究、會質疑", "分析與說服能力強，適合專業", "說話直，容易引起口舌是非"],
    "天相": ["協調、公正、守規矩", "適合當可靠的二把手與溝通橋梁", "容易受環境影響，下決定猶豫"],
    "天梁": ["照顧人、講原則、老成", "解決問題、扛責任的能力強", "愛說教，容易顯得孤高"],
    "七殺": ["衝勁足、獨立、敢開創", "行動力與決斷力強，適合開路", "急躁，容易一個人硬扛"],
    "破軍": ["求新求變、敢冒險", "打破舊規則、重新開始的能力強", "衝動，前期消耗大"]
  };
  var LU = {
    "命宮": "人緣與機會變多，心情比較寬鬆，適合主動爭取。",
    "兄弟": "手足、同事、合夥人互動順，有人願意幫忙。",
    "夫妻": "感情與伴侶關係有進展，適合一起規劃。",
    "子女": "子女、晚輩、學生或合作專案帶來好消息。",
    "財帛": "收入機會增加，適合整理財務、建立存錢習慣。",
    "疾厄": "身心比較有餘裕，適合建立規律作息。",
    "遷移": "外出、出差、在外發展容易遇到助力。",
    "僕役": "朋友、客戶、部屬帶來機會，人脈值得經營。",
    "官祿": "工作有表現機會，適合提案或接新任務。",
    "田宅": "家庭、居住、房屋相關事務比較順。",
    "福德": "心情與興趣生活充實，適合學新東西。",
    "父母": "長輩、主管、文書往來順，適合申請與送件。"
  };
  var JI = {
    "命宮": "自己說的話容易被誤解，重要的事多確認、少爭辯。",
    "兄弟": "與手足、同事容易溝通不良，金錢往來要寫清楚。",
    "夫妻": "伴侶之間容易口角，先聽完再回應。",
    "子女": "與子女、晚輩溝通要多耐心，合作案細節要對清楚。",
    "財帛": "錢財相關的口頭承諾要落成文字，合約多看一遍。",
    "疾厄": "壓力容易累積，留意作息，身體不適就找醫師。",
    "遷移": "在外、出差容易遇到溝通落差，行程多留彈性。",
    "僕役": "朋友、客戶之間容易有是非，避免背後議論。",
    "官祿": "職場容易有流言或誤會，重要決定用書面確認。",
    "田宅": "家中容易意見不合，房屋相關文件看仔細。",
    "福德": "容易想太多、心煩，安排固定的放鬆時間。",
    "父母": "與長輩、主管意見不同，文件與公文細節要核對。"
  };

  var LOVE = {
    "紫微": ["伴侶有主見、有份量", "重視對方的能力與體面", "兩個人都想主導"],
    "天機": ["伴侶聰明、反應快", "感情重溝通與交流", "想太多、忽冷忽熱"],
    "太陽": ["伴侶熱情外向、樂於付出", "相處開朗、不記仇", "對方忙於工作、聚少離多"],
    "武曲": ["伴侶務實、重承諾", "說到做到，靠得住", "表達直接，少了浪漫"],
    "天同": ["伴侶溫和、好相處", "感情甜、少衝突", "遇到問題容易逃避"],
    "廉貞": ["伴侶有魅力、個性強", "感情濃烈、投入", "情緒起伏與佔有慾"],
    "天府": ["伴侶穩重、會顧家", "重視生活品質與安全感", "保守、愛面子"],
    "太陰": ["伴侶細膩體貼、重家庭", "懂得照顧彼此的感受", "心事放心裡、敏感"],
    "貪狼": ["伴侶多才、有吸引力", "生活多采多姿", "外面的誘惑與分心"],
    "巨門": ["伴侶口才好、有想法", "能深談、互相啟發", "口角與互相挑剔"],
    "天相": ["伴侶講道理、重和諧", "相敬如賓、分工清楚", "容易受旁人意見影響"],
    "天梁": ["伴侶成熟、會照顧人", "像有個可靠的依靠", "對方愛說教"],
    "七殺": ["伴侶獨立、有個性", "感情來得快、很直接", "各自為政、硬碰硬"],
    "破軍": ["伴侶有衝勁、不按牌理", "關係有新鮮感", "衝動做決定"]
  };
  var MONEY = {
    "紫微": ["管理、決策型收入", "有財運，也敢投資自己", "排場與面子開銷"],
    "天機": ["點子、企劃、專業技術", "腦筋動得快，機會多", "收入變動、追短線"],
    "太陽": ["公開型工作、服務大眾", "靠名聲與人脈帶財", "大方過頭、錢留不住"],
    "武曲": ["實幹、金融、數字相關", "正財星，善於理財", "太剛硬、不肯讓利"],
    "天同": ["穩定工作、錢來得自然", "不缺用度", "懶得理財、花在享受"],
    "廉貞": ["專業、技術、競爭型工作", "肯拚就有回報", "財來財去、衝動消費"],
    "天府": ["累積資產、穩健經營", "財庫星，守得住錢", "太保守、錯過機會"],
    "太陰": ["細水長流、儲蓄、不動產", "善於存錢與規劃", "患得患失"],
    "貪狼": ["交際、業務、多元收入", "機會多、管道多", "投機與應酬開銷"],
    "巨門": ["口才、專業、教學、法律", "靠一張嘴與專業吃飯", "合約與口舌糾紛"],
    "天相": ["穩定職位、合作分工", "收支平衡、按部就班", "替人作保、被拖累"],
    "天梁": ["專業服務、醫療、顧問", "不貪財，錢反而穩", "心軟借錢給人"],
    "七殺": ["業績型、衝刺型收入", "敢衝，爆發力強", "大進大出、起伏大"],
    "破軍": ["開創、轉型、新事業", "先破後立，能翻身", "花費大、存不住錢"]
  };
  var NATAL_JI = {
    "命宮": "對自己要求高、容易鑽牛角尖。一生的功課是放過自己、穩定情緒。",
    "兄弟": "與手足、同事、合夥人之間容易有虧欠感。合作前先把規則講清楚。",
    "夫妻": "對感情很在意、付出多。把期待說出口，別讓壓力悶在心裡。",
    "子女": "容易為子女、晚輩操心。合夥與投資要多看細節。",
    "財帛": "對錢很在意，賺錢要花較多力氣。量入為出，避免借貸與作保。",
    "疾厄": "壓力容易累積在身上。固定作息、定期健康檢查，身體不適就找醫師。",
    "遷移": "在外奔波、環境變動多。重要的事當面確認，行程多留餘裕。",
    "僕役": "在朋友、客戶、部屬身上容易費心。交友看長期，金錢往來寫清楚。",
    "官祿": "對工作投入很深、壓力也大。選能長期累積的專業，少頻繁轉換。",
    "田宅": "家庭、居住、房產容易讓你操心。買房租屋多比較，家事多溝通。",
    "福德": "想得多、不容易放鬆。培養固定的興趣或運動來紓壓。",
    "父母": "與長輩、主管觀念不同。文件、合約的細節要多核對。"
  };
  // 4x4 命盤：iztro palace.index 0 = 寅
  var POS = { 0: [4, 1], 1: [3, 1], 2: [2, 1], 3: [1, 1], 4: [1, 2], 5: [1, 3], 6: [1, 4], 7: [2, 4], 8: [3, 4], 9: [4, 4], 10: [4, 3], 11: [4, 2] };
  function tri(i) { return [i, (i + 4) % 12, (i + 8) % 12, (i + 6) % 12]; }
  // opt: cls(p) -> 額外 class；note(p) -> 額外一行；lines: [palace index...] 連線；center: 中央文字
  function board(a, opt) {
    opt = opt || {};
    var cells = a.palaces.map(function (p) {
      var rc = POS[p.index], extra = opt.cls ? opt.cls(p) : "", note = opt.note ? opt.note(p) : "";
      var stars = p.majorStars.map(function (s) { return esc(s.name) + (opt.mu && s.mutagen ? "<i class=\"zb-mu mu-" + MU.indexOf(s.mutagen) + "\">" + esc(s.mutagen) + "</i>" : ""); }).join("<br>");
      if (opt.mu) { var mm = p.minorStars.filter(function (s) { return s.mutagen; }); if (mm.length) note = (note ? note + "<br>" : "") + mm.map(function (s) { return esc(s.name) + "<i class=\"zb-mu mu-" + MU.indexOf(s.mutagen) + "\">" + esc(s.mutagen) + "</i>"; }).join(" "); }
      return "<div class=\"zb-c " + extra + "\" style=\"grid-row:" + rc[0] + ";grid-column:" + rc[1] + "\">" +
        "<span class=\"zb-s\">" + (stars || "空宮") + "</span>" + (note ? "<span class=\"zb-x\">" + note + "</span>" : "") +
        "<span class=\"zb-p\">" + esc(p.name) + "<small>" + esc(p.earthlyBranch) + "</small></span></div>";
    }).join("");
    var svg = "";
    if (opt.lines && opt.lines.length > 1) {
      var pts = opt.lines.map(function (i) { var rc = POS[i]; return (rc[1] - 0.5) + "," + (rc[0] - 0.5); }).join(" ");
      svg = "<svg class=\"zb-l\" viewBox=\"0 0 4 4\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><polygon points=\"" + pts + "\" /></svg>";
    }
    return "<div class=\"zb\" role=\"img\" aria-label=\"" + esc(opt.label || "命盤示意") + "\">" + cells + "<div class=\"zb-m\"><p>" + (opt.center || "") + "</p></div>" + svg + "</div>";
  }

  function clockShift(y, m, d, mins) {
    var k = y * 10000 + m * 100 + d;
    if (k >= 19371001 && (k < 19450921 || (k === 19450921 && mins < 60))) return { off: 60, why: y + " 年台灣使用日本時間，比標準時間快 1 小時" };
    for (var i = 0; i < DST.length; i++) if (k >= DST[i][0] && k < DST[i][1]) return { off: 60, why: y + " 年 " + m + " 月台灣實施夏令時間，時鐘快 1 小時" };
    return null;
  }
  function eot(y, m, d, mins) {
    var leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    var doy = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5) + 1;
    var g = 2 * Math.PI / (leap ? 366 : 365) * (doy - 1 + (mins / 60 - 12) / 24);
    return 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  }
  function hm(x) { x = ((Math.round(x) % 1440) + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, "0") + ":" + String(x % 60).padStart(2, "0"); }
  function sgn(x) { var r = Math.round(x); return (r >= 0 ? "+" : "−") + Math.abs(r); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function resolve(v) {
    var p = v.tm.split(":").map(Number), mins = p[0] * 60 + p[1], R = { clock: mins, steps: [] };
    R.shift = clockShift(v.y, v.m, v.d, mins);
    if (R.shift) { mins -= 60; R.steps.push(["扣除夏令時間或日本時間", "−60 分"]); }
    var lng = PLACES[v.pl][1];
    R.place = lng == null ? "" : PLACES[v.pl][0];
    if (lng != null) {
      R.lngCorr = (lng - 120) * 4; R.eot = eot(v.y, v.m, v.d, ((mins % 1440) + 1440) % 1440);
      R.steps.push(["經度修正（" + R.place + " 東經 " + lng.toFixed(2) + "°）", sgn(R.lngCorr) + " 分"]);
      R.steps.push(["均時差（依日期）", sgn(R.eot) + " 分"]);
      mins += R.lngCorr + R.eot;
    }
    var day = Math.floor(mins / 1440); mins = ((mins % 1440) + 1440) % 1440;
    var dt = new Date(Date.UTC(v.y, v.m - 1, v.d + day));
    R.y = dt.getUTCFullYear(); R.m = dt.getUTCMonth() + 1; R.d = dt.getUTCDate(); R.dayShift = day; R.mins = mins;
    var h = Math.floor(mins / 60); R.ti = h === 0 ? 0 : h === 23 ? 12 : Math.floor((h + 1) / 2);
    return R;
  }
  function chartUrl(v, extra) {
    var q = "y=" + v.y + "&m=" + v.m + "&d=" + v.d + "&tm=" + encodeURIComponent(v.tm) + "&pl=" + v.pl + "&g=" + encodeURIComponent(v.g);
    return "/ziwei/?" + q + (extra || "");
  }

  var loading = null;
  function loadIztro() {
    if (window.iztro) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (ok, bad) {
      var s = document.createElement("script"); s.src = IZTRO; s.async = true;
      s.onload = function () { ok(); }; s.onerror = function () { loading = null; bad(new Error("load")); };
      document.head.appendChild(s);
    });
    return loading;
  }

  var patLoading = null;
  function loadPat() {
    if (window.ZWPAT) return Promise.resolve();
    if (patLoading) return patLoading;
    var box = document.querySelector(".zq[data-pv]");
    patLoading = new Promise(function (ok) {
      var s = document.createElement("script"); s.src = "/ziwei/patterns.js?v=" + (box ? box.getAttribute("data-pv") : "1"); s.async = true;
      s.onload = function () { ok(); }; s.onerror = function () { ok(); };
      document.head.appendChild(s);
    });
    return patLoading;
  }
  function starLine(p) { return p.majorStars.map(function (s) { return s.name + (s.brightness ? "（" + s.brightness + "）" : ""); }).join("、"); }

  function renderStar(a, v, R) {
    var ming = a.palaces.find(function (p) { return p.name === "命宮"; });
    var body = a.palaces.find(function (p) { return p.isBodyPalace; });
    var empty = !ming.majorStars.length;
    var src = empty ? a.palaces[(ming.index + 6) % 12] : ming;
    var html = "<p class=\"zq-big\">你的命宮主星：<b>" + esc(empty ? "空宮" : starLine(ming)) + "</b></p>";
    if (empty) html += "<p>命宮沒有主星，傳統看法是借對宮（" + esc(src.name) + "）的 <b>" + esc(starLine(src)) + "</b> 來看，力量打折扣、受環境影響較大。</p>";
    html += "<ul class=\"zq-traits\">" + src.majorStars.map(function (s) {
      var t = STARS[s.name]; if (!t) return "";
      return "<li><b>" + esc(s.name) + "</b>：" + esc(t[0]) + "。優勢是" + esc(t[1]) + "；要留意" + esc(t[2]) + "。</li>";
    }).join("") + "</ul>";
    html += "<p class=\"zq-sub\">身宮在" + esc(body.name) + "，主星 " + esc(starLine(body) || "空宮") + "。身宮代表中年以後更在意、更投入的方向。</p>";
    document.dispatchEvent(new CustomEvent("zq:star", { detail: { stars: src.majorStars.map(function (s) { return s.name; }) } }));
    return html + link(v, "", "看完整命盤與格局");
  }
  function render2027(a, v, R) {
    var h = a.horoscope("2027-7-1", R.ti);
    var where = function (n) { var p = a.palaces.find(function (p) { return p.majorStars.concat(p.minorStars).some(function (s) { return s.name === n; }); }); return p; };
    var ym = a.palaces[h.yearly.index];
    var rows = h.yearly.mutagen.map(function (n, i) {
      var p = where(n), fl = p ? h.yearly.palaceNames[p.index] : "";
      return "<tr><td><b>" + esc(n) + "化" + MU[i] + "</b></td><td>本命" + esc(p ? p.name : "—") + "</td><td>流年" + esc(fl) + "</td></tr>";
    }).join("");
    var lu = where(h.yearly.mutagen[0]), ji = where(h.yearly.mutagen[3]);
    var html = "<p class=\"zq-big\">2027 流年命宮：<b>本命" + esc(ym.name) + "</b>（" + esc(starLine(ym) || "空宮") + "）</p>";
    html += "<table class=\"zq-table\"><thead><tr><th scope=\"col\">丁年四化</th><th scope=\"col\">落入本命</th><th scope=\"col\">流年宮位</th></tr></thead><tbody>" + rows + "</tbody></table>";
    if (lu && LU[lu.name]) html += "<p><b>化祿在" + esc(lu.name) + "：</b>" + esc(LU[lu.name]) + "</p>";
    if (ji && JI[ji.name]) html += "<p><b>化忌在" + esc(ji.name) + "：</b>" + esc(JI[ji.name]) + "</p>";
    document.dispatchEvent(new CustomEvent("zq:2027", { detail: { ming: ym.name, lu: lu ? lu.name : "", ji: ji ? ji.name : "" } }));
    return html + link(v, "&ld=2027-07-01&lv=y", "看 2027 完整流年與每月流月");
  }
  function renderTime(a, v, R) {
    var rows = "<tr><td>出生證明上的時間</td><td>" + esc(v.tm) + "</td></tr>" + R.steps.map(function (s) { return "<tr><td>" + esc(s[0]) + "</td><td>" + esc(s[1]) + "</td></tr>"; }).join("");
    rows += "<tr class=\"zq-total\"><td>" + (R.place ? "真太陽時" : "標準時間") + "</td><td>" + hm(R.mins) + "・" + TNAME[R.ti] + "時</td></tr>";
    var raw = v.tm.split(":").map(Number)[0], rawTi = raw === 0 ? 0 : raw === 23 ? 12 : Math.floor((raw + 1) / 2);
    var html = (R.shift ? "<p class=\"zq-warn\">" + esc(R.shift.why) + "。</p>" : "") + "<table class=\"zq-table\"><tbody>" + rows + "</tbody></table>";
    html += rawTi !== R.ti ? "<p class=\"zq-big\">校正後時辰從 <b>" + TNAME[rawTi] + "時</b> 變成 <b>" + TNAME[R.ti] + "時</b>，命盤會完全不同。</p>" : "<p class=\"zq-big\">校正後仍是 <b>" + TNAME[R.ti] + "時</b>，時辰沒有變。</p>";
    if (R.dayShift) html += "<p>校正後日期換成 " + R.y + "-" + R.m + "-" + R.d + "，排盤時要用這一天。</p>";
    document.dispatchEvent(new CustomEvent("zq:time", { detail: { place: R.place } }));
    return html + link(v, "", "用校正後的時間排盤");
  }
  function renderJi(a, v, R) {
    var mu = {}, at = {};
    a.palaces.forEach(function (p) { p.majorStars.concat(p.minorStars).forEach(function (s) { if (s.mutagen) { mu[s.mutagen] = s.name; at[s.mutagen] = p; } }); });
    var stem = a.chineseDate.charAt(0), jp = at["忌"];
    var html = "<p class=\"zq-big\">生年天干「<b>" + esc(stem) + "</b>」，生年化忌是 <b>" + esc(mu["忌"] || "—") + "</b>，落在本命 <b>" + esc(jp ? jp.name : "—") + "</b>。</p>";
    if (jp && NATAL_JI[jp.name]) html += "<p>" + esc(NATAL_JI[jp.name]) + "</p>";
    html += "<table class=\"zq-table\"><thead><tr><th scope=\"col\">生年四化</th><th scope=\"col\">星曜</th><th scope=\"col\">落入本命</th></tr></thead><tbody>" + MU.map(function (k) {
      return "<tr><td><b>化" + k + "</b></td><td>" + esc(mu[k] || "—") + "</td><td>" + esc(at[k] ? at[k].name : "—") + "</td></tr>";
    }).join("") + "</tbody></table>";
    document.dispatchEvent(new CustomEvent("zq:ji", { detail: { stem: stem, palace: jp ? jp.name : "" } }));
    return html + link(v, "", "看完整命盤與四化");
  }
  function renderEmpty(a, v, R) {
    var ming = a.palaces.find(function (p) { return p.name === "命宮"; });
    var empty = a.palaces.filter(function (p) { return !p.majorStars.length; });
    var html = "<p class=\"zq-big\">" + (ming.majorStars.length ? "你的命宮<b>不是</b>空宮（主星：" + esc(starLine(ming)) + "）。" : "你的命宮是<b>空宮</b>，借對宮遷移的 " + esc(starLine(a.palaces[(ming.index + 6) % 12])) + "。") + "</p>";
    html += "<p>這張盤共有 <b>" + empty.length + "</b> 個空宮" + (empty.length ? "：" + empty.map(function (p) { return esc(p.name) + "（借" + esc(a.palaces[(p.index + 6) % 12].majorStars.map(function (s) { return s.name; }).join("、")) + "）"; }).join("、") : "") + "。</p>";
    html += board(a, {
      label: "命盤示意：斜線格是空宮",
      cls: function (p) { return (p.majorStars.length ? "" : "is-empty") + (p.name === "命宮" ? " is-me" : ""); },
      note: function (p) { return p.majorStars.length ? "" : "借 " + esc(a.palaces[(p.index + 6) % 12].majorStars.map(function (s) { return s.name; }).join(" ")); },
      center: "<b>斜線格</b>是空宮<br>借對宮主星來看"
    });
    return html + link(v, "", "看完整命盤");
  }
  function focus(a, v, name, DATA, words, extra) {
    var p = a.palaces.find(function (x) { return x.name === name; });
    var empty = !p.majorStars.length, src = empty ? a.palaces[(p.index + 6) % 12] : p, sf = tri(p.index);
    var names = src.majorStars.map(function (s) { return s.name; });
    var html = "<p class=\"zq-big\">你的" + esc(name) + "宮主星：<b>" + esc(empty ? "空宮" : starLine(p)) + "</b></p>";
    if (empty) html += "<p>" + esc(name) + "宮沒有主星，借對宮（" + esc(src.name) + "）的 <b>" + esc(starLine(src)) + "</b> 來看，力量打折扣。</p>";
    html += "<ul class=\"zq-traits\">" + names.map(function (n) {
      var t = DATA[n]; if (!t) return "";
      return "<li><b>" + esc(n) + "</b>：" + words[0] + esc(t[0]) + "；" + words[1] + esc(t[1]) + "；" + words[2] + esc(t[2]) + "。</li>";
    }).join("") + "</ul>";
    html += board(a, {
      label: "命盤示意：粗框是" + name + "宮的三方四正",
      cls: function (x) { var k = []; if (sf.indexOf(x.index) >= 0) k.push("is-sf"); if (x === p) k.push("is-hit"); if (x.name === "命宮") k.push("is-me"); return k.join(" "); },
      center: "<b>淺藍底</b>：" + esc(name) + "宮<br><b>粗框</b>：它的三方四正"
    });
    document.dispatchEvent(new CustomEvent(extra, { detail: { stars: names } }));
    return html + link(v, "", "看完整命盤與格局");
  }
  function renderSpouse(a, v) { return focus(a, v, "夫妻", LOVE, ["容易遇到", "優點是", "要留意"], "zq:spouse"); }
  function renderWealth(a, v) { return focus(a, v, "財帛", MONEY, ["適合", "優點是", "要留意"], "zq:wealth"); }
  function renderBasics(a, v, R) {
    var ming = a.palaces.find(function (p) { return p.name === "命宮"; }), body = a.palaces.find(function (p) { return p.isBodyPalace; }), sf = tri(ming.index);
    var mu = [];
    a.palaces.forEach(function (p) { p.majorStars.concat(p.minorStars).forEach(function (s) { if (s.mutagen) mu.push([s.mutagen, s.name, p.name]); }); });
    mu.sort(function (x, y) { return MU.indexOf(x[0]) - MU.indexOf(y[0]); });
    var html = "<p class=\"zq-big\">命宮在<b>" + esc(ming.earthlyBranch) + "</b>，主星 <b>" + esc(starLine(ming) || "空宮") + "</b>；身宮在<b>" + esc(body.name) + "</b>。</p>";
    html += "<p>三方四正：" + sf.map(function (i) { return esc(a.palaces[i].name); }).join("、") + "。生年四化：" + mu.map(function (m) { return esc(m[1]) + "化" + m[0] + "（" + esc(m[2]) + "）"; }).join("、") + "。</p>";
    html += board(a, {
      label: "命盤示意：標出命宮、身宮、三方四正與生年四化",
      mu: true,
      cls: function (x) { var k = []; if (sf.indexOf(x.index) >= 0) k.push("is-sf"); if (x.name === "命宮") k.push("is-me is-hit"); if (x.isBodyPalace) k.push("is-body"); return k.join(" "); },
      note: function (x) { return x.isBodyPalace ? "身宮" : ""; },
      center: "<b>淺藍底</b>：命宮<br><b>粗框</b>：三方四正<br><b>色塊</b>：生年四化"
    });
    return html + link(v, "", "打開完整命盤");
  }
  function locate(a, n) { return a.palaces.find(function (p) { return p.majorStars.some(function (s) { return s.name === n; }); }); }
  function geOf(a, names) {
    if (!window.ZWPAT) return null;
    try { return window.ZWPAT.detect(a, 30).filter(function (g) { return names.indexOf(g.name) >= 0; })[0] || null; } catch (e) { return null; }
  }
  function geHtml(g) {
    if (!g) return "";
    var c = g.conditions || {}, li = function (t, x) { return x && x.length ? "<li><b>" + t + "</b>" + x.map(esc).join("；") + "</li>" : ""; };
    return "<ul class=\"zq-traits\">" + li("成立：", c.required) + li("加分：", c.bonus) + li("破格：", c.breaking) + "</ul>";
  }
  function renderSpl(a, v, R) {
    var ming = a.palaces.find(function (p) { return p.name === "命宮"; }), sf = tri(ming.index);
    var three = ["七殺", "破軍", "貪狼"].map(function (n) { return [n, locate(a, n)]; });
    var g = geOf(a, ["殺破狼"]);
    var html = "<p class=\"zq-big\">" + (g ? "你的命盤<b>是殺破狼格局</b>。" : "你的命盤<b>不是</b>殺破狼格局。") + "</p>";
    html += "<p>殺破狼分別在" + three.map(function (x) { return esc(x[1].name) + "（" + esc(x[0]) + "）"; }).join("、") + "，三顆星一定連成三角形。" + (g ? "這個三角形正好落在你的命宮三方四正。" : "這個三角形沒有落在你的命宮三方四正。") + "</p>";
    html += geHtml(g);
    html += board(a, {
      label: "命盤示意：連線是七殺、破軍、貪狼",
      lines: three.map(function (x) { return x[1].index; }),
      cls: function (p) { var k = []; if (sf.indexOf(p.index) >= 0) k.push("is-sf"); if (p.name === "命宮") k.push("is-me"); if (three.some(function (x) { return x[1] === p; })) k.push("is-hit"); return k.join(" "); },
      center: "<b>連線</b>：殺破狼<br><b>粗框</b>：命宮三方四正"
    });
    return html + link(v, "", "看完整命盤與格局");
  }
  function renderJytl(a, v, R) {
    var ming = a.palaces.find(function (p) { return p.name === "命宮"; }), sf = tri(ming.index);
    var four = ["天機", "太陰", "天同", "天梁"].map(function (n) { var p = locate(a, n); return [n, p, p && sf.indexOf(p.index) >= 0]; });
    var inN = four.filter(function (x) { return x[2]; }).length;
    var g = geOf(a, ["機月同梁", "機月同梁三星會"]);
    var verdict = inN === 4 ? "四顆星都在命宮三方四正，<b>是完整的機月同梁</b>。" : inN === 3 ? "四顆星會到三顆，是<b>機月同梁三星會</b>，力量減一檔。" : "只會到 " + inN + " 顆，<b>不算機月同梁格局</b>。";
    var html = "<p class=\"zq-big\">" + verdict + "</p>";
    html += "<table class=\"zq-table\"><thead><tr><th scope=\"col\">星曜</th><th scope=\"col\">落入本命</th><th scope=\"col\">在三方四正</th></tr></thead><tbody>" + four.map(function (x) {
      return "<tr><td><b>" + esc(x[0]) + "</b></td><td>" + esc(x[1] ? x[1].name : "—") + "</td><td>" + (x[2] ? "是" : "否") + "</td></tr>";
    }).join("") + "</tbody></table>";
    html += geHtml(g);
    html += board(a, {
      label: "命盤示意：粗框是命宮三方四正",
      cls: function (p) { var k = []; if (sf.indexOf(p.index) >= 0) k.push("is-sf"); if (p.name === "命宮") k.push("is-me"); if (four.some(function (x) { return x[1] === p; })) k.push("is-hit"); return k.join(" "); },
      center: "<b>粗框</b>：命宮三方四正<br><b>藍底</b>：機月同梁所在"
    });
    return html + link(v, "", "看完整命盤與格局");
  }
  function link(v, extra, text) { return "<p><a class=\"button primary zq-go\" href=\"" + esc(chartUrl(v, extra)) + "\">" + esc(text) + "</a></p>"; }

  function init(box) {
    var mode = box.getAttribute("data-mode"), f = box.querySelector("form"), out = box.querySelector(".zq-out");
    var pl = f.querySelector("[name=pl]");
    pl.innerHTML = PLACES.map(function (p, i) { return "<option value=\"" + i + "\"" + (i === 2 ? " selected" : "") + ">" + p[0] + "</option>"; }).join("");
    var mine = false;
    try { var s = JSON.parse(localStorage.getItem("zw_birth") || "null"); if (s && s.cal === "solar" && s.tm) { f.y.value = s.y; f.m.value = s.m; f.d.value = s.d; f.tm.value = s.tm; if (s.pl != null) pl.value = s.pl; f.querySelector("[name=g][value=" + (s.g === "女" ? "女" : "男") + "]").checked = true; mine = true; } } catch (e) { }
    function run(auto) {
      var v = { y: +f.y.value, m: +f.m.value, d: +f.d.value, tm: f.tm.value, pl: +pl.value, g: (f.querySelector("[name=g]:checked") || {}).value || "男" };
      var dt = new Date(v.y, v.m - 1, v.d);
      if (!(v.y >= 1900 && v.y <= 2100) || dt.getMonth() !== v.m - 1 || dt.getDate() !== v.d) { out.innerHTML = "<p class=\"zq-err\">日期不存在，請檢查年、月、日。</p>"; return; }
      if (!/^\d{2}:\d{2}/.test(v.tm)) { out.innerHTML = "<p class=\"zq-err\">請填出生時間（幾點幾分）。</p>"; return; }
      out.innerHTML = "<p>計算中…</p>";
      var need = (mode === "spl" || mode === "jytl") ? loadIztro().then(loadPat) : loadIztro();
      need.then(function () {
        var R = resolve(v);
        var a = window.iztro.astro.bySolar(R.y + "-" + R.m + "-" + R.d, R.ti, v.g, true, "zh-TW");
        var who = v.y + "-" + v.m + "-" + v.d + " " + v.tm + "・" + PLACES[v.pl][0] + "・" + v.g;
        var tag = auto && !mine ? "<p class=\"zq-tag\">範例結果（" + esc(who) + "）：換成你的生日再按一次</p>" : "<p class=\"zq-tag mine\">" + (auto ? "上次輸入的生日" : "你的結果") + "（" + esc(who) + "）</p>";
        var fn = { "2027": render2027, time: renderTime, star: renderStar, ji: renderJi, empty: renderEmpty, spl: renderSpl, jytl: renderJytl, spouse: renderSpouse, wealth: renderWealth, basics: renderBasics }[mode] || renderStar;
        out.innerHTML = tag + fn(a, v, R);
        if (!auto) out.focus();
      }).catch(function () { out.innerHTML = "<p class=\"zq-err\">排盤引擎載入失敗，請確認網路連線後再試一次。</p>"; });
    }
    f.addEventListener("submit", function (e) { e.preventDefault(); mine = true; run(false); });
    run(true);
  }
  document.querySelectorAll(".zq[data-mode]").forEach(init);
})();
