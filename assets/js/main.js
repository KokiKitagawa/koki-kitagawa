/* main.js — ページの動き（中身の文章は index.html に書き出し済み。ここは操作だけ） */
(() => {
const CFG = JSON.parse(document.getElementById("cfg").textContent);
/* 申し込みボタン → フォームへ（種別を選んだ状態で） */
const menu = document.getElementById("menu"), menuBtn = document.getElementById("menuBtn");
function closeMenu(){ menu.hidden = true; menuBtn.setAttribute("aria-expanded","false"); document.body.style.overflow=""; }
menuBtn.addEventListener("click", () => { menu.hidden = false; menuBtn.setAttribute("aria-expanded","true"); document.body.style.overflow="hidden"; document.getElementById("menuX").focus(); });
document.getElementById("menuX").addEventListener("click", closeMenu);
menu.addEventListener("click", e => { if(e.target.closest("a")) closeMenu(); });
document.addEventListener("keydown", e => { if(e.key==="Escape" && !menu.hidden) closeMenu(); });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-open]"); if(!b) return;
  /* レッスンのページ（フォームがないページ）では、トップのフォームへ移る */
  if(!document.getElementById("contact")){ location.href = "./#contact"; return; }
  closeMenu(); setKind(b.dataset.open);
  const fp = document.getElementById("f_plan"); if(b.dataset.plan && fp){ fp.value = b.dataset.plan; trialGo(); }
  document.getElementById("contact").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
  setTimeout(() => document.getElementById("f_name").focus({preventScroll:true}), 600);
});
/* 希望プランで「体験レッスン」を選んだら、予約ページへの案内を出す */
function trialGo(){ const g = document.getElementById("trialGo"), fp = document.getElementById("f_plan"); if(g && fp) g.hidden = fp.value !== "体験レッスン"; }
if(document.getElementById("f_plan")) document.getElementById("f_plan").addEventListener("change", trialGo);
/* ご用件のカード */
const kindEl = document.getElementById("f_kind");
/* ご用件で、下の入力欄を切り替える（レッスン／お仕事／その他） */
const PH = {"レッスンのご質問":"体験の前に聞きたいこと、生徒さんのご連絡など","レッスン":"ご質問や、レッスンで弾けるようになりたい曲など（なくても大丈夫です）","お仕事":"曲の雰囲気、尺、使い道など（なくても大丈夫です）","その他":"ご用件をお書きください"};
function applyKind(v){ kindEl.value = v;
  document.querySelectorAll(".xf").forEach(x => x.classList.toggle("on", x.dataset.for===v));
  document.getElementById("f_msg").placeholder = PH[v] || "ご希望の内容、日程、納期など";
  document.getElementById("msgReq").hidden = v==="レッスン" || v==="お仕事";
  const les = /^レッスン/.test(v), sb = document.getElementById("send"); sb.classList.toggle("or", les); sb.classList.toggle("gr", !les);
}
function setKind(v){ document.querySelectorAll('input[name="kind"]').forEach(r => r.checked = r.value===v); applyKind(v); }
document.querySelectorAll('input[name="kind"]').forEach(r => r.addEventListener("change", () => applyKind(r.value)));
/* ご依頼主：会社・団体のときだけ会社名を聞く（2026-10-28） */
const whoVal = () => (document.querySelector('input[name="f_who"]:checked')||{}).value || "";
document.querySelectorAll('input[name="f_who"]').forEach(r => r.addEventListener("change", () => { const cb = document.getElementById("companyBox"); if(cb) cb.hidden = whoVal() !== "会社・団体"; }));
/* 「すべて見る」⇔「閉じる」（2026-11-05：ボタンは一覧の一番下。閉じるときは一覧の頭まで戻してからたたむ） */
const setMore = (box, open) => { if(!box) return; box.classList.toggle("open", open);
  const btn = document.querySelector(`.morebtn[data-more="${box.id}"]`); if(btn) btn.setAttribute("aria-expanded", open);
  if(box.id === "cgridMore"){ const cw = document.getElementById("credits"); if(cw) cw.classList.toggle("all", open); } };
document.querySelectorAll(".morebtn").forEach(btn => btn.addEventListener("click", () => {
  const box = document.getElementById(btn.dataset.more), open = !box.classList.contains("open");
  if(!open){ const f = document.querySelector(`.filters[data-grid="${box.id.replace(/More$/,"")}"]`);
    if(f && f.getBoundingClientRect().top < 0) f.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block:"start"}); }
  setMore(box, open);
}));
/* 絞り込みチップ */
const applyFilter = (g, b) => {
  const chips = [...g.querySelectorAll(".fchip")];
  chips.forEach(x => x.setAttribute("aria-pressed", x===b));
  const all = b.dataset.f==="ALL";
  document.querySelectorAll(`#${g.dataset.grid} > li, #${g.dataset.grid}2 > li`).forEach(li => { li.hidden = !(all || li.dataset.k===b.dataset.f);
    /* 2026-11-05 北川くん：切り替えたときは、下からフワッと出さずにそのまま出す */
    if(!li.hidden && li.classList.contains("rv") && !li.classList.contains("in")){ li.style.transition = "none"; li.style.transitionDelay = ""; li.classList.add("in", "settled"); void li.offsetWidth; li.style.transition = ""; } });
  const more = document.getElementById(g.dataset.grid + "More"), btn = more && document.querySelector(`.morebtn[data-more="${more.id}"]`);
  /* 2026-11-12 北川くん「ギター参加から高さが変わる」：上の一覧が空（ギター参加・カラオケは「すべて見る」側にしかない）のときは、
     下の一覧の上のすき間をなくして、どの種類でもレコードが同じ高さから並ぶように */
  if(more){ const top = document.getElementById(g.dataset.grid); more.classList.toggle("lead", !!top && ![...top.children].some(li => !li.hidden)); }
  if(more){ if(!all){ if(!more.classList.contains("filtered")) more.dataset.was = more.classList.contains("open") ? "1" : ""; more.classList.add("filtered"); setMore(more, true); if(btn) btn.classList.add("filtered"); }
    else if(more.classList.contains("filtered")){ more.classList.remove("filtered"); if(btn) btn.classList.remove("filtered"); setMore(more, more.dataset.was === "1"); } }
  /* 選んだチップが見えるように横に寄せる・下の点も合わせる */
  if(g.scrollWidth > g.clientWidth) g.scrollTo({left: b.offsetLeft - (g.clientWidth - b.offsetWidth)/2, behavior:"smooth"});
  const sw = g.nextElementSibling; if(sw && sw.classList.contains("fsw")) sw.querySelectorAll(".dots i").forEach((d,j) => d.classList.toggle("on", j===chips.indexOf(b)));
};
document.querySelectorAll(".filters").forEach(g => g.addEventListener("click", e => {
  const b = e.target.closest(".fchip"); if(b) applyFilter(g, b);
}));
/* スマホ：一覧を横にスワイプすると、すべて → 次の種類 → … と切り替わる（2026-11-05 北川くん）。レコードをつかんでいるときは切り替えない */
document.querySelectorAll(".filters[data-grid]").forEach(g => {
  const pg = document.querySelector(`.fpage[data-swipe="${g.dataset.grid}"]`); if(!pg) return;
  let x0 = 0, y0 = 0, t0 = 0, dx = 0, axis = "";
  const chips = () => [...g.querySelectorAll(".fchip")], cur = () => chips().findIndex(x => x.getAttribute("aria-pressed")==="true");
  pg.addEventListener("touchstart", e => { if(e.touches.length > 1 || e.target.closest(".vinyl, .morebtn")){ axis = "x-no"; return; }
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = performance.now(); dx = 0; axis = ""; pg.classList.remove("slide"); }, {passive:true});
  pg.addEventListener("touchmove", e => { if(axis === "x-no" || axis === "y") return;
    const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
    if(!axis){ if(Math.abs(mx) < 8 && Math.abs(my) < 8) return; axis = Math.abs(mx) > Math.abs(my) * 1.2 ? "x" : "y"; if(axis === "y") return; }
    e.preventDefault(); dx = mx;
    const i = cur(), edge = (dx > 0 && i === 0) || (dx < 0 && i === chips().length - 1);
    const d = edge ? dx * .22 : dx * .9;   /* 2026-11-12：指にほぼそのままついてくる */
    pg.style.transform = `translateX(${d}px)`; }, {passive:false});
  const end = () => { if(axis !== "x"){ axis = ""; return; } axis = "";
    const i = cur(), n = chips().length, fast = Math.abs(dx) / Math.max(1, performance.now() - t0) > .45;
    const j = (Math.abs(dx) > 60 || (fast && Math.abs(dx) > 24)) ? i + (dx < 0 ? 1 : -1) : i;
    if(j === i || j < 0 || j >= n){ pg.classList.add("slide"); pg.style.transform = ""; return; }
    /* 2026-11-12 北川くん「切り替わりが気持ち悪い」：前は指を離した瞬間にパッと入れかわっていた。
       いまの一覧がスワイプした向きにすっと出ていき、次の一覧が反対側から入ってくる（フェードはしない） */
    const dir = dx < 0 ? -1 : 1, W = pg.offsetWidth;
    if(matchMedia("(prefers-reduced-motion:reduce)").matches){ pg.classList.remove("slide"); pg.style.transform = ""; applyFilter(g, chips()[j]); return; }
    pg.classList.add("slide","out"); pg.style.transform = `translateX(${dir * W}px)`;
    setTimeout(() => {
      pg.classList.remove("slide","out"); applyFilter(g, chips()[j]);
      pg.style.transform = `translateX(${-dir * W * .6}px)`; void pg.offsetWidth;
      pg.classList.add("slide"); pg.style.transform = "";
      if(g.getBoundingClientRect().top < 0) g.scrollIntoView({block:"start"});
    }, 170);
  };
  pg.addEventListener("touchend", end); pg.addEventListener("touchcancel", end);
});
/* 横スクロールの矢印 */
document.querySelectorAll(".arw").forEach(b => b.addEventListener("click", () => { const el = document.getElementById(b.dataset.for); el.scrollBy({left: el.clientWidth*.8*Number(b.dataset.dir), behavior:"smooth"}); }));
/* WORKS のタブ（楽曲／ライブ・TV） */
const tabs = [...document.querySelectorAll('.seg [role="tab"]')];
function showTab(name){ tabs.forEach(t => { const on = t.dataset.tab===name; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute("aria-controls")).classList.toggle("on", on); }); }
tabs.forEach(t => { t.addEventListener("click", () => showTab(t.dataset.tab));
  t.addEventListener("keydown", e => { if(e.key!=="ArrowRight" && e.key!=="ArrowLeft") return; const i = (tabs.indexOf(t) + (e.key==="ArrowRight"?1:-1) + tabs.length) % tabs.length; tabs[i].focus(); showTab(tabs[i].dataset.tab); }); });
document.querySelectorAll("[data-tab-go]").forEach(a => a.addEventListener("click", () => showTab(a.dataset.tabGo)));

/* ジャケットの再生ボタン：どの曲も1回押せば切り替わる。別の曲を押すと前の曲は止まる（Spotify の埋め込みを1つだけ使う）
   2026-10-17 直し：前は「曲の読み込み（loadUri）が終わる前に再生の合図（play）を送っていた」ため、合図が空振りして
   止まったままになり、もう1回押さないと鳴らなかった。いまは読み込みが終わった合図（ready）を待ってから再生する。
   読み込み中に前の曲の「止まった」知らせが来ても、ボタンの見た目を戻さない（押した曲だけが光る）。
   押したかどうかは click だけで決める（ホバーの見た目には頼らない）ので、iPhone でも1回のタップで動く。 */
const arts = [...document.querySelectorAll(".art[data-track]")];
let heard = false;
/* 鳴らせなかったときの小さな案内（下に数秒だけ）。押すと Spotify でその曲を開く */
const tip = document.createElement("a"); tip.className = "sp-tip"; tip.target = "_blank"; tip.rel = "noopener"; tip.hidden = true; document.body.appendChild(tip);
let tipT = 0;
function hideTip(){ tip.classList.remove("on"); clearTimeout(tipT); tipT = setTimeout(() => tip.hidden = true, 300); }
function noPlay(b){ setUI(b, false);
  tip.href = "https://open.spotify.com/track/" + b.dataset.track; tip.innerHTML = "<b>Spotify で聴く</b><span>この画面では再生できませんでした ↗</span>";
  clearTimeout(tipT); tip.hidden = false; requestAnimationFrame(() => tip.classList.add("on")); tipT = setTimeout(hideTip, 5000); }
tip.addEventListener("click", () => setTimeout(hideTip, 100));
let ctrl = null, cur = null, apiAsked = false, apiFailed = false, loading = false, loadedUri = "", playTimer = 0, showTimer = 0;
const uriOf = b => "spotify:track:" + b.dataset.track;
const touchUI = matchMedia("(hover:none)");
const setUI = (b, playing) => { arts.forEach(x => { const on = x===b && playing; x.closest(".song").classList.toggle("playing", on); x.setAttribute("aria-pressed", on); });
  /* 制作実績のレコード：鳴っている曲のレコードだけ回す */
  document.querySelectorAll(".vinyl[data-rtrack]").forEach(v => { const on = playing && b && v.dataset.rtrack===b.dataset.track; v.classList.toggle("spin", on); v.setAttribute("aria-pressed", on); }); };
function loadApi(){
  if(apiAsked || !arts.length) return; apiAsked = true;
  window.onSpotifyIframeApiReady = api => api.createController(document.getElementById("spEmbed"), {uri:uriOf(arts[0]), width:"100%", height:80}, c => {
    ctrl = c; loadedUri = uriOf(arts[0]);
    /* 読み込みが終わったら、待っていた曲を鳴らす */
    c.addListener("ready", () => { if(loading && cur){ loading = false; clearTimeout(playTimer); c.play(); } });
    c.addListener("playback_update", e => { const d = e.data || {}; if(!cur) return;
      if(d.playingURI && d.playingURI !== uriOf(cur)) return;   // 前の曲の知らせは無視する
      if(loading && d.isPaused) return;                         // 読み込み中の「止まった」は無視する
      if(!d.isPaused){ loading = false; heard = true; clearTimeout(showTimer); hideTip(); }
      setUI(cur, !d.isPaused);
      const bar = cur.querySelector(".bar i"); if(bar && d.duration) bar.style.transform = `scaleX(${Math.min(1, d.position/d.duration)})`; });
    if(cur) start(cur);
  });
  const sc = document.createElement("script"); sc.src = "https://open.spotify.com/embed/iframe-api/v1"; sc.async = true; sc.onerror = () => { apiFailed = true; if(cur) setUI(cur, false); }; document.head.appendChild(sc);
}
function start(b){
  clearTimeout(playTimer); clearTimeout(showTimer);
  if(!ctrl){ loadApi(); setTimeout(() => { if(!ctrl && cur===b) setUI(b, false); }, 6000); return; }
  const uri = uriOf(b);
  if(uri === loadedUri){ loading = false; ctrl.play(); }        // もう読み込んである曲は、そのまま鳴らす
  else {
    loading = true; loadedUri = uri; ctrl.loadUri(uri);
    /* ready の合図が来ないときの保険：少し待ってから再生の合図を送る */
    playTimer = setTimeout(() => { if(loading && cur===b){ loading = false; ctrl.play(); } }, 1500);
  }
  /* 2026-10-27：下に Spotify のプレイヤーの窓は出さない（北川くん）。
     少し待っても鳴らないとき（スマホで Spotify が自動の再生を止めた等）だけ、小さな「Spotify で聴く」の案内を出す */
  heard = false;
  showTimer = setTimeout(() => { if(cur===b && !heard) noPlay(b); }, touchUI.matches ? 2600 : 3600);
}
/* 押したら鳴らす（上のジャケットと、上に並んでいない曲のレコードの両方で使う） */
function press(b){
  if(apiFailed){ window.open("https://open.spotify.com/track/"+b.dataset.track, "_blank", "noopener"); return; }   // 埋め込みが読めないときは Spotify を開く
  if(cur===b && ctrl && !loading){ ctrl.togglePlay(); return; }   // 同じ曲をもう一度押したら 止める／また鳴らす
  arts.forEach(x => { const bar = x.querySelector(".bar i"); if(bar) bar.style.transform = "scaleX(0)"; });
  cur = b; setUI(b, true); start(b);
}
arts.forEach(b => b.addEventListener("click", () => press(b)));
/* 2026-11-15：トップの「▶ 演奏を聴く」は、押したら制作実績へ移って、代表曲（いちばん上のジャケット）をそのまま鳴らす（北川くん）。
   指を置いた時点で Spotify の読み込みを始めておき、鳴るまでの待ち時間を短くする。鳴らせないときはいつもの「Spotify で聴く」の案内が出る */
document.querySelectorAll("a.btn.listen").forEach(a => {
  a.addEventListener("pointerdown", loadApi, {once:true});
  a.addEventListener("click", e => {
    const b = arts[0]; if(!b) return;
    e.preventDefault(); showTab("music");
    (document.getElementById("feat") || document.getElementById("works")).scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"center"});
    if(cur===b && ctrl && !loading){ if(!b.closest(".song").classList.contains("playing")) ctrl.play(); return; }   // もう鳴っていれば止めない
    press(b);
  });
});
const featEl = document.getElementById("feat");
if(featEl && "IntersectionObserver" in window){ const o = new IntersectionObserver(es => { if(es.some(e=>e.isIntersecting)){ loadApi(); o.disconnect(); } }, {rootMargin:"600px 0px"}); o.observe(featEl); }
/* 制作実績のレコード：押すと上の再生ボタンと同じしくみで鳴らす（1回で切り替わる）。ジャケットのない作品は回るだけ */
/* Step 3：再生中のレコード（と、つかんで回しているレコード）から ♪ がふわっと飛び出す。音は出さない。「視差効果を減らす」の人には出さない */
const NOTE_SVG = [
  '<svg viewBox="0 0 20 28"><path d="M13 3v17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M13 3c3 1.5 5.5 3.5 4.5 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="9" cy="21" rx="4.6" ry="3.5" transform="rotate(-20 9 21)" fill="currentColor"/></svg>',
  '<svg viewBox="0 0 30 28"><path d="M9 21V5l16-3v16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M9 5l16-3v4L9 9z" fill="currentColor"/><ellipse cx="5.5" cy="21.5" rx="4.4" ry="3.3" transform="rotate(-20 5.5 21.5)" fill="currentColor"/><ellipse cx="21.5" cy="18.5" rx="4.4" ry="3.3" transform="rotate(-20 21.5 18.5)" fill="currentColor"/></svg>',
  '<svg viewBox="0 0 20 28"><path d="M13 3v17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="9" cy="21" rx="4.6" ry="3.5" transform="rotate(-20 9 21)" fill="currentColor"/></svg>'
];
function popNote(v){
  if(reduce.matches) return;
  const li = v.closest(".vrec"); if(!li) return;
  const n = document.createElement("i"); n.className = "vnote c" + (Math.random()*3|0); n.setAttribute("aria-hidden","true");
  n.innerHTML = NOTE_SVG[Math.random()*NOTE_SVG.length|0];
  const w = v.offsetWidth, a = (-150 + Math.random()*120) * Math.PI/180;   // 上半分の、ふちのあたりから出す
  n.style.left = (v.offsetLeft + w/2 + Math.cos(a)*w*.42) + "px"; n.style.top = (v.offsetTop + w/2 + Math.sin(a)*w*.42) + "px";
  n.style.setProperty("--dx", (Math.cos(a)*w*.35 + (Math.random()-.5)*20).toFixed(0) + "px");
  n.style.setProperty("--dy", (-w*.35 - Math.random()*w*.25).toFixed(0) + "px");
  n.style.setProperty("--r", ((Math.random()-.5)*50).toFixed(0) + "deg");
  n.style.setProperty("--s", (.75 + Math.random()*.5).toFixed(2));
  li.appendChild(n); n.addEventListener("animationend", () => n.remove());
}
setInterval(() => { if(document.hidden) return; document.querySelectorAll(".vrec .vinyl.spin:not(.grab)").forEach(v => { const r = v.getBoundingClientRect(); if(r.bottom > 0 && r.top < innerHeight) popNote(v); }); }, 650);

/* Step 2：レコードを指やマウスでつかんで回せる（スクラッチ）。少しだけ動かしたときは「押した」として再生、回したときは再生しない。
   離すと勢いで少し回り続けて止まる。回っている（再生中の）レコードは、つかんでいるあいだ自動の回転を止める */
document.querySelectorAll(".vrec .vinyl").forEach(v => {
  const pp = v.querySelector(".vpp"); let rot = 0, last = 0, lastT = 0, vel = 0, drag = null, moved = false, raf = 0;
  const setRot = d => { rot = d; v.style.rotate = rot + "deg"; if(pp) pp.style.rotate = (-rot) + "deg"; };
  const ang = e => { const r = v.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height/2), e.clientX - (r.left + r.width/2)) * 180 / Math.PI; };
  v.addEventListener("pointerdown", e => { if(e.button > 0) return; cancelAnimationFrame(raf); drag = e.pointerId; moved = false; last = ang(e); lastT = performance.now(); vel = 0;
    v.setPointerCapture(e.pointerId); v.classList.add("grab"); });
  v.addEventListener("pointermove", e => { if(drag !== e.pointerId) return;
    let a = ang(e), d = a - last; if(d > 180) d -= 360; if(d < -180) d += 360;
    if(!moved && Math.abs(d) < 4) return; moved = true;
    const t = performance.now(); vel = d / Math.max(8, t - lastT); last = a; lastT = t; setRot(rot + d);
    if(t - (v._np||0) > 160 && Math.abs(d) > 3){ v._np = t; popNote(v); } });   // 回しているあいだも ♪ が飛ぶ
  const end = e => { if(drag !== e.pointerId) return; drag = null; v.classList.remove("grab");
    if(moved){ v.dataset.dragged = "1"; setTimeout(() => delete v.dataset.dragged, 50);
      if(!reduce.matches){ let w = vel * 16; const step = () => { w *= .94; if(Math.abs(w) < .2) return; setRot(rot + w); raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); } } };
  v.addEventListener("pointerup", end); v.addEventListener("pointercancel", end);
  /* 2026-11-05：スマホでレコードをさわっているあいだは、ページがスクロールしないように（iPhone の Safari 対策で touchmove も止める・北川くん） */
  v.addEventListener("touchmove", e => { if(e.cancelable) e.preventDefault(); }, {passive:false});
});
document.querySelectorAll(".vinyl").forEach(v => v.addEventListener("click", e => { if(v.dataset.dragged){ e.preventDefault(); return; }
  const id = v.dataset.rtrack;
  if(id){ const art = arts.find(x => x.dataset.track===id); if(art) art.click(); else { v.dataset.track = id; loadApi(); press(v); } return; }
  const on = !v.classList.contains("spin"); v.classList.toggle("spin", on); v.setAttribute("aria-pressed", on);
}));
/* 横スクロールの点（すぐ後ろの「横にスワイプ」と連動） */
document.querySelectorAll(".hs").forEach(el => {
  const sw = el.nextElementSibling; if(!sw || !sw.classList.contains("swipe")) return;
  const dots = sw.querySelectorAll(".dots i");
  const upd = () => { const w = el.scrollWidth - el.clientWidth; const i = w>0 ? Math.round(el.scrollLeft/w*(dots.length-1)) : 0; dots.forEach((d,j)=>d.classList.toggle("on",i===j)); };
  el.addEventListener("scroll", upd, {passive:true}); upd();
});
/* 料金はスマホでは「人気No.1」（月4回）が見える位置から */
const plansEl = document.getElementById("plans"), rec = plansEl && plansEl.querySelector(".rec");
if(rec && matchMedia("(max-width:820px)").matches) plansEl.scrollLeft = rec.offsetLeft - (plansEl.clientWidth - rec.offsetWidth) / 2;   // 人気No.1 を真ん中に

/* アコーディオンの開閉を、高さがスッと伸び縮みするように */
const reduce = matchMedia("(prefers-reduced-motion:reduce)");
document.querySelectorAll("details").forEach(d => {
  const s = d.querySelector(":scope > summary"); if(!s) return;
  s.addEventListener("click", e => {
    if(reduce.matches || d.classList.contains("filtered")) return;
    e.preventDefault();
    if(d._a){ d._a.cancel(); }
    const start = d.offsetHeight, opening = !d.open;
    if(opening) d.open = true;
    const end = opening ? d.scrollHeight + (d.offsetHeight - d.clientHeight) : s.offsetHeight + (d.offsetHeight - d.clientHeight);
    d.style.overflow = "hidden";
    d._a = d.animate({height:[start+"px", end+"px"]}, {duration:280, easing:"cubic-bezier(.2,.7,.2,1)"});
    d.classList.toggle("closing", !opening);
    d._a.onfinish = () => { d._a = null; d.style.overflow = ""; d.classList.remove("closing"); if(!opening) d.open = false; };
    d._a.oncancel = () => { d._a = null; d.style.overflow = ""; d.classList.remove("closing"); };
  });
});
/* PCでは アコーディオンを開いた状態にする（スマホだけ たためる） */
const mq = matchMedia("(min-width:821px)");
function syncAcc(){ document.querySelectorAll("details.pc-open").forEach(d => { if(mq.matches) d.open = true; }); }
syncAcc(); mq.addEventListener("change", syncAcc);

/* ヘッダー・現在地・下のボタン */
const hd = document.getElementById("hd"), dock = document.getElementById("dock"), navA = [...document.querySelectorAll("#nav a")];
let inContact = false; const heroEl = document.getElementById("top");
const onScroll = () => { hd.classList.toggle("solid", scrollY > 40); dock.classList.toggle("hide", inContact || scrollY < heroEl.offsetHeight * .7); };
addEventListener("scroll", onScroll, {passive:true}); onScroll();
if("IntersectionObserver" in window){
  const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ const id = e.target.id; navA.forEach(a => a.classList.toggle("on", a.getAttribute("href")==="#"+id));
    /* 下のボタン（トップ）：ふだんは「お仕事依頼」が左、レッスンのところでは「ギターレッスン」が左（2026-11-04 北川くん） */
    if(dock.classList.contains("les") !== (id==="lesson")){ dock.classList.toggle("les", id==="lesson"); dock.classList.remove("swap"); void dock.offsetWidth; dock.classList.add("swap"); } } }), {rootMargin:"-45% 0px -50% 0px"});
  document.querySelectorAll("#main > section").forEach(s => io.observe(s));
  const ct = new IntersectionObserver(es => es.forEach(e => { inContact = e.isIntersecting; onScroll(); }), {threshold:.08});
  const ctEl = document.getElementById("contact"); if(ctEl) ct.observe(ctEl);
  const show = t => { t.classList.add("in"); if(t.classList.contains("rv")) setTimeout(() => { t.style.transitionDelay = ""; t.classList.add("settled"); }, 1200); };
  const rv = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ const t = e.target; rv.unobserve(t); [t].concat(t._rv || []).forEach(show); } }), {rootMargin:"0px 0px -8% 0px"});
  /* 横に並んだカードの列（料金・はじめるまで・生徒さんの声など）は、列が画面に入ったら全部いっしょに出す
     （1枚ずつだと、横の見えていないカードが下にずれたまま残り、スワイプしたときに縦に動いて見えるため）2026-10-27 */
  const rowOf = c => c.closest(".hs, .feat, .shelf");
  document.querySelectorAll(".reveal").forEach(x => rv.observe(x));
  /* できることのカードは、画面に入った順に1枚ずつ出る（同時に入ったときは少しずつずらす） */
  document.querySelectorAll("#main .card").forEach(c => { const i = [...c.parentElement.children].indexOf(c); c.classList.add("rv");
    const ms = c.classList.contains("sk3") ? i*180 : c.closest("#lesson") ? (i%6)*130 : (i%6)*70; c.style.transitionDelay = `${ms}ms`; if(c.classList.contains("sk3")) c.style.setProperty("--cd", ms+"ms");
    const row = rowOf(c); if(row){ if(!row._rv){ row._rv = []; rv.observe(row); } row._rv.push(c); } else rv.observe(c); });
} else document.querySelectorAll(".reveal").forEach(x => x.classList.add("in"));

/* Profile の3枚のイラスト：触る（マウスを乗せる・指で触る）と少し動く */
document.querySelectorAll(".sk3").forEach(c => {
  const play = () => { if(reduce.matches || c.classList.contains("play")) return; c.classList.add("play"); setTimeout(() => c.classList.remove("play"), 1400); };
  c.addEventListener("pointerenter", play); c.addEventListener("touchstart", play, {passive:true});
});

/* 五線譜リボン（2026-10-28 北川くん）
   ・五線は揺らさない（止まった形のまま）
   ・音符はずっと五線のカーブに乗って流れる（10/27 より前と同じ）
   ・音符を触る（マウスを乗せる・指で触る）と、その音符だけ軽くはねる
   ・画面に入っていないときはループを止める。「視差効果を減らす」の人には動かさない */
document.querySelectorAll(".ribbon.wave").forEach(r => {
  const R1 = n => Math.round(n*10)/10;
  const S = [...r.querySelectorAll("svg.staffs")].map(sv => {
    const RW = +sv.dataset.rw, rev = sv.dataset.rev === "1";
    const layers = [...sv.querySelectorAll(".st-layer")].map(g => { const [c,a,k,ph] = g.dataset.f.split(",").map(Number);
      return { front: g.classList.contains("st-front"), c, a, k, ph, dur: +g.dataset.dur,
        notes: [...g.querySelectorAll(".nt")].map(el => ({ el, x: 0, y: 0, kick: -9 })) }; });
    return { sv, RW, rev, layers };
  });
  const fy = (L, x) => L.c + L.a * Math.sin(L.k*x + L.ph), fd = (L, x) => L.a * L.k * Math.cos(L.k*x + L.ph);
  /* はねる動き：さわってから約0.8秒。上へポンと上がって、少し左右にゆれて戻る */
  const HOP = { h: 13, rot: 12, tau: .22, len: .9 };
  function drawNotes(st, L, t){
    const n = L.notes.length, span = st.RW + 320;
    L.notes.forEach((N, i) => { const u = ((t / L.dur) + i / n) % 1, x = st.rev ? st.RW + 160 - span*u : -160 + span*u;
      let y = fy(L, x), a = Math.atan(fd(L, x)) * 57.2958;
      const k = t - N.kick;
      if(k >= 0 && k < HOP.len){ const e = Math.exp(-k / HOP.tau);
        y -= HOP.h * e * Math.abs(Math.sin(k * Math.PI / .32));
        a += HOP.rot * e * Math.sin(k * Math.PI * 2 / .36); }
      N.x = x; N.y = y;
      N.el.setAttribute("transform", `translate(${R1(x)} ${R1(y)}) rotate(${R1(a)})`); });
  }
  let seen = false, raf = 0;
  const t0 = performance.now(), now = () => (performance.now() - t0) / 1000;
  const live = st => st.sv.getClientRects().length > 0;
  function frame(){
    raf = 0; if(!seen || reduce.matches) return;
    const t = now();
    S.forEach(st => { if(live(st)) st.layers.forEach(L => drawNotes(st, L, t)); });
    raf = requestAnimationFrame(frame);
  }
  const run = () => { if(!raf && seen && !reduce.matches) raf = requestAnimationFrame(frame); };
  /* 触ったところに近い音符を、はねさせる（五線の中の位置で比べる） */
  function poke(st, e){
    if(reduce.matches) return;
    const m = st.sv.getScreenCTM(); if(!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), t = now();
    st.layers.forEach(L => L.notes.forEach(N => {
      if(t - N.kick > .5 && Math.hypot(N.x - p.x, (N.y - p.y) * .8) < (L.front ? 52 : 40)) N.kick = t; }));
  }
  S.forEach(st => { const h = st.sv.querySelector(".hit"); if(!h) return;
    let lastMove = 0;
    h.addEventListener("pointermove", e => { if(e.pointerType !== "mouse") return; const t = performance.now(); if(t - lastMove < 50) return; lastMove = t; poke(st, e); });
    h.addEventListener("pointerdown", e => poke(st, e)); });
  if("IntersectionObserver" in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; run(); }, {rootMargin:"100px 0px"}).observe(r); else { seen = true; run(); }
  reduce.addEventListener("change", run);
});

/* お仕事のご依頼「進め方」：1つずつ順番に出す（同時に画面に入ったときは 0.18秒ずつずらす） */
const sts = [...document.querySelectorAll(".steps .st")];
if(sts.length && "IntersectionObserver" in window && !reduce.matches){
  let q = 0, t0 = 0;
  const io3 = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach(e => { const now = performance.now(); if(now - t0 > 400) q = 0; t0 = now;
    const el = e.target; setTimeout(() => el.classList.add("in"), (q++) * 180); io3.unobserve(el); }), {rootMargin:"0px 0px -12% 0px"});
  sts.forEach(x => io3.observe(x));
} else sts.forEach(x => x.classList.add("in"));

/* B5：料金カードを触ると、キラッと光る */
document.querySelectorAll(".glint").forEach(g => { const c = g.parentElement;
  const go = () => { if(reduce.matches || c.classList.contains("shine")) return; c.classList.add("shine"); };
  c.addEventListener("pointerenter", go); c.addEventListener("touchstart", go, {passive:true});
  g.addEventListener("animationend", () => c.classList.remove("shine"));
});
/* B6：年表。画面の真ん中に来た年の行に印をつける（スクロールの位置で反応。PC もスマホも同じ） */
const tl = document.querySelector(".tl");
if(tl && "IntersectionObserver" in window){
  const rows = [...tl.querySelectorAll(".tly")];
  const setLive = () => tl.classList.toggle("live", !reduce.matches);
  setLive(); reduce.addEventListener("change", setLive);
  const io2 = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting) rows.forEach(r => r.classList.toggle("now", r===e.target)); }), {rootMargin:"-45% 0px -45% 0px"});
  rows.forEach(r => io2.observe(r));
}

/* 背景の真空管：スクロールに合わせて少しだけずらす（奥行き） */
const pbgs = [...document.querySelectorAll(".pbg i")];
/* スマホ（指で触る画面）は CSS だけで動かす（JS で毎回ずらすと iPhone でカクつくため） */
const touchBg = matchMedia("(max-width:820px), (pointer:coarse)");
if(pbgs.length && !reduce.matches){
  let tick = false;
  const par = () => { tick = false; const vh = innerHeight;
    if(touchBg.matches){ pbgs.forEach(i => i.style.removeProperty("--py")); return; }
    pbgs.forEach(i => { const r = i.parentElement.getBoundingClientRect(); if(r.bottom < -200 || r.top > vh + 200) return;
      i.style.setProperty("--py", ((r.top + r.height/2 - vh/2) * -0.18).toFixed(1) + "px"); }); };
  addEventListener("scroll", () => { if(!tick){ tick = true; requestAnimationFrame(par); } }, {passive:true}); par();
}

/* 動画：押したときだけ YouTube を読み込む（ページを軽く・勝手に通信しない） */
document.querySelectorAll(".pv-frame[data-yt]").forEach(b => b.addEventListener("click", () => {
  const f = document.createElement("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`;
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.title = b.getAttribute("aria-label");
  b.replaceChildren(f); b.style.cursor = "default";
}, {once:true}));
/* 予約カレンダー：その場で開く（Googleカレンダーの予約ページ） */
const bk = document.getElementById("bk");
if(bk){
  const fr = bk.querySelector("iframe");
  const closeBk = () => { bk.hidden = true; document.body.style.overflow = ""; };
  document.addEventListener("click", e => {
    if(e.target.closest("[data-book]")){ closeMenu(); if(!fr.src) fr.src = fr.dataset.src; bk.hidden = false; document.body.style.overflow = "hidden"; bk.querySelector(".x").focus(); }
    else if(e.target.closest("[data-book-close]") || e.target === bk) closeBk();
  });
  document.addEventListener("keydown", e => { if(e.key === "Escape" && !bk.hidden) closeBk(); });
}

/* フォーム：Apps Script（予約と同じ）へ送る。api が空なら Googleフォームへ */
const from = (new URLSearchParams(location.search).get("from")||"").toLowerCase();
if(document.getElementById("form")){
document.getElementById("f_from").value = ({ig:"Instagram",x:"X",yt:"YouTube",tt:"TikTok",sp:"Spotify"})[from] || "";
/* 2026-11-24：「楽曲提供」を選んだときだけ Plick Pluck の案内を出す */
const SONG_JOB = "作曲・編曲・作詞（楽曲提供）", agBox = document.getElementById("f_agency");
const agSync = () => { if(agBox) agBox.hidden = !document.querySelector(`input[name="f_job"][value="${SONG_JOB}"]:checked`); };
document.querySelectorAll('input[name="f_job"]').forEach(x => x.addEventListener("change", agSync));
document.getElementById("form").addEventListener("submit", e => {
  e.preventDefault(); let ok = true, first = null;
  const check = (id, test, msg) => { const el = document.getElementById(id), er = el.closest("div,fieldset").querySelector(".err"); const bad = !test(el.value.trim());
    er.hidden = !bad; er.textContent = bad ? msg : ""; el.setAttribute("aria-invalid", bad); if(bad){ ok = false; first = first || el; } };
  check("f_name", v => v, "お名前を入れてください");
  check("f_mail", v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "メールアドレスの形を確かめてください（例：name@example.com）");
  check("f_kind", v => v, "ご用件を選んでください");
  const kind = kindEl.value;
  if(kind==="レッスン") check("f_plan", v => v, "希望プランを選んでください");
  if(kind==="お仕事"){ const wb = document.getElementById("f_whoBox"), we = wb.querySelector(".err"), nw = !whoVal();
    we.hidden = !nw; we.textContent = nw ? "ご依頼主を選んでください" : ""; if(nw){ ok = false; first = first || wb.querySelector("input"); }
    if(whoVal()==="会社・団体") check("f_company", v => v, "会社名・団体名を入れてください"); }
  if(kind==="お仕事"){ const box = document.getElementById("f_jobs"), er = box.querySelector(".err"), none = !box.querySelector("input:checked");
    const js = [...box.querySelectorAll("input:checked")].map(x => x.value), onlySong = js.length > 0 && js.every(x => x === SONG_JOB);
    const msgE = none ? "ご依頼の内容を1つ以上選んでください" : onlySong ? "楽曲提供のご依頼は、Plick Pluck へご連絡ください（上の案内をご覧ください）" : "";
    er.hidden = !msgE; er.textContent = msgE; if(msgE){ ok = false; first = first || box.querySelector("input"); } }
  if(kind!=="レッスン" && kind!=="お仕事") check("f_msg", v => v, "メッセージを入れてください");
  if(!ok){ (first.type==="hidden" ? document.querySelector('input[name="kind"]') : first).focus(); return; }
  const F = CFG.form, v = id => document.getElementById(id).value.trim(), btn = document.getElementById("send");
  /* 追加の項目は「メッセージ」の頭にまとめて送る（Googleフォームの設定はそのまま） */
  const sel = n => [...document.querySelectorAll(`input[name="${n}"]:checked`)].map(x => x.value).join("、");
  const extra = kind==="レッスン" ? [["希望プラン",v("f_plan")],["ギター歴",v("f_level")],["受ける場所",sel("f_place")],["希望の曜日・時間",v("f_when")]]
    : kind==="お仕事" ? [["ご依頼主",whoVal()],["会社名・団体名",whoVal()==="会社・団体" ? v("f_company") : ""],["ご依頼の内容",sel("f_job")],["使い道",v("f_use")],["ご予算",v("f_budget")],["納期",v("f_due")],["参考音源",v("f_ref")]] : [];
  const head = extra.filter(x => x[1]).map(x => `【${x[0]}】${x[1]}`).join("\n");
  const msg = [head, v("f_msg")].filter(Boolean).join("\n\n");
  const sub = (kind==="レッスンのご質問" ? "レッスンのご質問" : kind==="レッスン" ? `レッスンの申し込み（${v("f_plan")}）` : kind==="お仕事" ? `お仕事のご相談（${sel("f_job")}）` : `お問い合わせ（${kind}）`);
  btn.disabled = true; btn.textContent = "送信中…"; document.getElementById("sendErr").hidden = true;
  /* 送ったあとは、同じ内容を2回送らないよう止める。続けて別の内容を送るときは「別の内容を送る」（2026-11-04 北川くん） */
  const ok_ = () => { const fm = document.getElementById("form"); fm.querySelectorAll("input,textarea,button,select").forEach(x => x.disabled = true); btn.textContent = "送信しました"; const dn = document.getElementById("done"); dn.hidden = false;
    const ag = dn.querySelector(".again"); if(ag) ag.disabled = false;
    if(!ag){ const a = document.createElement("button"); a.type = "button"; a.className = "btn line sm again"; a.textContent = "別の内容を送る"; dn.append(a);
      a.addEventListener("click", () => { const keep = {k: kindEl.value, n: v("f_name"), m: v("f_mail")}; fm.querySelectorAll("input,textarea,button,select").forEach(x => x.disabled = false);
        ["f_msg","f_company","f_use","f_due","f_ref","f_when","f_budget"].forEach(id => { const el = document.getElementById(id); if(el) el.value = ""; });
        fm.querySelectorAll('input[name="f_job"],input[name="f_place"]').forEach(x => x.checked = false); agSync();
        document.getElementById("f_name").value = keep.n; document.getElementById("f_mail").value = keep.m; setKind(keep.k);
        btn.textContent = "この内容で送る"; dn.hidden = true; fm.scrollIntoView({behavior:"smooth", block:"start"}); }); }
    if(window.gtag) gtag("event", "contact_sent", {kind}); };
  const ng_ = () => { btn.disabled = false; btn.textContent = "この内容で送る"; document.getElementById("sendErr").hidden = false; };
  if(CFG.api){
    /* 2026-10-28：予約と同じ Apps Script に送る。届いたかを確かめ、相手に確認のメールが自動で届く（Content-Type は付けない） */
    fetch(CFG.api, {method:"POST", body: JSON.stringify({a:"contact", kind:v("f_kind"), name:v("f_name"), email:v("f_mail"), subject:sub, message:msg, from:v("f_from")})})
      .then(r => r.json()).then(j => j && j.ok ? ok_() : ng_()).catch(ng_);
  } else {
    /* 予備：Googleフォームへ（届いたかは分からない） */
    const body = new URLSearchParams({[F.kind]:v("f_kind"),[F.name]:v("f_name"),[F.email]:v("f_mail"),[F.subject]:sub,[F.message]:msg,[F.from]:v("f_from")});
    fetch(F.action, {method:"POST", mode:"no-cors", body}).then(ok_).catch(ng_);
  }
});
}
})();

/* 曲の横並び：PC の矢印ボタンで1曲ずつ送る */
document.querySelectorAll("[data-rail]").forEach(b => b.addEventListener("click", () => {
  const el = document.getElementById("feat"); if(!el) return;
  const card = el.querySelector(".song"); const step = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap||0) : el.clientWidth*.8;
  el.scrollBy({left: step * Number(b.dataset.rail), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"});
}));

/* 2026-11-12：CAREER の年表。スマホは各年の1つめと大きな仕事だけ出して、残りは「すべて見る」（北川くん） */
document.querySelectorAll(".tl-more").forEach(btn => btn.addEventListener("click", () => {
  const tl = document.querySelector("#career .tl"), open = !tl.classList.contains("all");
  /* 2026-11-12 北川くん：閉じたときに下の WORKS まで飛んでいたので、ボタンが指の下に残るように画面を合わせる */
  const top0 = btn.getBoundingClientRect().top;
  tl.classList.toggle("all", open); btn.setAttribute("aria-expanded", open);
  if(!open){ window.scrollBy({top: btn.getBoundingClientRect().top - top0, behavior:"instant"}); }
}));

/* B4：トップの写真が、スクロールに合わせて少しだけ沈む（1画面ぶんスクロールで 9% 下・1.06倍）。
   2026-11-25：CSS のスクロール連動をやめて、ここで動かす（iPhone のフルページのスクショで写真が黒くならないように）。
   写真より下を見ているあいだは値が変わらないので、書きかえない。「視差効果を減らす」の人は動かさない */
(() => {
  const pic = document.querySelector(".hero picture");
  if(!pic || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  let last = -1, tick = false;
  const set = () => {
    tick = false;
    const p = Math.round(Math.min(1, Math.max(0, scrollY / innerHeight)) * 1000) / 1000;
    if(p === last) return;
    last = p;
    pic.style.transform = p ? `translate3d(0,${(9 * p).toFixed(2)}%,0) scale(${(1 + .06 * p).toFixed(4)})` : "";
  };
  addEventListener("scroll", () => { if(!tick){ tick = true; requestAnimationFrame(set); } }, {passive:true});
  addEventListener("resize", set, {passive:true});
  set();
})();

/* 2026-12-03：レッスンのページに「いちばん早い体験」の日時を出す（予約の裏側の空き枠から）。押すとその日時を選んだ状態で予約ページへ。読めないときは何も出さない */
(function(){
  const nx = document.querySelector("[data-next]"), bk = document.querySelectorAll("[data-next-b]"), hb = document.querySelector("[data-next-h]"), cf = document.getElementById("cfg");
  if(!(nx || hb || bk.length) || !cf) return;
  const CFG = JSON.parse(cf.textContent); if(!CFG.api) return;
  fetch(CFG.api + "?a=slots", {cache:"no-store"}).then(r => r.json()).then(r => {
    if(!r || !r.ok || !Array.isArray(r.slots)) return;
    const c = r.slots.filter(s => s.st || s.on !== 0).sort((a, b) => a.s - b.s)[0]; if(!c) return;
    const m = c.st ? "studio" : "online", d = new Date(c.s + 9 * 3600e3);
    const md = `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${"日月火水木金土"[d.getUTCDay()]}）`, hm = `${d.getUTCHours()}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
    const href = `yoyaku.html?t=${c.s}&m=${m}`;
    if(nx){ nx.querySelector(".nx-t").textContent = `${md} ${hm}〜`; nx.querySelector(".nx-m").textContent = m === "studio" ? "対面" : "オンライン"; nx.href = href; nx.hidden = false;
      nx.addEventListener("click", () => { if(window.gtag) gtag("event", "next_slot_click"); }); }
    /* 2026-12-04：1つにまとめた予約ボタンの中に日時を出す。予約ページのボタンはその日時を選んだ状態へ、LINE のボタンは行き先そのまま */
    bk.forEach(b => { const s = b.querySelector("[data-next-s]"); if(!s) return;
      s.textContent = `最短 ${md} ${hm}〜・${m === "studio" ? "対面" : "オンライン"}`; s.hidden = false;
      if(!b.hasAttribute("data-line")) b.href = href;
      b.addEventListener("click", () => { if(window.gtag) gtag("event", "next_slot_click"); }); });
    if(hb){ hb.innerHTML = `体験を予約<small class="nx-h">最短 ${md}</small>`; hb.href = href; }   /* 上のバーは幅が少ないので「体験を予約」に短くする */
  }).catch(() => {});
})();
