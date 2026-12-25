"use strict";
/* ================== Gezinme ================== */
const IC = {
  merkez: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z", video: "M4 5h16v14H4zM10 9l5 3-5 3z", iddia: "M4 5h16v11H9l-5 4z", kaynak: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7",
  varlik: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0", zaman: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", karsi: "M8 4v16M16 4v16M3 9h5M16 15h5M3 15h5M16 9h5",
  grafik: "M6 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7.5 6.5l9 1M7 7l4 10M17 9l-4 8", defter: "M5 3h13v18H5zM9 3v18M12 8h3M12 12h3",
  kuyruk: "M4 6h16M4 12h16M4 18h10", kitap: "M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z", rapor: "M12 3v12M7 10l5 5 5-5M4 21h16", ayar: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4"
};
Object.assign(IC, { ara: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3", arti: "M12 5v14M5 12h14", ok: "M5 12h14M13 6l6 6-6 6", kisi: IC.varlik, olay: "M5 21V4M5 4h12l-2 4 2 4H5",
  kavram: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5", yer: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", hipotez: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8",
  merak: "M4 20V11a8 8 0 0 1 16 0v9zM4 20h16M12 7.5l1.2 2.6 2.8.4-2 2 .5 2.8-2.5-1.4-2.5 1.4.5-2.8-2-2 2.8-.4z", yildiz: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z", menu: "M4 6h16M4 12h16M4 18h16", tema: "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" });
const icon = k => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k]}"/></svg>`;
const NAV = [["", "Araştırma Merkezi", "merkez", "m"], ["videolar", "Videolar", "video", "v", ["video"]], ["iddialar", "İddialar", "iddia", "i", ["iddia"]], ["kaynaklar", "Kanıtlar ve Kaynaklar", "kaynak", "k", ["kaynak"]], ["varliklar", "Kişiler ve Varlıklar", "varlik", "p", ["varlik"]], ["zaman", "Olaylar ve Zaman Çizelgesi", "zaman", "z"], ["karsilastir", "Çapraz Karşılaştırma", "karsi", "c"], ["grafik", "Bilgi Grafiği", "grafik", "b"], ["defter", "Araştırma Defteri", "defter", "d"], ["kuyruk", "Araştırma Kuyruğu", "kuyruk", "q"], ["kitaplik", "Kitaplık", "kitap", "l"], ["merak", "Merak Dolabı", "merak", "x"], ["rapor", "Raporlar ve Dışa Aktarma", "rapor", "r"], ["ayarlar", "Ayarlar", "ayar", "a"]];
/* Sol menü: 6 bölüm. Rotalar ve kısayollar NAV'dan gelir; burada yalnız gruplama ve alt bağlantılar var. */
const NAV_GROUPS = [["genel", "Genel bakış", [""]], ["arastirma", "Araştırma", ["iddialar", "karsilastir", "defter", "kuyruk"]], ["kanit", "Kanıt ve kaynaklar", ["kaynaklar", "videolar"]], ["ag", "Bilgi ağı", ["varliklar", "zaman", "grafik"]], ["kutuphane", "Kütüphane", ["merak", "kitaplik"]], ["yonetim", "Raporlar ve yönetim", ["rapor", "ayarlar"]]];
/* Telefonda alttaki çubuk: en sık kullanılan dört ekran + tüm menü */
const NAV_MOBILE = [["", "Merkez"], ["iddialar", "İddialar"], ["varliklar", "Konular"], ["merak", "Merak"]];
const NAV_SUB = { iddialar: [["iddialar?dosya=1", "Araştırma dosyaları"], ["iddialar?st=cel", "Çelişkili iddialar"]], karsilastir: [["karsilastir?tab=kume", "Onaylı kümeler"], ["karsilastir?tab=celiski", "Videolar arası çelişkiler"]], defter: [["defter?tab=not", "Notlar"], ["defter?tab=hipotez", "Hipotezler"], ["defter?tab=soru", "Sorular"]], kuyruk: [["kuyruk?tab=oto", "Otomatik öneriler"], ["kuyruk?tab=kontrol", "Kontrol maddeleri"]], kaynaklar: [["kaynaklar?tab=kanit", "Kanıtlar"], ["kaynaklar?tab=rehber", "Güvenilirlik rehberi"]], varliklar: [["varliklar?tab=Kişi", "Kişiler"], ["varliklar?tab=Yer", "Yerler"], ["varliklar?tab=Kavram", "Kavramlar"], ["varliklar?tab=Olay", "Olaylar"]], merak: [["merak?tab=kopru", "Zaman Köprüsü"], ["merak?tab=arsiv", "Arşivinden"]], rapor: [["rapor?tab=kayitli", "Kayıtlı raporlar"], ["rapor?tab=yedek", "Yedekleme ve geri yükleme"], ["rapor?tab=gecmis", "İşlem geçmişi"]] };
function navClosed() { try { return new Set(JSON.parse(localStorage.getItem("iby_nav") || "[]")); } catch (e) { return new Set(); } }
ACT["nav-group"] = el => { const c = navClosed(), g = el.dataset.g; c.has(g) ? c.delete(g) : c.add(g); localStorage.setItem("iby_nav", JSON.stringify([...c])); renderSide(parseHash().path); };
function parseHash() { const h = location.hash.slice(2) || ""; const i = h.indexOf("?"); return { path: i < 0 ? h : h.slice(0, i), q: new URLSearchParams(i < 0 ? "" : h.slice(i + 1)) }; }
function qhref(path, q, patch) { const p = new URLSearchParams(q); for (const [k, v] of Object.entries(patch)) (v === "" || v == null) ? p.delete(k) : p.set(k, v); const s = p.toString(); return "#/" + path + (s ? "?" + s : ""); }
function setTheme(t) { document.documentElement.dataset.theme = t; localStorage.setItem("iby_tema", t); if ($("#gcv")) graphDraw(); else if (store.mode && DB.notes.length) render(true); }
const isMobile = () => matchMedia("(max-width:760px)").matches;
function toggleSide() { if (isMobile()) { document.body.classList.toggle("side-open"); return; } const c = document.body.classList.toggle("side-min"); localStorage.setItem("iby_kenar", c ? "1" : ""); }
function navCount(k) { return { videolar: DB.notes.length, iddialar: DB.claims.length, kaynaklar: DB.sources.size, varliklar: DB.ents.size, defter: DB.defter.size, kuyruk: DB.queue.filter(x => !x.done).length, kitaplik: DB.books.length, merak: allCuriosities().length }[k]; }
function renderSide(path) {
  const root = path.split("/")[0], byPath = new Map(NAV.map(n => [n[0], n])), closed = navClosed(), full = location.hash.slice(2);
  const isOn = ([p, , , , alt]) => root === p || (alt && alt.includes(root));
  const item = n => { const [p, label, ic, key] = n, cnt = navCount(p), on = isOn(n), sub = on && NAV_SUB[p];
    return `<a class="item ${on ? "on" : ""}" href="#/${p}" title="${label} (g ${key})" ${on ? 'aria-current="page"' : ""}>${icon(ic)}<span class="lb">${label}</span>${cnt ? `<span class="count">${Number(cnt).toLocaleString("tr-TR")}</span>` : ""}</a>${sub ? `<div class="navsub">${sub.map(([h, l]) => `<a href="#/${h}" class="${decodeURIComponent(full) === h ? "on" : ""}">${l}</a>`).join("")}</div>` : ""}`; };
  const state = store.sandbox ? "Deneme alanı · gerçek notlar değişmez" : store.mode === "fs" ? "Yerel klasör · düzenlenebilir" : store.mode === "web" ? "Çevrim içi · salt okunur" : "Salt okunur";
  $("#side").innerHTML = `<a class="brand" href="#/" title="Araştırma Merkezi"><span class="logo">İBY</span><span class="bt">Araştırma Kütüphanesi<small>analiz ve keşif çalışma alanı</small></span></a>
    <nav class="navscroll" aria-label="Bölümler">${NAV_GROUPS.map(([g, title, paths]) => { const items = paths.map(p => byPath.get(p)).filter(Boolean), active = items.some(isOn), shut = closed.has(g) && !active;
      return `<section class="navsec ${shut ? "shut" : ""} ${active ? "act" : ""}"><button class="navg" data-act="nav-group" data-g="${g}" aria-expanded="${!shut}"><span>${title}</span><i></i></button><div class="navitems">${items.map(item).join("")}</div></section>`; }).join("")}</nav>
    <div class="conn" title="${state}"><span class="dotc ${store.canEdit ? "ok" : ""}"></span><span class="lb">${state}</span></div>`;
  $("#mob").innerHTML = NAV_MOBILE.map(([p, label]) => { const n = byPath.get(p); return `<a href="#/${p}" class="${isOn(n) ? "on" : ""}" ${isOn(n) ? 'aria-current="page"' : ""}>${icon(n[2])}<span>${label}</span></a>`; }).join("") + `<button data-act="side-toggle">${icon("menu")}<span>Menü</span></button>`;
}
function renderTop() {
  if ($("#top").dataset.ready) return; $("#top").dataset.ready = "1";
  $("#top").innerHTML = `<button class="iconbtn" data-act="side-toggle" title="Kenar çubuğu ( [ )" aria-label="Kenar çubuğunu aç ya da kapat">${icon("menu")}</button>
    <div class="gs"><input id="gs" placeholder="${isMobile() ? "Her yerde ara…" : "Her yerde ara…  (Ctrl K)"}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="gsr" aria-label="Her yerde ara"><div id="gsr"></div></div>
    <span class="top-end"><button class="iconbtn" data-act="theme-flip" title="Koyu / açık tema ( t )" aria-label="Temayı değiştir">${icon("tema")}</button><a class="iconbtn" href="#/ayarlar" title="Ayarlar" aria-label="Ayarlar">${icon("ayar")}</a></span>`;
}
ACT["theme-flip"] = () => setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");

/* ================== Akıllı arama (tek dizin; ileride başka sağlayıcı eklenebilir) ================== */
function searchIndex() {
  if (DB._search) return DB._search; const ix = []; const add = (type, label, sub, route, extra = "") => ix.push({ type, label, sub, route, h: fold(label + " " + sub + " " + extra) });
  for (const [p, label, , key] of NAV) add("Sayfa", label, `sayfayı aç · g ${key}`, "#/" + p);
  for (const [p, subs] of Object.entries(NAV_SUB)) for (const [h, label] of subs) add("Sayfa", label, NAV.find(n => n[0] === p)[1], "#/" + h);
  for (const n of DB.notes) add("Video", n.title, `${n.kanal || ""} · ${n.claims.length} iddia`, "#/video/" + enc(n.title), n.anlatici.join(" "));
  for (const e of DB.ents.values()) { const p = entProfile(e); add(e.type, e.name, `${e.notes.size} video · ${e.claims.length} iddia`, "#/varlik/" + enc(e.name), p ? (p.aliases || []).join(" ") : ""); }
  for (const s of DB.sources.values()) add("Kaynak", s.ad, `${catName(s.kategori)}${s.yazar ? " · " + s.yazar : ""}`, "#/kaynak/" + s.id, s.url + " " + s.aliases.join(" ") + " " + s.aciklama);
  for (const b of DB.books) add("Kitap", b.title, `${b.author} · ${b.type}`, "#/kitaplik?q=" + enc(b.title), b.context);
  for (const n of DB.defter.values()) add(DEFTER_TUR[n.tur], n.title, `defter · ${n.guncelleme || ""}`, "#/defter/" + n.id, n.body);
  for (const r of DB.reports) add("Rapor", r.title, "kayıtlı rapor", "#/rapor?tab=kayitli&r=" + enc(r.rel));
  for (const c of allCuriosities()) add("Merak", c.title, `${CURIOSITY_KINDS[c.kind].label} · ${c.topic}`, "#/merak?k=" + enc(c.id), c.text + " " + c.related.join(" "));
  for (const c of DB.claims) add("İddia", clip(unlink(c.text), 150), `${whoOf(c)} · ${clip(c.note.title, 50)} [${c.ts}]`, "#/iddia/" + enc(c.key), c.dossier ? c.dossier.baslik + " " + c.dossier.sade : "");
  return DB._search = ix;
}
const searchProviders = [text => { const toks = fold(text).split(/\s+/).filter(Boolean); if (!toks.length) return []; const res = []; for (const it of searchIndex()) { if (!toks.every(t => it.h.includes(t))) continue; const fl = fold(it.label); res.push([(fl.startsWith(toks[0]) ? 4 : 0) + (toks.every(t => fl.includes(t)) ? 3 : 0) + (it.type !== "İddia" ? 1 : 0), it]); } return res.sort((a, b) => b[0] - a[0]).map(x => x[1]); }];
const searchAll = text => searchProviders.flatMap(p => p(text));
/* İki arama kutusu (üst çubuk ve ana ekran) aynı sonuç listesini, aynı klavye davranışıyla kullanır. */
const SEARCH_BOXES = { gs: "gsr", hs: "hsr" };
const activeSearchId = () => { const home = $("#hs"); return home && home.offsetParent ? "hs" : "gs"; };
function focusSearch() { const el = $("#" + activeSearchId()); if (el) { el.focus(); el.select(); } }
function closeSearch() { for (const [input, box] of Object.entries(SEARCH_BOXES)) { $("#" + box)?.classList.remove("open"); $("#" + input)?.setAttribute("aria-expanded", "false"); } }
function drawSearch(input) {
  const box = $("#" + SEARCH_BOXES[input.id]), v = input.value.trim(); if (!box) return;
  if (v.length < 2) { box.innerHTML = ""; closeSearch(); return; }
  const res = searchAll(v), by = new Map(); for (const r of res) (by.get(r.type) || by.set(r.type, []).get(r.type)).push(r);
  box.innerHTML = res.length ? [...by].map(([type, list]) => `<div class="gsg">${type} <span class="cnt">${list.length}</span></div>${list.slice(0, 5).map(r => `<a class="gsi" href="${r.route}"><b>${esc(r.label)}</b><span>${esc(r.sub)}</span></a>`).join("")}`).join("") + `<a class="gsall gsi" href="#/ara?q=${enc(v)}">Tüm sonuçlar (${res.length})</a><div class="gskeys"><kbd>↑</kbd><kbd>↓</kbd> gez <kbd>Enter</kbd> aç <kbd>Esc</kbd> kapat</div>` : `<div class="gsg">Sonuç yok. Daha kısa bir sözcük dene.</div>`;
  box.classList.add("open"); input.setAttribute("aria-expanded", "true");
}
function moveSearch(input, step) {
  const items = $$("#" + SEARCH_BOXES[input.id] + ".open .gsi"); if (!items.length) return;
  const at = items.findIndex(x => x.classList.contains("on")), next = at < 0 ? (step > 0 ? 0 : items.length - 1) : (at + step + items.length) % items.length;
  items.forEach((x, i) => x.classList.toggle("on", i === next)); items[next].scrollIntoView({ block: "nearest" });
}
function submitSearch(input) {
  const picked = $("#" + SEARCH_BOXES[input.id] + ".open .gsi.on"), v = input.value.trim(); if (!picked && !v) return;
  location.hash = picked ? picked.getAttribute("href") : "#/ara?q=" + enc(v); closeSearch(); input.blur();
}
function viewAra(q) {
  const text = q.get("q") || "", tur = q.get("tur") || "", lim = +(q.get("n") || 120); const res = searchAll(text); const types = uniq(res.map(r => r.type)); const list = res.filter(r => !tur || r.type === tur);
  if (!list.length) return pageHead(`Arama: ${text}`, "0 sonuç") + emptyWithCuriosity(`“${esc(text)}” hiçbir kayıtta geçmiyor. Daha kısa bir sözcük ya da başka bir yazım dene.`);
  return pageHead(`Arama: ${text}`, `${res.length} sonuç · Türkçe harf farkları (ı/i, ş/s, ö/o…) yok sayılır`) + `<div class="toolbar"><a class="chip ${tur ? "" : "on"}" href="${qhref("ara", q, { tur: "", n: "" })}">Hepsi ${res.length}</a>${types.map(t => `<a class="chip ${t === tur ? "on" : ""}" href="${qhref("ara", q, { tur: t, n: "" })}">${t} <i>${res.filter(r => r.type === t).length}</i></a>`).join("")}</div>
  <table class="tbl rows">${list.slice(0, lim).map(r => `<tr data-go="${r.route}"><td style="width:90px"><span class="ty">${r.type}</span></td><td><a href="${r.route}"><b>${esc(r.label)}</b></a><div class="muted small">${esc(r.sub)}</div></td></tr>`).join("") || `<tr><td class="empty">Sonuç yok.</td></tr>`}</table>${moreBtn(list.length, lim, "ara", q)}`;
}

/* ================== Giriş ekranları ================== */
function viewWelcome() {
  const fsOK = "showDirectoryPicker" in window;
  return `<div class="welcome"><div class="logo big">İBY</div><h1>Araştırma kütüphanesi</h1>
    <p>Bu sürüm bilgisayarındaki not klasörünü doğrudan okur ve değişiklikleri aynı Markdown dosyalarına yazar (Obsidian ile aynı dosyalar).</p>
    ${fsOK ? `<button class="btn primary big" data-act="pick-root">Not klasörünü seç</button><span id="recon"></span>` : `<p class="warn">Bu tarayıcı klasöre yazmayı desteklemiyor. Düzenleme için Microsoft Edge ya da Google Chrome kullan.</p>`}
    <div><button class="btn" data-act="pick-ro">Yalnız okumak için klasör yükle</button></div>
    <p class="muted small">Seçilecek klasör, içinde <b>10-Kaynaklar</b> olan klasördür:<br><b>C:\\Users\\nurha\\OneDrive\\Beynim\\🔭 400-Arastirma</b><br>Tarayıcı izin sorunca “Dosyaları düzenle”ye izin ver.</p></div>`;
}
ACT["pick-ro"] = () => pickReadOnly();
ACT["reconnect"] = () => reconnect();
function viewLogin() {
  return `<div class="gate"><form class="login" onsubmit="doLogin(event)"><div class="logo big">İBY</div><h1>Araştırma kütüphanesi</h1><div class="muted small">Bu sayfa şifrelidir. İçerik yalnız doğru kullanıcı adı ve parolayla tarayıcında çözülür; parola hiçbir sunucuya gönderilmez.</div>
    ${WEB.err ? `<div class="callout warn">${esc(WEB.err)}</div>` : ""}<label for="lu">Kullanıcı adı</label><input class="inp" id="lu" autocomplete="username" autocapitalize="none" spellcheck="false">
    <label for="lp">Parola</label><input class="inp" id="lp" type="password" autocomplete="current-password">
    <label class="chk"><input type="checkbox" id="lr"> Bu cihazda açık kalsın</label><div class="err" id="lerr"></div><button class="btn primary big" id="lbtn">Aç</button></form>${loginCuriosity()}</div>`;
}

/* ================== Çizim ================== */
let lastPath = null;
function render(keepScroll) {
  const view = $("#view"), main = $("#main");
  if (store.mode === "web" && !WEB.key) { document.body.classList.add("bare"); view.innerHTML = viewLogin(); setTimeout(() => $("#lu")?.focus(), 50); return; }
  if (!store.mode) { document.body.classList.add("bare"); view.innerHTML = viewWelcome(); idb.get("root").then(h => { const el = $("#recon"); if (h && el) el.innerHTML = `<button class="btn big" data-act="reconnect">Son klasörle devam et (${esc(h.name)})</button>`; }); return; }
  document.body.classList.remove("bare"); renderTop();
  const { path, q } = parseHash(); renderSide(path); document.body.classList.toggle("home", path === ""); document.body.classList.toggle("sandbox", !!store.sandbox);
  try { trackView(path); } catch (e) { }
  const y = main.scrollTop, trScroll = $("#tlines")?.scrollTop, prevVid = $("#vidbox")?.dataset.for; let html; const arg = s => dec(path.slice(s.length));
  try {
    if (path === "") html = viewMerkez();
    else if (path === "videolar") html = viewVideolar(q);
    else if (path.startsWith("video/") || path.startsWith("not/")) html = viewVideo(arg(path.startsWith("video/") ? "video/" : "not/"), q);
    else if (path === "iddialar") html = viewIddialar(q);
    else if (path.startsWith("iddia/")) html = viewIddia(arg("iddia/"));
    else if (path === "kaynaklar") html = viewKaynaklar(q);
    else if (path.startsWith("kaynak/")) html = viewKaynak(arg("kaynak/"));
    else if (path === "varliklar") html = viewVarliklar(q);
    else if (path.startsWith("varlik/")) html = viewVarlik(arg("varlik/"));
    else if (path === "zaman") html = viewZaman(q);
    else if (path === "karsilastir") html = viewKarsilastir(q);
    else if (path === "grafik") html = viewGrafik(q);
    else if (path === "defter") html = viewDefter(q);
    else if (path.startsWith("defter/")) html = viewDefterNot(arg("defter/"));
    else if (path === "kuyruk" || path === "kontrol") html = viewKuyruk(path === "kontrol" ? new URLSearchParams("tab=kontrol") : q);
    else if (path === "kitaplik" || path === "kitaplar") html = viewKitaplik(q);
    else if (path === "merak") html = viewMerak(q);
    else if (path === "rapor") html = viewRapor(q);
    else if (path === "ayarlar") html = viewAyarlar();
    else if (path === "ara") html = viewAra(q);
    else html = emptyWithCuriosity(`“${esc(path)}” diye bir sayfa yok. <a href="#/">Araştırma Merkezi'ne dön</a>.`);
  } catch (e) { console.error(e); html = `<div class="callout warn"><b>Bu sayfa çizilirken hata oluştu.</b><br>${esc(e.message)}<br><span class="small muted">${esc((e.stack || "").split("\n").slice(0, 3).join(" · "))}</span></div>`; }
  const isVideo = path.startsWith("video/") || path.startsWith("not/"), vtitle = isVideo ? arg(path.startsWith("video/") ? "video/" : "not/") : null;
  if (isVideo && keepScroll && $("#vidbox") && prevVid === vtitle) { const old = $("#vidbox"), tmp = document.createElement("div"); tmp.innerHTML = html; const nb = tmp.querySelector("#vidbox"); if (nb) nb.replaceWith(old); view.replaceChildren(...tmp.childNodes); }
  else view.innerHTML = html;
  $(".phead, .rc-hero", view)?.insertAdjacentHTML("afterend", guideHtml(path.split("/")[0]));
  if (isVideo) { const n = DB.byTitle.get(vtitle); if (n && $("#tr")) { if (TR.title !== vtitle) TR.title = null; loadTranscript(n, null).then(() => { if (keepScroll && trScroll != null && $("#tlines")) $("#tlines").scrollTop = trScroll; }).catch(showError); } }
  if (path === "grafik") graphStart(q); else cancelAnimationFrame(G.raf);
  main.scrollTop = (keepScroll || path === lastPath) ? y : 0; lastPath = path;
  document.title = (path ? (NAV.find(n => n[0] === path.split("/")[0] || (n[4] || []).includes(path.split("/")[0])) || [0, "İBY"])[1] + " · " : "") + "İBY Araştırma";
}

/* ================== Olaylar ================== */
const run = p => Promise.resolve(p).catch(e => { showError(e); if (e && e.cancel) render(true); });
document.addEventListener("click", e => {
  const act = e.target.closest("[data-act]");
  if (act && !act.disabled) { const fn = ACT[act.dataset.act]; if (fn) { e.preventDefault(); try { run(fn(act, e)); } catch (err) { showError(err); } return; } }
  const j = e.target.closest("[data-jump]");
  if (j) { const [t, s] = j.dataset.jump.split("|"), title = dec(t), sec = +s, n = DB.byTitle.get(title); if (!n) return; if (parseHash().path !== "video/" + t && dec(parseHash().path) !== "video/" + title) { location.hash = "#/video/" + enc(title); setTimeout(() => run(loadTranscript(n, sec)), 90); } else run(loadTranscript(n, sec)); return; }
  const ln = e.target.closest("#tlines .ln"); if (ln) { jumpTo(TR.lines[+ln.dataset.i].sec, true, DB.byTitle.get(TR.title)); return; }
  const go = e.target.closest("[data-go]"); if (go && !e.target.closest("a,button,select,input,label")) { location.hash = go.dataset.go; return; }
  if (!e.target.closest(".gs,.hm-search")) closeSearch();
  if (document.body.classList.contains("side-open") && !e.target.closest("#side")) document.body.classList.remove("side-open");
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.matches("select[data-claim]")) { t.className = "st " + t.value; run(setClaimStatus(DB.claims[+t.dataset.claim], t.value)); return; }
  if (t.matches("input[data-check]")) { run(toggleCheck(DB.checks[+t.dataset.check], t.checked)); return; }
  if (t.matches("select[data-prog]")) { run((async () => { const d = DB.dossiers.get(t.dataset.prog), before = PROG[d.arastirma]; d.arastirma = t.value; await saveDossier(d, "arastirma-durumu", `${d.baslik} (${d.id})`, before, PROG[t.value]); commit("Araştırma ilerlemesi: " + PROG[t.value]); })()); return; }
  if (t.matches("select[data-qprio]")) { run((async () => { const x = DB.queue.find(i => i.id === t.dataset.qprio); x.oncelik = t.value; await saveQueue(); commit("Öncelik güncellendi"); })()); return; }
  if (t.matches("input[data-set='kilit']")) { localStorage.setItem("iby_kilit", t.checked ? "sor" : "serbest"); store.legacyOk = false; toast(t.checked ? "Eski notlar değişmeden önce sorulacak" : "Eski notlar sorulmadan değiştirilebilir"); return; }
  if (t.matches("select[data-q]")) { const { path, q } = parseHash(); location.hash = qhref(path, q, { [t.dataset.q]: t.value, n: "", i: "" }); }
});
let typeT;
document.addEventListener("input", e => {
  const t = e.target; if (t.id === "tsearch") { drawTranscript(); return; } if (SEARCH_BOXES[t.id]) { drawSearch(t); return; }
  if (!t.matches("input[data-q]")) return;
  clearTimeout(typeT); typeT = setTimeout(() => { const { path, q } = parseHash(); history.replaceState(null, "", qhref(path, q, { [t.dataset.q]: t.value, n: "", i: "" })); render(true); const el = $(`input[data-q="${t.dataset.q}"]`); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 240);
});
let gKey = 0;
document.addEventListener("keydown", e => {
  const typing = /input|textarea|select/i.test(e.target.tagName);
  if (e.key === "Escape") { const m = $$(".modal").pop(); if (m) { m._close(); return; } closeSearch(); document.body.classList.remove("side-open"); if (typing) e.target.blur(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); focusSearch(); return; }
  if (SEARCH_BOXES[e.target.id]) { if (e.key === "Enter") submitSearch(e.target); else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); moveSearch(e.target, e.key === "ArrowDown" ? 1 : -1); } return; }
  if (typing || e.ctrlKey || e.metaKey || e.altKey || $(".modal")) return;
  if (e.key === "/") { e.preventDefault(); focusSearch(); return; }
  if (e.key === "[") { toggleSide(); return; }
  if (e.key === "t") { ACT["theme-flip"](); return; }
  if (e.key === "g") { gKey = Date.now(); return; }
  if (Date.now() - gKey < 1200) { const n = NAV.find(x => x[3] === e.key); gKey = 0; if (n) location.hash = "#/" + n[0]; }
});
window.addEventListener("hashchange", () => { closeSearch(); document.body.classList.remove("side-open"); render(); });
const TIP = document.createElement("div"); TIP.className = "tip"; document.body.appendChild(TIP);
document.addEventListener("mouseover", e => { const t = e.target.closest("[data-tip]"); if (!t) { TIP.classList.remove("show"); return; } TIP.textContent = t.dataset.tip; TIP.classList.add("show"); });
document.addEventListener("mousemove", e => { if (!TIP.classList.contains("show")) return; TIP.style.left = Math.min(e.clientX + 14, innerWidth - 360) + "px"; TIP.style.top = (e.clientY + 16) + "px"; });

/* ================== Başlangıç ================== */
(async () => {
  document.documentElement.dataset.theme = localStorage.getItem("iby_tema") || "dark";
  if (localStorage.getItem("iby_kenar")) document.body.classList.add("side-min");
  try {
    if (new URLSearchParams(location.search).get("deneme") === "1") { if (await connectSandbox()) return; toast("Deneme alanı boş. Önce Ayarlar → Deneme alanı ile notları kopyala.", "err"); }
    if (await tryWeb()) { if (WEB.key) rebuild(); render(); return; }
    const v = await idb.get("video"); render();
    const h = await idb.get("root");
    if (h && h.queryPermission && await h.queryPermission({ mode: "readwrite" }) === "granted") await connectFs(h);
    if (v && v.queryPermission && await v.queryPermission({ mode: "read" }) === "granted") { store.video = v; }
  } catch (e) { showError(e); render(); }
})();
