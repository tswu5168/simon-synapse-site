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
    return html + link(v, "", "用校正後的時間排盤");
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
      loadIztro().then(function () {
        var R = resolve(v);
        var a = window.iztro.astro.bySolar(R.y + "-" + R.m + "-" + R.d, R.ti, v.g, true, "zh-TW");
        var who = v.y + "-" + v.m + "-" + v.d + " " + v.tm + "・" + PLACES[v.pl][0] + "・" + v.g;
        var tag = auto && !mine ? "<p class=\"zq-tag\">範例結果（" + esc(who) + "）：換成你的生日再按一次</p>" : "<p class=\"zq-tag mine\">" + (auto ? "上次輸入的生日" : "你的結果") + "（" + esc(who) + "）</p>";
        out.innerHTML = tag + (mode === "2027" ? render2027(a, v, R) : mode === "time" ? renderTime(a, v, R) : renderStar(a, v, R));
        if (!auto) out.focus();
      }).catch(function () { out.innerHTML = "<p class=\"zq-err\">排盤引擎載入失敗，請確認網路連線後再試一次。</p>"; });
    }
    f.addEventListener("submit", function (e) { e.preventDefault(); mine = true; run(false); });
    run(true);
  }
  document.querySelectorAll(".zq[data-mode]").forEach(init);
})();
