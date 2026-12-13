"use strict";
/* ================== Ortak parçalar ================== */
const ACT = {};          // data-act="ad" → ACT.ad(el, event)
const canEdit = () => store.canEdit;
const pageHead = (title, sub, actions = "") => `<div class="phead"><div><h1>${esc(title)}</h1>${sub ? `<div class="sub">${sub}</div>` : ""}</div><div class="pacts">${actions}</div></div>`;
function tabsHtml(path, q, key, items) {
  const cur = q.get(key) || items[0][0];
  return `<div class="tabs">${items.map(([v, l, n]) => `<a class="${v === cur ? "on" : ""}" href="${qhref(path, new URLSearchParams(), { [key]: v === items[0][0] ? "" : v })}">${esc(l)}${n != null ? ` <span class="cnt">${n}</span>` : ""}</a>`).join("")}</div>`;
}
const stBadge = k => `<span class="st ${k}" title="${esc(ST[k] ? ST[k].desc : "")}">${k === "oth" ? "diğer" : ST[k].label}</span>`;
function stSelect(c) {
  if (!canEdit()) return stBadge(c.st);
  return `<select class="st ${c.st}" data-claim="${c.gid}" title="Doğruluk durumu (dosyaya kaydedilir)">${ST_KEYS.map(k => `<option value="${k}" ${k === c.st ? "selected" : ""}>${ST[k].label}</option>`).join("")}</select>`;
}
const progBadge = p => `<span class="pg pg-${p}">${PROG[p]}</span>`;
function bar(cnt) { const tot = ST_KEYS.reduce((s, k) => s + cnt[k], 0) + (cnt.oth || 0) || 1; return `<div class="bar">${ST_KEYS.map(k => `<span class="b-${k}" style="width:${cnt[k] / tot * 100}%"></span>`).join("")}</div>`; }
const entChip = x => `<a class="chip ${DB.ents.get(x) && (DB.ents.get(x).note || DB.ents.get(x).event) ? "has" : ""}" href="#/varlik/${enc(x)}">${esc(x)}</a>`;
const jumpAttr = (title, sec) => `data-jump="${enc(title)}|${sec}"`;
function evPills(d) { if (!d) return ""; const n = evCount(d); return `<span class="evp" title="Destekleyen / karşı çıkan / bağlam kanıt sayısı"><i class="d">${n.des}</i><i class="k">${n.kar}</i><i class="b">${n.bag}</i></span>`; }
function claimRow(c, { src = true } = {}) {
  return `<div class="crow">
    <span class="ts" ${jumpAttr(c.note.title, c.sec)} title="Videoda bu ana git">${c.ts}</span>
    <div class="cbody"><div class="ctext">${inline(c.text)}</div>
      <div class="cmeta">${src ? `<a href="#/video/${enc(c.note.title)}">${esc(clip(c.note.title, 60))}</a> · ` : ""}${c.who ? inline(c.who) : "anlatıcı"}${c.rel ? " · " + inline(c.rel) : ""}</div>
      ${c.conflict ? `<div class="conflict"><b>Çelişki:</b> ${inline(c.conflict)}</div>` : ""}${c.stNote ? `<div class="cnote">${inline(c.stNote)}</div>` : ""}</div>
    <div class="cside">${evPills(c.dossier)}${c.dossier ? progBadge(c.dossier.arastirma) : ""}${stSelect(c)}<a class="btn tiny" href="#/iddia/${enc(c.key)}" title="İddia dosyası">Dosya</a></div>
  </div>`;
}
function checkList(items, showFrom) {
  if (!items.length) return `<div class="empty">Madde yok.</div>`;
  return `<ul class="checks">${items.map(ch => `<li class="${ch.done ? "done" : ""}"><input type="checkbox" data-check="${ch.gid}" ${ch.done ? "checked" : ""} ${canEdit() ? "" : "disabled"}>
    <div>${inline(ch.text)}${showFrom ? `<a class="from" href="${ch.owner.kind === "video" ? "#/video/" : "#/varlik/"}${enc(ch.owner.title)}">${esc(ch.owner.title)}</a>` : ""}</div></li>`).join("")}</ul>`;
}
const moreBtn = (len, lim, path, q, step = 300) => len > lim ? `<p><a class="btn" href="${qhref(path, q, { n: lim + step })}">Daha fazla göster (${len - lim} kaldı)</a></p>` : "";
const kvRow = (k, v) => `<div class="k">${esc(k)}</div><div>${v || `<span class="muted">—</span>`}</div>`;
const roNote = () => canEdit() ? "" : `<div class="callout">Salt okunur sürüm: değişiklik yapmak için bilgisayarındaki uygulamada not klasörünü bağla.</div>`;
function rawEditor(rel, title) {
  const m = modal({ title: title || rel, wide: true, html: `<textarea class="raw" spellcheck="false"></textarea><div class="muted small">Ham Markdown. Kaydedince önceki hâli 80-Gecmis/surumler altına kopyalanır.</div>`, buttons: [{ label: "Vazgeç" }, { label: "Kaydet", primary: true, act: async el => { await store.write(rel, $("textarea", el).value, { what: "Notun ham Markdown içeriği elle değiştirilecek." }); await store.log("ham-duzenleme", rel, title || rel, "", "elle düzenlendi"); commit("Kaydedildi"); } }] });
  store.fresh(rel).then(t => $("textarea", m.el).value = t).catch(showError);
}
ACT["raw-edit"] = el => rawEditor(el.dataset.rel, el.dataset.title);
ACT["refresh"] = () => render(true);
const histList = items => items.length ? `<table class="tbl small"><tr><th>Zaman</th><th>Tür</th><th>Kayıt</th><th>Önce → Sonra</th></tr>${items.map(h => `<tr><td class="nowrap">${esc(h.at)}</td><td>${esc(h.tur)}</td><td>${esc(clip(h.oz, 110))}<div class="muted small">${esc(h.rel)}</div></td><td>${h.once ? esc(clip(h.once, 60)) + " → " : ""}${esc(clip(h.sonra, 80))}</td></tr>`).join("")}</table>` : `<div class="empty">Kayıt yok.</div>`;

/* ================== 1. Araştırma Merkezi ==================
   Tasarım: "araştırma masası". Kutular yerine tipografi ve ince çizgiler; üstte arama, altında tek satır envanter,
   solda "araştırmaya devam et", sağda birleşik etkinlik akışı, en altta keşif şeridi. */
const nf = n => Number(n).toLocaleString("tr-TR");
function relDay(ms) { if (!ms) return ""; const d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(ms).setHours(0, 0, 0, 0)) / 86400e3); return d <= 0 ? "bugün" : d === 1 ? "dün" : d < 7 ? d + " gün önce" : fmtDate(ms); }
function recentViewed() { try { return JSON.parse(localStorage.getItem("iby_son") || "[]"); } catch (e) { return []; } }
function trackView(path) {
  const m = path.match(/^(video|iddia|varlik|kaynak|defter)\/(.+)$/); if (!m) return; const key = dec(m[2]); let label = key, kind = { video: "Video", iddia: "İddia", varlik: "Konu", kaynak: "Kaynak", defter: "Defter" }[m[1]];
  if (m[1] === "iddia") { const c = DB.claimByKey.get(key); if (!c) return; label = c.dossier ? c.dossier.baslik : clip(unlink(c.text), 90); }
  else if (m[1] === "kaynak") { const x = DB.sources.get(key); if (!x) return; label = x.ad; } else if (m[1] === "defter") { const x = DB.defter.get(key); if (!x) return; label = x.title; }
  else if (m[1] === "video" && !DB.byTitle.has(key)) return;
  const list = recentViewed().filter(x => x.h !== "#/" + path); list.unshift({ h: "#/" + path, l: label, k: kind, t: Date.now() }); try { localStorage.setItem("iby_son", JSON.stringify(list.slice(0, 14))); } catch (e) { }
}
/* Geçmiş kaydı türlerinin okunur adları (etkinlik akışı) */
const HIST_LABEL = { "iddia-durum": "Doğruluk durumu değişti", "dosya-acildi": "Araştırma dosyası açıldı", "kanit-eklendi": "Kanıt eklendi", "kanit-silindi": "Kanıt silindi", "kanit-guncellendi": "Kanıt güncellendi", "dosya-guncellendi": "Araştırma güncellendi", "kaynak-eklendi": "Kaynak eklendi", "kaynak-guncellendi": "Kaynak güncellendi", "kaynak-silindi": "Kaynak silindi", "olay-eklendi": "Olay eklendi", "olay-guncellendi": "Olay güncellendi", "profil-guncellendi": "Profil düzenlendi", "defter-eklendi": "Defter kaydı eklendi", "defter-guncellendi": "Defter kaydı güncellendi", "defter-silindi": "Defter kaydı silindi", "kume-olusturuldu": "Karşılaştırma kümesi oluşturuldu", "kume-guncellendi": "Karşılaştırma kümesi güncellendi", "kume-silindi": "Karşılaştırma kümesi silindi", "kuyruk-eklendi": "Kuyruğa eklendi", "kuyruk-tamamlandi": "Kuyruk maddesi tamamlandı", "rapor-kaydedildi": "Rapor kaydedildi", "geri-yukleme": "Yedekten geri yüklendi", "surume-donus": "Eski sürüme dönüldü", "kimlik-gecisi": "Kalıcı kimlik geçişi", "ham-duzenleme": "Not elle düzenlendi", "kontrol": "Kontrol maddesi işaretlendi" };
const histIcon = t => /kanit|kaynak/.test(t) ? "kaynak" : /iddia|dosya/.test(t) ? "iddia" : /olay/.test(t) ? "olay" : /profil/.test(t) ? "varlik" : /defter/.test(t) ? "defter" : /kume/.test(t) ? "karsi" : /kuyruk|kontrol/.test(t) ? "kuyruk" : /rapor|yedek|geri|surum/.test(t) ? "rapor" : "ayar";
function homeFeed() {
  const it = [];
  for (const n of DB.notes) if (n.added) it.push({ t: n.added, ic: "video", k: "Video notu eklendi", l: n.title, h: "#/video/" + enc(n.title), s: `${n.claims.length} iddia` });
  for (const h of DB.history) { const t = Date.parse(String(h.at).replace(" ", "T")) || 0; if (!t) continue;
    it.push({ t, ic: histIcon(h.tur), k: HIST_LABEL[h.tur] || String(h.tur).replace(/-/g, " "), l: String(h.oz || h.kayit || "").replace(/^\[[\d:]+\]\s*/, ""), h: "#/rapor?tab=gecmis", s: h.tur === "iddia-durum" ? `${h.once} → ${h.sonra}` : "" }); }
  // Geçmiş kaydı olmayan (ör. Obsidian'da elle eklenmiş) kayıtlar da görünsün
  const seen = new Set(it.map(x => fold(x.l)));
  const add = (t, ic, k, l, h, s) => { if (t && !seen.has(fold(l))) it.push({ t, ic, k, l, h, s }); };
  for (const x of DB.sources.values()) add(Date.parse(x.eklendi) || store.ftimes.get(x.rel) || 0, "kaynak", "Kaynak kaydı", x.ad, "#/kaynak/" + x.id, catName(x.kategori));
  for (const d of DB.dossiers.values()) add(Date.parse(d.son_arastirma || d.ilk_kayit) || 0, "iddia", "Araştırma dosyası", d.baslik, "#/iddia/" + d.id, PROG[d.arastirma]);
  for (const n of DB.defter.values()) add(Date.parse(n.guncelleme || n.olusturma) || 0, "defter", DEFTER_TUR[n.tur], n.title, "#/defter/" + n.id, n.durum || "");
  for (const e of DB.events.values()) add(store.ftimes.get(e.rel) || 0, "olay", "Olay kaydı", e.title, "#/varlik/" + enc(e.title), e.tarih);
  return it.sort((a, b) => b.t - a.t);
}
function entityPairs(limit = 6) {
  const m = new Map(), sp = new Set(DB.speakers.map(r => r.name));
  for (const c of DB.claims) { const a = [...c.ents].filter(x => !sp.has(x)); for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const k = a[i] < a[j] ? a[i] + "\u0001" + a[j] : a[j] + "\u0001" + a[i]; let r = m.get(k); if (!r) m.set(k, r = { n: 0, v: new Set() }); r.n++; r.v.add(c.note.title); } }
  return [...m].map(([k, r]) => { const [a, b] = k.split("\u0001"); return { a, b, n: r.n, v: r.v.size, cross: (DB.ents.get(a) || {}).type !== (DB.ents.get(b) || {}).type }; }).filter(p => p.v >= 2 && p.n >= 3).sort((x, y) => y.v - x.v || y.n - x.n || (y.cross - x.cross)).slice(0, limit);
}
/* Aynı videolarda birlikte geçen adlar (anlatıcılar hariç). n = ortak video sayısı. */
function videoPairs(limit = 24) {
  const sp = new Set(DB.speakers.map(r => r.name)), top = [...DB.ents.values()].filter(e => !sp.has(e.name) && e.notes.size >= 3).sort((a, b) => b.notes.size - a.notes.size).slice(0, 60), out = [];
  for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) { let n = 0; for (const x of top[i].notes) if (top[j].notes.has(x)) n++; if (n >= 3) out.push({ a: top[i].name, b: top[j].name, n, v: n, k: n * n / Math.min(top[i].notes.size, top[j].notes.size) }); }
  out.sort((x, y) => y.k - x.k || y.n - x.n || x.a.localeCompare(y.a, "tr")); const deg = new Map(), res = [];
  for (const p of out) { if ((deg.get(p.a) || 0) >= 4 || (deg.get(p.b) || 0) >= 4) continue; res.push(p); deg.set(p.a, (deg.get(p.a) || 0) + 1); deg.set(p.b, (deg.get(p.b) || 0) + 1); if (res.length >= limit) break; }
  return res;
}
const typeKey = t => ({ "Kişi": "kisi", "Yer": "yer", "Kavram": "kavram", "Olay": "olay" }[t] || "kavram");
/* Ana ekrandaki küçük bilgi ağı: en sık birlikte anılan adlar. Yerleşim belirlenimci (aynı veride aynı çizim). */
function homeNet(pairs) {
  if (pairs.length < 3) return "";
  const W = 560, H = 330, names = uniq(pairs.flatMap(p => [p.a, p.b])), N = names.length, ix = new Map(names.map((n, i) => [n, i]));
  const deg = names.map(() => 0); pairs.forEach(p => { deg[ix.get(p.a)] += p.n; deg[ix.get(p.b)] += p.n; }); const dmax = Math.max(...deg);
  const P = names.map((_, i) => ({ x: W / 2 + Math.cos(i / N * 6.283) * W * .32, y: H / 2 + Math.sin(i / N * 6.283) * H * .32 }));
  for (let it = 0; it < 260; it++) {
    const F = P.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { let dx = P[i].x - P[j].x, dy = (P[i].y - P[j].y) * 1.5, d2 = dx * dx + dy * dy + .01, f = 5200 / d2; const d = Math.sqrt(d2); dx /= d; dy /= d; F[i].x += dx * f; F[i].y += dy * f; F[j].x -= dx * f; F[j].y -= dy * f; }
    for (const p of pairs) { const a = ix.get(p.a), b = ix.get(p.b), dx = P[b].x - P[a].x, dy = P[b].y - P[a].y, d = Math.sqrt(dx * dx + dy * dy) + .01, f = (d - 105) * .03; F[a].x += dx / d * f; F[a].y += dy / d * f; F[b].x -= dx / d * f; F[b].y -= dy / d * f; }
    for (let i = 0; i < N; i++) { F[i].x += (W / 2 - P[i].x) * .012; F[i].y += (H / 2 - P[i].y) * .02; P[i].x = Math.min(W - 70, Math.max(70, P[i].x + Math.max(-8, Math.min(8, F[i].x)))); P[i].y = Math.min(H - 22, Math.max(22, P[i].y + Math.max(-8, Math.min(8, F[i].y)))); }
  }
  { const xs = P.map(p => p.x), ys = P.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); for (const p of P) { p.x = 80 + (x1 > x0 ? (p.x - x0) / (x1 - x0) : .5) * (W - 160); p.y = 24 + (y1 > y0 ? (p.y - y0) / (y1 - y0) : .5) * (H - 48); } }
  const nmax = Math.max(...pairs.map(p => p.n));
  return `<svg class="rc-net" viewBox="0 0 ${W} ${H}" role="img" aria-label="En sık birlikte anılan adların ağı">
    ${pairs.map(p => { const a = P[ix.get(p.a)], b = P[ix.get(p.b)]; return `<a href="#/karsilastir?ad=${enc(p.a)}"><line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke-width="${(1 + p.n / nmax * 3.5).toFixed(1)}"><title>${esc(p.a)} ↔ ${esc(p.b)}: ${p.n} ortak video</title></line></a>`; }).join("")}
    ${names.map((n, i) => { const e = DB.ents.get(n) || {}, r = 5 + deg[i] / dmax * 7, left = P[i].x > W * .62; return `<a href="#/varlik/${enc(n)}" class="nt-${typeKey(e.type)}"><circle cx="${P[i].x.toFixed(1)}" cy="${P[i].y.toFixed(1)}" r="${r.toFixed(1)}"/><text x="${(P[i].x + (left ? -r - 5 : r + 5)).toFixed(1)}" y="${(P[i].y + 4).toFixed(1)}" ${left ? 'text-anchor="end"' : ""}>${esc(clip(n, 22))}</text></a>`; }).join("")}</svg>`;
}
function homeSuggestion() {
  const pool = DB.claims.filter(c => !c.dossier && (c.st === "cel" || (c.st === "dog" && c.ents.size))); const c = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null; if (!c) return "";
  return `<blockquote class="rc-quote">${esc(clip(unlink(c.text), 260))}</blockquote><div class="rc-meta">${stBadge(c.st)} ${esc(whoOf(c))} · <a href="#/video/${enc(c.note.title)}">${esc(clip(c.note.title, 50))}</a> <span class="tsl" ${jumpAttr(c.note.title, c.sec)}>[${c.ts}]</span></div>
    ${c.conflict ? `<div class="rc-meta"><b>Çelişki:</b> ${esc(clip(unlink(c.conflict), 170))}</div>` : ""}<div class="rc-actions"><a class="btn primary" href="#/iddia/${enc(c.key)}">İddiayı incele</a><button class="btn ghost" data-act="refresh">Başka öneri</button></div>`;
}
function viewMerkez() {
  const tot = { dog: 0, cel: 0, des: 0, cur: 0, oth: 0 }; DB.claims.forEach(c => tot[c.st]++); const N = DB.claims.length || 1;
  const ents = [...DB.ents.values()], cnt = t => ents.filter(e => e.type === t).length, dos = [...DB.dossiers.values()], E = canEdit();
  const minutes = DB.notes.reduce((s, n) => s + n.sure, 0), open = dos.filter(d => d.arastirma !== "tamamlandi"), done = dos.length - open.length;
  const evAll = dos.reduce((a, d) => { const n = evCount(d); a.des += n.des; a.kar += n.kar; a.bag += n.bag; return a; }, { des: 0, kar: 0, bag: 0 });
  const pct = (n, of) => of ? (n / of * 100) : 0, pctTxt = (n, of) => { const p = pct(n, of); return (p > 0 && p < 1 ? p.toFixed(1) : Math.round(p)) + "%"; };
  const ic = k => icon(k), profN = DB.entNotes.size, speakers = DB.speakers.length;
  // --- envanter ---
  const inv = [["video", "Video arşivi", DB.notes.length, `${Math.round(minutes / 60)} saat kayıt`, "#/videolar"], ["iddia", "İddia havuzu", DB.claims.length, `${nf(dos.length)} araştırma dosyası`, "#/iddialar"], ["kaynak", "Kaynak arşivi", DB.sources.size, `${nf(evAll.des + evAll.kar + evAll.bag)} kanıt bağlantısı`, "#/kaynaklar"], ["kisi", "Kişi profilleri", cnt("Kişi"), `${nf(speakers)} anlatıcı`, "#/varliklar?tab=Kişi"], ["olay", "Olay kayıtları", cnt("Olay"), `${nf(DB.timelineRaw.length)} tarihli bilgi`, "#/varliklar?tab=Olay"], ["kavram", "Kavramlar", cnt("Kavram"), `${nf(profN)} profil notu`, "#/varliklar?tab=Kavram"], ["yer", "Coğrafi kayıtlar", cnt("Yer"), "yer ve bölge", "#/varliklar?tab=Yer"], ["kitap", "Kitap arşivi", DB.books.length, "videolarda anılan", "#/kitaplik"]];
  // --- araştırmaya devam et ---
  const byRecent = (a, b) => (b.son_arastirma || "").localeCompare(a.son_arastirma || "");
  const evTxt = n => `${n.des} destekleyen · ${n.kar} karşı çıkan · ${n.bag} bağlam`;
  const dItem = (d, why) => ({ title: d.baslik, desc: why || clip(unlink(d.sade || ""), 150), st: d.claim ? d.claim.st : "", prog: d.arastirma, ev: d, date: d.son_arastirma || d.ilk_kayit, href: "#/iddia/" + d.id });
  const cItem = (c, why) => ({ title: clip(unlink(c.text), 130), desc: why || `${whoOf(c)} · ${clip(c.note.title, 60)}`, st: c.st, date: "", href: "#/iddia/" + enc(c.key) });
  const half = open.slice().sort(byRecent).slice(0, 3).map(d => dItem(d));
  const noEv = open.filter(d => { const n = evCount(d); return d.arastirma === "kaynak-bekliyor" || (!n.des && !n.kar && !n.bag); }).sort(byRecent);
  const celNoDos = DB.claims.filter(c => c.st === "cel" && !c.dossier);
  const needSrc = noEv.length ? noEv.slice(0, 3).map(d => dItem(d, "Bu dosyaya henüz hiç kanıt bağlanmadı.")) : celNoDos.slice(0, 3).map(c => cItem(c, c.conflict ? "Çelişki: " + clip(unlink(c.conflict), 120) : ""));
  const oneSided = open.filter(d => { const n = evCount(d); return n.des && !n.kar; }).sort(byRecent);
  const desTopics = ents.map(e => [e, e.claims.filter(c => c.st === "des" && !(c.dossier && evCount(c.dossier).kar)).length]).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const needCounter = oneSided.length ? oneSided.slice(0, 3).map(d => dItem(d, "Yalnız destekleyen kanıt var; karşı görüş aranmadı.")) : desTopics.map(([e, n]) => ({ title: e.name, desc: `${n} destekli iddia var, hiçbirine karşı görüş kaydı bağlanmamış.`, ty: e.type, href: `#/iddialar?ad=${enc(e.name)}&st=des` }));
  const seen = recentViewed().slice(0, 4).map(x => ({ title: x.l, kind: x.k, date: x.t, href: x.h }));
  const prioQ = DB.queue.filter(x => !x.done).sort((a, b) => PRIO.indexOf(a.oncelik) - PRIO.indexOf(b.oncelik)).slice(0, 3).map(x => ({ title: x.konu, desc: "Araştırma kuyruğu", prio: x.oncelik, date: x.eklendi, href: queueHref(x.bag) || "#/kuyruk" }));
  const newest = [...DB.notes].sort((a, b) => b.added - a.added)[0]; const openChecks = DB.checks.filter(c => !c.done).length, autoN = autoQueue().length;
  const prioC = (newest ? newest.checks.filter(c => !c.done) : []).slice(0, Math.max(0, 3 - prioQ.length)).map(c => ({ title: clip(unlink(c.text), 130), desc: "Kontrol maddesi · " + clip(c.owner.title, 60), href: "#/video/" + enc(c.owner.title) }));
  const prioCls = p => "pr-" + Math.max(0, PRIO.indexOf(p));
  const card = (x, big) => `<a class="wk ${big ? "big" : ""}" href="${x.href}"><span class="wk-top">${x.st ? stBadge(x.st) : ""}${x.prog ? progBadge(x.prog) : ""}${x.prio ? `<span class="pr ${prioCls(x.prio)}">${esc(x.prio)} öncelik</span>` : ""}${x.kind ? `<span class="ty">${esc(x.kind)}</span>` : ""}${x.ty ? `<span class="ty ty-${typeKey(x.ty)}">${esc(x.ty)}</span>` : ""}${x.date ? `<time>${typeof x.date === "number" ? relDay(x.date) : esc(String(x.date).slice(0, 10))}</time>` : ""}</span>
      <b class="wk-t">${esc(x.title)}</b>${x.desc ? `<span class="wk-d">${esc(x.desc)}</span>` : ""}${x.ev ? `<span class="wk-foot">${evPills(x.ev)}<span class="muted">${evTxt(evCount(x.ev))}</span></span>` : ""}</a>`;
  const group = (title, n, more, items, empty, big) => `<section class="wkg"><header><h3>${title}</h3>${n != null ? `<span class="cnt">${nf(n)}</span>` : ""}<span class="grow"></span>${more || ""}</header>${items.length ? `<div class="wk-list ${big ? "cols" : ""}">${items.map(x => card(x, big)).join("")}</div>` : `<div class="rc-empty">${empty}</div>`}</section>`;
  const lastOpen = open.slice().sort(byRecent)[0], lastSeen = recentViewed()[0];
  const resume = lastOpen ? { href: "#/iddia/" + lastOpen.id, l: lastOpen.baslik, s: `${PROG[lastOpen.arastirma]} · ${evTxt(evCount(lastOpen))}`, d: lastOpen.son_arastirma || lastOpen.ilk_kayit } : lastSeen ? { href: lastSeen.h, l: lastSeen.l, s: lastSeen.k, d: relDay(lastSeen.t) } : null;
  // --- etkinlik ---
  const all = homeFeed(), vids = all.filter(x => x.ic === "video"), others = all.filter(x => x.ic !== "video");
  const feed = [...vids.slice(0, others.length ? 4 : 10), ...others.slice(0, 10)].sort((a, b) => b.t - a.t).slice(0, 12);
  // --- keşif ---
  const sp = new Set(DB.speakers.map(r => r.name));
  const researched = ents.map(e => [e, e.claims.filter(c => c.dossier).length]).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 7);
  const topTopics = researched.length >= 3 ? researched : ents.filter(e => !sp.has(e.name)).map(e => [e, e.claims.length]).sort((a, b) => b[1] - a[1]).slice(0, 7);
  const tmax = Math.max(1, ...topTopics.map(x => x[1])); const pairs = videoPairs(24);
  const fresh = newest ? ents.filter(e => e.notes.size === 1 && e.notes.has(newest)).slice(0, 10) : [];
  const xc = DB.xconf.slice().sort((a, b) => hash32(a.text) < hash32(b.text) ? -1 : 1).slice(0, 3);   // sabit ama alfabetik olmayan bir kesit
  const stRow = k => `<a class="sx" href="#/iddialar?st=${k}" title="${esc(ST[k].desc)}"><span class="sx-l"><i class="b-${k}"></i>${ST[k].label}</span><span class="sx-bar"><i class="b-${k}" style="width:${Math.max(tot[k] ? 1.5 : 0, pct(tot[k], N))}%"></i></span><b>${nf(tot[k])}</b><em>${pctTxt(tot[k], N)}</em></a>`;
  const pgRow = (label, n, of, href, cls, note) => `<a class="sx" href="${href}" ${note ? `title="${esc(note)}"` : ""}><span class="sx-l"><i class="${cls}"></i>${label}</span><span class="sx-bar"><i class="${cls}" style="width:${Math.max(n ? 1.5 : 0, pct(n, of))}%"></i></span><b>${nf(n)}</b><em>${pctTxt(n, of)}</em></a>`;
  const noDos = DB.claims.length - dos.filter(d => d.claim).length;
  return `<div class="rc">
  <header class="rc-hero"><div class="rc-hero-main"><div class="rc-eyebrow">İBY Araştırma Kütüphanesi</div><h1>Araştırma Merkezi</h1>
      <p class="rc-lead">${nf(DB.notes.length)} videoda söylenen ${nf(DB.claims.length)} iddia; kaynakları, kanıtları ve aralarındaki bağlarla tek çalışma alanında.</p>
      <div class="hm-search rc-search">${ic("ara")}<input id="hs" placeholder="Video, iddia, kaynak, kişi, olay, kavram, kitap, not ara…" autocomplete="off" aria-label="Her yerde ara"><kbd>Enter</kbd><button class="btn primary" data-act="home-search">Ara</button><div id="hsr"></div></div>
      <nav class="rc-quick" aria-label="Hızlı işlemler">${E ? `<a class="qk" data-act="defter-new" data-tur="not">${ic("arti")}Yeni araştırma notu</a><a class="qk" data-act="defter-new" data-tur="hipotez">${ic("hipotez")}Yeni hipotez</a><a class="qk" data-act="src-new">${ic("kaynak")}Kaynak ekle</a><a class="qk" data-act="event-new">${ic("olay")}Olay ekle</a>` : ""}<a class="qk" href="#/iddialar?prog=arastirilmadi">${ic("iddia")}İncelenecek iddia seç</a><a class="qk" href="#/kuyruk">${ic("kuyruk")}Araştırma kuyruğu</a></nav></div>
    <aside class="rc-resume">${resume ? `<div class="rc-eyebrow">Kaldığın yer</div><b>${esc(clip(resume.l, 110))}</b><span>${esc(resume.s)}</span><div class="rc-resume-foot"><time>${esc(String(resume.d || "").slice(0, 10))}</time><a class="btn primary" href="${resume.href}">Devam et ${ic("ok")}</a></div>` : `<div class="rc-eyebrow">Başlangıç</div><b>Henüz açık bir araştırma yok</b><span>Bir iddianın sayfasında “Araştırma dosyası aç” ile ilk dosyanı oluştur; kaynak ve kanıtlar o dosyada toplanır.</span><div class="rc-resume-foot"><span></span><a class="btn primary" href="#/iddialar?st=cel">Çelişkili iddialardan başla ${ic("ok")}</a></div>`}</aside></header>

  <section class="rc-inv" aria-label="Araştırma envanteri">${inv.map(([k, l, n, s, h]) => `<a class="iv iv-${k}" href="${h}"><span class="iv-ic">${ic(k)}</span><span class="iv-n">${nf(n)}</span><span class="iv-l">${l}</span><span class="iv-s">${s}</span></a>`).join("")}</section>

  <section class="rc-state"><div class="rc-panel"><header><h2>Doğruluk durumu</h2><span class="muted">iddia havuzunun tamamı · ${nf(DB.claims.length)} iddia</span><span class="grow"></span><a href="#/kaynaklar?tab=rehber">Durumlar ne anlama geliyor?</a></header>
      <div class="strip tall">${ST_KEYS.map(k => `<span class="b-${k}" style="width:${pct(tot[k], N)}%" title="${ST[k] ? ST[k].label : "diğer"}: ${nf(tot[k])}"></span>`).join("")}</div>
      <div class="sx-list">${["des", "cel", "cur", "dog"].map(stRow).join("")}</div></div>
    <div class="rc-panel"><header><h2>Araştırma ilerlemesi</h2><span class="muted">dosyası açılan iddialar · ${nf(dos.length)} dosya</span><span class="grow"></span><a href="#/iddialar?dosya=1">Dosyaları aç</a></header>
      <div class="rc-cover"><div><b>${nf(dos.length)}</b><span>/ ${nf(DB.claims.length)} iddia için dosya açıldı</span></div><div class="meter"><span style="width:${Math.max(dos.length ? .6 : 0, pct(dos.length, N))}%"></span></div><a href="#/iddialar?prog=arastirilmadi">${nf(noDos)} iddia henüz incelenmedi</a></div>
      <div class="sx-list">${pgRow("Araştırılıyor", dos.filter(d => d.arastirma === "arastiriliyor").length, dos.length, "#/iddialar?prog=arastiriliyor", "pgc-a")}${pgRow("Kaynak bekliyor", dos.filter(d => d.arastirma === "kaynak-bekliyor").length, dos.length, "#/iddialar?prog=kaynak-bekliyor", "pgc-k")}${pgRow("Değerlendirme bekliyor", dos.filter(d => d.arastirma === "degerlendirme-bekliyor").length, dos.length, "#/iddialar?prog=degerlendirme-bekliyor", "pgc-d")}${pgRow("Tamamlandı", done, dos.length, "#/iddialar?prog=tamamlandi", "pgc-t")}</div>
      <div class="rc-evsum">Bağlanan kanıtlar: <b class="evtag des">${nf(evAll.des)} destekleyen</b> · <b class="evtag kar">${nf(evAll.kar)} karşı çıkan</b> · <b class="evtag bag">${nf(evAll.bag)} bağlam</b>${noEv.length ? ` · <a href="#/kuyruk?tab=oto">${nf(noEv.length)} dosya kanıt bekliyor</a>` : ""}</div></div></section>

  <div class="rc-grid"><section class="rc-work"><header class="rc-sec"><h2>Araştırmaya devam et</h2><span class="muted">yarım kalanlar, eksikler ve öncelikler</span></header>
      ${group("Yarım kalan araştırmalar", open.length, `<a href="#/iddialar?dosya=1">Tüm dosyalar</a>`, half, "Açık araştırma dosyası yok. Bir iddianın sayfasında “Araştırma dosyası aç” ile başlanır.", true)}
      <div class="wk-two">${group("Kaynak bekleyen iddialar", noEv.length || celNoDos.length, noEv.length ? "" : `<a href="#/iddialar?st=cel&prog=arastirilmadi">Dosyası açılmamış çelişkili iddialar</a>`, needSrc, "Kaynak bekleyen iddia yok.")}
        ${group("Karşı kanıt bekleyenler", oneSided.length || null, "", needCounter, "Tek yanlı kanıtı olan dosya ya da konu yok.")}
        ${group("Son görüntülenenler", null, "", seen, "Bu cihazda henüz bir kayıt açılmadı.")}
        ${group("Öncelikli kontroller", openChecks, `<a href="#/kuyruk?tab=oto">${nf(autoN)} otomatik öneri</a>`, [...prioQ, ...prioC], "Bekleyen madde yok.")}</div></section>
    <aside class="rc-act"><header class="rc-sec"><h2>Son aktiviteler</h2><span class="grow"></span><a href="#/rapor?tab=gecmis">İşlem geçmişi</a></header>
      <ol class="actlist">${feed.map(x => `<li><a href="${x.h}"><span class="act-ic act-${x.ic}">${ic(x.ic)}</span><span class="act-b"><span class="act-k">${esc(x.k)}${x.s ? ` <em>${esc(clip(x.s, 40))}</em>` : ""}</span><span class="act-t">${esc(clip(x.l, 110))}</span></span><time>${relDay(x.t)}</time></a></li>`).join("") || `<li class="rc-empty">Henüz etkinlik yok.</li>`}</ol></aside></div>

  <section class="rc-disc"><header class="rc-sec"><h2>Keşif</h2><span class="muted">verilerden hesaplanan bağlantılar</span><span class="grow"></span><a href="#/grafik">Bilgi grafiğini aç</a></header>
    <div class="rc-disc-grid"><div class="rc-panel net"><header><h3>Birlikte anılan adlar</h3><span class="muted">en az 3 videoda birlikte geçenler · bir ada tıkla: profili</span></header>${homeNet(pairs) || `<div class="rc-empty">Ağ çizmek için yeterli ortak anılma yok.</div>`}
        <div class="rc-legend"><span class="nt-kisi"><i></i>kişi</span><span class="nt-yer"><i></i>yer</span><span class="nt-kavram"><i></i>kavram</span><span class="nt-olay"><i></i>olay</span><span class="muted">çizgi kalınlığı = ortak video sayısı</span></div></div>
      <div class="rc-col"><div class="rc-panel"><header><h3>${researched.length >= 3 ? "En çok araştırılan konular" : "En çok iddia toplanan konular"}</h3></header>${topTopics.map(([e, n]) => `<a class="tp" href="#/varlik/${enc(e.name)}"><span class="ty ty-${typeKey(e.type)}">${esc(e.type || "")}</span><span class="tp-n">${esc(e.name)}</span><span class="tp-bar"><i style="width:${Math.max(4, n / tmax * 100)}%"></i></span><b>${nf(n)}</b></a>`).join("")}</div>
        ${fresh.length ? `<div class="rc-panel"><header><h3>Son videoyla gelen yeni adlar</h3></header><div class="chips">${fresh.map(e => entChip(e.name)).join("")}</div></div>` : ""}</div>
      <div class="rc-col"><div class="rc-panel"><header><h3>Araştırma önerisi</h3><span class="muted">dosyası açılmamış bir iddia</span></header>${homeSuggestion() || `<div class="rc-empty">Öneri yok.</div>`}</div>
        <div class="rc-panel"><header><h3>Videolar arası çelişkiler</h3><span class="grow"></span><a href="#/karsilastir?tab=celiski">${nf(DB.xconf.length)} kayıt</a></header>${xc.map(c => `<a class="xc" href="#/karsilastir?tab=celiski&ad=${enc(c.ent.title)}"><b>${esc(c.ent.title)}</b><span>${esc(clip(unlink(c.text), 170))}</span></a>`).join("") || `<div class="rc-empty">Kayıtlı çelişki yok.</div>`}</div></div></div></section></div>`;
}
ACT["home-search"] = () => { const v = ($("#hs")?.value || "").trim(); if (v) location.hash = "#/ara?q=" + enc(v); };
function drawHomeSearch() {
  const box = $("#hsr"), v = ($("#hs")?.value || "").trim(); if (!box) return; if (v.length < 2) { box.innerHTML = ""; box.classList.remove("open"); return; }
  const res = searchAll(v); box.classList.add("open");
  box.innerHTML = res.length ? res.slice(0, 8).map(r => `<a class="gsi" href="${r.route}"><b><span class="hm-k">${r.type}</span> ${esc(r.label)}</b><span>${esc(r.sub)}</span></a>`).join("") + `<a class="gsall" href="#/ara?q=${enc(v)}">Tüm sonuçlar (${res.length}) — Enter</a>` : `<div class="gsg">Sonuç yok</div>`;
}

/* ================== 2. Videolar ================== */
function viewVideolar(q) {
  const kanallar = uniq(DB.notes.map(n => n.kanal || "bilinmiyor")).sort(cmpTr);
  const s = fold(q.get("q") || ""), k = q.get("kanal") || "", t = q.get("konu") || "", sort = q.get("sort") || "ad";
  let list = DB.notes.filter(n => (!k || (n.kanal || "bilinmiyor") === k) && (!t || n.tags.includes(t)) && (!s || fold(n.title + " " + n.raw).includes(s)));
  const sorters = { ad: (a, b) => cmpTr(a.title, b.title), sure: (a, b) => b.sure - a.sure, iddia: (a, b) => b.claims.length - a.claims.length, yeni: (a, b) => b.added - a.added, celiski: (a, b) => (b.stCount.cel + b.stCount.cur) - (a.stCount.cel + a.stCount.cur) };
  list.sort(sorters[sort] || sorters.ad);
  const so = [["ad", "Ada göre"], ["yeni", "Önce yeni eklenenler"], ["sure", "Süreye göre"], ["iddia", "İddia sayısına göre"], ["celiski", "Çelişki / çürütme sayısına göre"]];
  return pageHead("Videolar", `${list.length} / ${DB.notes.length} video notu`) + `
  <div class="toolbar"><input class="inp grow" data-q="q" placeholder="Başlıkta veya notta ara…" value="${esc(q.get("q") || "")}">
    <select class="inp" data-q="kanal"><option value="">Tüm kanallar</option>${kanallar.map(x => `<option ${x === k ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>
    <select class="inp" data-q="konu"><option value="">Tüm konular</option>${Object.entries(KONU).map(([v, l]) => `<option value="${v}" ${v === t ? "selected" : ""}>${l}</option>`).join("")}</select>
    <select class="inp" data-q="sort">${so.map(([v, l]) => `<option value="${v}" ${v === sort ? "selected" : ""}>${l}</option>`).join("")}</select></div>
  <table class="tbl rows"><tr><th>Video</th><th>Kanal</th><th class="num">Süre</th><th class="num">İddia</th><th style="width:150px">Durum dağılımı</th><th>Konular</th><th>Eklendi</th></tr>
  ${list.map(n => `<tr data-go="#/video/${enc(n.title)}"><td><a href="#/video/${enc(n.title)}"><b>${esc(n.title)}</b></a>${n.ytId ? ` <span class="muted small" title="YouTube bağlantısı var">▶</span>` : ""}</td><td>${esc(n.kanal || "bilinmiyor")}</td><td class="num">${Math.round(n.sure)} dk</td><td class="num">${n.claims.length}</td><td>${bar(n.stCount)}</td><td>${n.konu.map(x => `<span class="chip tag">${KONU[x]}</span>`).join("")}</td><td class="muted small nowrap">${fmtDate(n.added)}</td></tr>`).join("") || `<tr><td colspan="7" class="empty">Sonuç yok.</td></tr>`}</table>`;
}
let TR = { title: null, lines: [], hl: -1, url: null };
function viewVideo(title, q) {
  const n = DB.byTitle.get(title); if (!n) return `<div class="empty">Video notu bulunamadı: ${esc(title)}</div>`;
  const chips = arr => arr.map(entChip).join("") || `<span class="muted">—</span>`;
  const sec = n.sections.map(s => {
    if (s.title === "İddialar") return `<h2>İddialar <span class="cnt">${n.claims.length}</span></h2>${bar(n.stCount)}<div class="clist">${n.claims.map(c => claimRow(c, { src: false })).join("")}</div>`;
    if (s.title === "Kontrol edilecekler") return `<h2>Kontrol edilecekler <span class="cnt">${n.checks.filter(c => !c.done).length} açık</span></h2>${checkList(n.checks, false)}`;
    if (/^Anılan kitap/.test(s.title)) { const bks = DB.books.filter(b => b.mentions.some(m => m.video === n.title)); return `<h2>${esc(s.title)}</h2>${bks.length ? `<div class="chips">${bks.map(b => `<a class="chip" href="#/kitaplik?q=${enc(b.title)}">${esc(b.title)}${b.author !== "—" ? " — " + esc(b.author) : ""}</a>`).join("")}</div>` : ""}<div class="md">${mdRender(s.lines.join("\n"))}</div>`; }
    return `<h2>${esc(s.title)}</h2><div class="md">${mdRender(s.lines.join("\n"))}</div>`;
  }).join("");
  const trAvail = store.mode !== "web" || [...store.be.files.keys()].some(k => k.startsWith(DIRS.tr + "/"));
  const hasSide = trAvail || n.ytId; const showTr = hasSide && q.get("tr") !== "0";
  return `<div class="crumb"><a href="#/videolar">Videolar</a> /</div>
  <div class="split ${showTr ? "" : "one"}"><div>
    ${pageHead(n.title, `${esc(n.kanal || "kanal bilinmiyor")} · ${n.sure} dk · ${n.claims.length} iddia${n.added ? " · eklendi " + fmtDate(n.added) : ""}`,
    `${canEdit() ? `<button class="btn" data-act="raw-edit" data-rel="${esc(n.rel)}" data-title="${esc(n.title)}">Notu düzenle</button>` : ""}${hasSide ? `<a class="btn" href="${qhref("video/" + enc(n.title), q, { tr: showTr ? "0" : "" })}">${showTr ? "Videoyu gizle" : "Video / transkript"}</a>` : ""}${n.youtube ? `<a class="btn" href="${esc(n.youtube)}" target="_blank" rel="noopener">YouTube ↗</a>` : ""}<a class="btn" href="#/rapor?video=${enc(n.title)}">Rapor</a>`)}
    <div class="kvs">${kvRow("Anlatıcı", chips(n.anlatici))}${kvRow("Konular", n.tags.map(t => `<a class="chip tag" href="#/videolar?konu=${enc(t)}">${esc(KONU[t] || t)}</a>`).join(""))}${kvRow("Yerler", chips(n.yerler))}${kvRow("Kavramlar", chips(n.kavramlar))}${kvRow("Kişiler", chips(n.kisiler))}${kvRow("Dosya", `<span class="small muted">${esc(n.dosya)}</span>`)}${n.yayin ? kvRow("Yayın tarihi", esc(n.yayin)) : ""}</div>
    ${sec}</div>
    ${showTr ? `<aside class="trp" id="tr"><header><b>Video / Transkript</b>${canEdit() ? `<button class="btn tiny" data-act="video-dir">${store.video ? "Yerel video ✓" : "Yerel videoyu bağla"}</button>` : ""}</header><div id="vidbox"></div>
      ${trAvail ? `<input class="inp" id="tsearch" placeholder="Transkriptte ara…"><div class="lines" id="tlines"><div class="empty">Yükleniyor…</div></div>` : `<div class="empty pad">Transkript çevrim içi pakette yer almıyor. Dakikaya tıklayınca YouTube videosu o andan oynar.</div>`}</aside>` : ""}
  </div>`;
}
ACT["video-dir"] = () => pickVideoDir();
const ytEmbed = (id, sec) => `<div class="yt"><iframe id="yt" src="https://www.youtube-nocookie.com/embed/${id}?start=${sec | 0}${sec ? "&autoplay=1" : ""}&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
async function loadTranscript(n, seekSec) {
  const box = $("#tlines");
  if (box && TR.title !== n.title) {
    const text = await store.transcript(n.transkript); TR = { title: n.title, lines: [], hl: -1, url: TR.url };
    if (text) for (const l of text.split(/\r?\n/)) { const m = l.match(/^\[(\d{2}:\d{2}:\d{2})\]\s*(.*)$/); if (m) TR.lines.push({ ts: m[1], sec: secOf(m[1]), text: m[2] }); }
  }
  if (box) { if (!TR.lines.length) box.innerHTML = `<div class="empty">Transkript bulunamadı (${DIRS.tr}/${esc(n.transkript)}.md).</div>`; else drawTranscript(); }
  const vb = $("#vidbox");
  if (vb && vb.dataset.for !== n.title) {
    vb.dataset.for = n.title; let f = null; if (store.video) f = await store.videoFile(n.dosya);
    if (f) { if (TR.url) URL.revokeObjectURL(TR.url); TR.url = URL.createObjectURL(f); vb.innerHTML = `<video id="vid" controls preload="metadata" src="${TR.url}"></video>`; $("#vid").addEventListener("timeupdate", e => followVideo(e.target.currentTime)); }
    else if (n.ytId) vb.innerHTML = ytEmbed(n.ytId, 0);
    else if (store.video) vb.innerHTML = `<div class="empty pad">Video bu klasörde bulunamadı: ${esc(n.dosya)}</div>`;
  }
  if (seekSec != null) jumpTo(seekSec, true, n);
}
function drawTranscript() {
  const box = $("#tlines"); if (!box) return; const s = fold($("#tsearch")?.value || "");
  box.innerHTML = TR.lines.map((l, i) => (!s || fold(l.text).includes(s)) ? `<div class="ln ${i === TR.hl ? "hl" : ""}" data-i="${i}"><span class="t">${l.ts}</span><span>${esc(l.text)}</span></div>` : "").join("") || `<div class="empty">Eşleşme yok.</div>`;
}
function lineAt(sec) { let i = 0; for (let k = 0; k < TR.lines.length; k++) { if (TR.lines[k].sec <= sec) i = k; else break; } return i; }
function jumpTo(sec, play, n) {
  if (TR.lines.length) {
    const i = lineAt(sec); TR.hl = i; if ($("#tsearch")?.value) { $("#tsearch").value = ""; drawTranscript(); }
    $$("#tlines .ln.hl").forEach(e => e.classList.remove("hl")); const el = $(`#tlines .ln[data-i="${i}"]`); if (el) { el.classList.add("hl"); el.scrollIntoView({ block: "center", behavior: "smooth" }); }
  }
  if (!play) return; const v = $("#vid"); if (v) { v.currentTime = sec; v.play().catch(() => { }); return; }
  const vb = $("#vidbox"); if (vb && n && n.ytId) vb.innerHTML = ytEmbed(n.ytId, sec);
}
function followVideo(t) { const i = lineAt(t); if (i === TR.hl) return; TR.hl = i; $$("#tlines .ln.hl").forEach(e => e.classList.remove("hl")); const el = $(`#tlines .ln[data-i="${i}"]`); if (el) { el.classList.add("hl"); el.scrollIntoView({ block: "nearest" }); } }

/* ================== 3. İddialar ================== */
function filterClaims(q) {
  const s = fold(q.get("q") || ""), st = (q.get("st") || "").split(",").filter(Boolean), v = q.get("video") || "", who = q.get("who") || "", prog = q.get("prog") || "", dosya = q.get("dosya") === "1", ad = q.get("ad") || "";
  return DB.claims.filter(c => (!st.length || st.includes(c.st)) && (!v || c.note.title === v) && (!who || whoOf(c) === who) && (!prog || progOf(c) === prog) && (!dosya || c.dossier) && (!ad || c.ents.has(ad)) && (!s || fold(c.line + " " + c.note.title + (c.dossier ? " " + c.dossier.baslik : "")).includes(s)));
}
function viewIddialar(q) {
  const st = (q.get("st") || "").split(",").filter(Boolean), v = q.get("video") || "", who = q.get("who") || "", prog = q.get("prog") || "", lim = +(q.get("n") || 150), dosya = q.get("dosya") === "1";
  const list = filterClaims(q); const toggle = k => { const set = new Set(st); set.has(k) ? set.delete(k) : set.add(k); return [...set].join(","); };
  return pageHead("İddialar", `${list.length} / ${DB.claims.length} iddia · ${DB.dossiers.size} araştırma dosyası${canEdit() ? " · durum kutusundaki değişiklik doğrudan nota kaydedilir" : ""}`,
    `<button class="btn" data-act="export-claims">Bu listeyi dışa aktar</button>`) + `
  <div class="toolbar"><input class="inp grow" data-q="q" placeholder="İddialarda ara…" value="${esc(q.get("q") || "")}">
    ${ST_KEYS.map(k => `<a class="chip st ${k} ${st.includes(k) ? "on" : ""}" href="${qhref("iddialar", q, { st: toggle(k), n: "" })}" title="${esc(ST[k].desc)}">${ST[k].label}</a>`).join("")}
    <a class="chip ${dosya ? "on" : ""}" href="${qhref("iddialar", q, { dosya: dosya ? "" : "1", n: "" })}">Dosyası olanlar</a></div>
  <div class="toolbar"><select class="inp" data-q="prog"><option value="">Tüm araştırma aşamaları</option>${PROG_KEYS.map(k => `<option value="${k}" ${k === prog ? "selected" : ""}>${PROG[k]}</option>`).join("")}</select>
    <select class="inp" data-q="video" style="max-width:340px"><option value="">Tüm videolar</option>${DB.notes.map(n => `<option value="${esc(n.title)}" ${n.title === v ? "selected" : ""}>${esc(clip(n.title, 70))}</option>`).join("")}</select>
    <select class="inp" data-q="who"><option value="">Tüm anlatıcılar</option>${DB.speakers.map(r => `<option value="${esc(r.name)}" ${r.name === who ? "selected" : ""}>${esc(r.name)} (${r.n})</option>`).join("")}</select>
    ${q.get("ad") ? `<a class="chip on" href="${qhref("iddialar", q, { ad: "" })}">konu: ${esc(q.get("ad"))} ✕</a>` : ""}</div>
  <div class="clist panel flush">${list.slice(0, lim).map(c => claimRow(c)).join("") || `<div class="empty pad">Sonuç yok.</div>`}</div>${moreBtn(list.length, lim, "iddialar", q)}`;
}
ACT["export-claims"] = () => { const q = parseHash().q; const list = filterClaims(q); exportClaims(list); };

/* ---- İddia kanıt dosyası ---- */
function evCard(d, e) {
  const s = DB.sources.get(e.kid); const sc = s ? sourceScore(s) : null;
  return `<div class="ev ${e.yon === "destekliyor" ? "des" : e.yon === "karşı çıkıyor" ? "kar" : "bag"} ${e.onay ? "" : "pending"}">
    <div class="evh">${s ? `<a href="#/kaynak/${s.id}"><b>${esc(s.ad)}</b></a>` : `<b class="muted">kaynak kaydı bulunamadı (${esc(e.kid)})</b>`}${e.koken === "yz" ? ` <span class="chip tiny">YZ önerisi</span>` : ""}</div>
    <div class="muted small">${[e.sinif, s ? catName(s.kategori) : "", s && s.yayin_tarihi, e.bolum && "bölüm: " + e.bolum, sc ? `kaynak göstergesi ${sc.total}/100` : "", e.guven && "araştırmacı güveni: " + e.guven].filter(Boolean).map(esc).join(" · ")}</div>
    ${e.ozet ? `<div class="md">${mdRender(e.ozet)}</div>` : ""}${e.iliski ? `<div class="small"><b>İddiayla ilişkisi:</b> ${inline(e.iliski)}</div>` : ""}${e.not ? `<div class="small muted"><b>Not:</b> ${inline(e.not)}</div>` : ""}
    ${s && s.url ? `<div class="small"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(clip(s.url, 70))} ↗</a></div>` : ""}
    ${canEdit() ? `<div class="evacts">${e.onay ? "" : `<button class="btn tiny primary" data-act="ev-approve" data-d="${d.id}" data-e="${e.id}">Onayla</button>`}<button class="btn tiny" data-act="ev-edit" data-d="${d.id}" data-e="${e.id}">Düzenle</button><button class="btn tiny" data-act="ev-del" data-d="${d.id}" data-e="${e.id}">Sil</button></div>` : ""}</div>`;
}
function viewIddia(key) {
  let c = DB.claimByKey.get(key), d = c ? c.dossier : DB.dossiers.get(key);
  if (!c && !d) return `<div class="empty">İddia bulunamadı. Not dışarıda değişmiş olabilir; <a href="#/iddialar">iddia listesine dön</a>.</div>`;
  const title = d ? d.baslik : clip(unlink(c.text), 90); const text = c ? c.text : d.metin;
  const evs = d ? d.ev : [], ok = evs.filter(e => e.onay), pend = evs.filter(e => !e.onay);
  const col = (yon, label, cls) => { const a = ok.filter(e => e.yon === yon); return `<div class="evcol evc-${cls}"><h3>${label} <span class="cnt">${a.length}</span></h3>${a.map(e => evCard(d, e)).join("") || `<div class="empty small">Kayıt yok.</div>`}</div>`; };
  const sim = c ? similarClaims(c, 8) : []; const clusters = DB.clusters.filter(k => d && k.iddialar.includes(d.id));
  const notes = d ? [...DB.defter.values()].filter(n => n.iddialar.includes(d.id)) : [];
  const hist = DB.history.filter(h => (d && (h.rel === d.rel || h.oz.includes(d.id))) || (c && h.rel === c.note.rel && h.oz.startsWith(`[${c.ts}]`))).slice(0, 15);
  const E = canEdit(), nDes = ok.filter(e => e.yon === "destekliyor").length, nKar = ok.filter(e => e.yon === "karşı çıkıyor").length, nBag = ok.length - nDes - nKar;
  const kunye = `<div class="kvs">${kvRow("Kaynak video", c ? `<a href="#/video/${enc(c.note.title)}">${esc(c.note.title)}</a> <span class="tsl" ${jumpAttr(c.note.title, c.sec)}>[${c.ts}]</span>` : esc(d.video + " [" + d.zaman + "]"))}
      ${kvRow("İddiayı ortaya atan", c ? (c.who ? inline(c.who) : "anlatıcı") : esc(d.soyleyen))}${kvRow("İlgili", c && c.rel ? inline(c.rel) : "")}
      ${kvRow("Doğruluk durumu", c ? `${stSelect(c)} <span class="muted small">${esc(ST[c.st] ? ST[c.st].desc : "")}</span>` : "")}
      ${kvRow("Araştırma ilerlemesi", d ? (E ? `<select class="inp sm" data-prog="${d.id}">${PROG_KEYS.filter(k => k !== "arastirilmadi").map(k => `<option value="${k}" ${k === d.arastirma ? "selected" : ""}>${PROG[k]}</option>`).join("")}</select>` : progBadge(d.arastirma)) : progBadge("arastirilmadi"))}
      ${d ? kvRow("Kategori", esc(d.kategori)) : ""}${d && c ? kvRow("Dosya bağı", `<span class="muted small">${esc(d.linkHow || "")}${c.bid ? "" : " · iddia satırında kalıcı kimlik yok (isteğe bağlı: Ayarlar → Kimlik geçişi)"}</span>`) : ""}</div>`;
  const denge = d ? `<section class="panel"><h2>Kanıt dengesi</h2>${ok.length ? `<div class="strip tall"><span class="b-des" style="flex:${nDes}"></span><span class="b-cur" style="flex:${nKar}"></span><span class="b-oth" style="flex:${nBag}"></span></div>` : ""}
      <div class="dz-bal"><span><b class="evtag des">${nDes}</b> destekleyen</span><span><b class="evtag kar">${nKar}</b> karşı çıkan</span><span><b class="evtag bag">${nBag}</b> bağlam</span></div>
      <p class="muted small">${!ok.length ? "Henüz kanıt bağlanmadı." : nDes && !nKar ? "Yalnız destekleyen kanıt var; karşı görüş aranmadı." : nKar && !nDes ? "Yalnız karşı çıkan kanıt var." : "Kanıt sayısı doğruluğu göstermez; her kaynağın güvenilirliğine ayrıca bak."}${pend.length ? ` ${pend.length} öneri onay bekliyor.` : ""}</p></section>` : "";
  return `<div class="crumb"><a href="#/iddialar">İddialar</a> /${c ? ` <a href="#/video/${enc(c.note.title)}">${esc(clip(c.note.title, 50))}</a> /` : ""}</div>
  ${pageHead(title, d ? `Araştırma dosyası ${d.id} · ilk kayıt ${esc(d.ilk_kayit)} · son araştırma ${esc(d.son_arastirma)}` : "Bu iddia için araştırma dosyası henüz açılmadı",
    d && E ? `<button class="btn primary" data-act="ev-add" data-d="${d.id}">Kanıt ekle</button><button class="btn" data-act="dossier-edit" data-d="${d.id}">Dosyayı düzenle</button><button class="btn" data-act="queue-add" data-konu="${esc(title)}" data-bag="${d.id}">Kuyruğa ekle</button><button class="btn" data-act="defter-new" data-claim="${d.id}">Not yaz</button><button class="btn" data-act="raw-edit" data-rel="${esc(d.rel)}" data-title="${esc(title)}">Ham</button>` : (!d && E ? `<button class="btn primary" data-act="dossier-open" data-key="${esc(c.key)}">Araştırma dosyası aç</button>` : ""))}
  ${!c ? `<div class="callout warn">Bu dosyanın bağlı olduğu iddia satırı video notunda bulunamadı (satır silinmiş ya da kimliği kaldırılmış olabilir). Dosya içeriği korunuyor.</div>` : ""}
  <div class="dz"><div class="dz-main"><section class="panel dz-claim"><div class="rc-eyebrow">Videoda söylenen</div><blockquote class="claim">${inline(text)}</blockquote>
    ${c && c.conflict ? `<div class="conflict"><b>Çelişki:</b> ${inline(c.conflict)}</div>` : ""}</section>
  ${!d ? `<div class="callout">Araştırma dosyası; sade açıklama, destekleyen ve karşı çıkan kanıtlar, kaynaklar ve araştırmacı değerlendirmesini bu iddiaya bağlar. ${E ? "Açmak için sağ üstteki düğmeyi kullan; video notu değişmez, dosya ayrı bir kayıt olarak 40-Kanitlar altına yazılır." : "Dosya açmak için yerel sürümü kullan."}</div>` : `
  <section class="panel"><h2>Sade açıklama</h2><div class="md">${d.sade ? mdRender(d.sade) : `<span class="muted">Henüz yazılmadı.</span>`}</div></section>
  <section class="panel"><h2>Kanıtlar <span class="cnt">${ok.length}</span></h2>
    <div class="cols c3 evcols">${col("destekliyor", "Destekleyen", "des")}${col("karşı çıkıyor", "Karşı çıkan", "kar")}${col("bağlam", "Bağlam / nötr", "bag")}</div>
    ${pend.length ? `<h3>Onay bekleyen öneriler <span class="cnt">${pend.length}</span></h3><div class="muted small">Yapay zekâ ya da toplu aktarımla gelen kayıtlar. Onaylanana kadar hiçbir sayıma girmez.</div>${pend.map(e => evCard(d, e)).join("")}` : ""}</section>
  <section class="panel"><h2>Araştırmacı değerlendirmesi</h2><dl class="qa">${EVAL_Q.map(qq => `<dt>${esc(qq)}</dt><dd>${d.eval[qq] ? mdRender(d.eval[qq]) : `<span class="muted">—</span>`}</dd>`).join("")}</dl>
    ${d.notlar ? `<h3>Notlar</h3><div class="md">${mdRender(d.notlar)}</div>` : ""}</section>`}
  ${c ? `<section class="panel"><h2>Benzer iddialar <span class="muted small">otomatik öneri; aynı iddia olduğu varsayılmaz</span></h2>
    ${sim.length ? `<div class="clist">${sim.map(x => `<div class="simrow"><span class="score" title="Benzerlik">${Math.min(100, Math.round(x.s * 100))}</span>${claimRow(x.c)}</div>`).join("")}</div>${E ? `<p><button class="btn" data-act="cluster-new" data-keys="${esc([c.key, ...sim.slice(0, 5).map(x => x.c.key)].join("|"))}">Seçerek karşılaştırma kümesi oluştur</button></p>` : ""}` : `<div class="empty">Benzer iddia bulunamadı.</div>`}</section>` : ""}
  </div><aside class="dz-rail"><section class="panel"><h2>Künye</h2>${kunye}</section>${denge}${notes.length || clusters.length ? `<section class="panel"><h2>Bağlantılar</h2>${notes.map(n => `<a class="chip" href="#/defter/${n.id}">${esc(DEFTER_TUR[n.tur])}: ${esc(n.title)}</a>`).join("")}${clusters.map(k => `<a class="chip" href="#/karsilastir?tab=kume&k=${k.id}">Küme: ${esc(k.baslik)}</a>`).join("")}</section>` : ""}${hist.length ? `<section class="panel"><h2>Değişiklik geçmişi</h2>${histList(hist)}</section>` : ""}</aside></div>`;
}
ACT["dossier-open"] = async el => { const c = DB.claimByKey.get(el.dataset.key); const id = await openDossier(c); toast("Araştırma dosyası açıldı"); location.hash = "#/iddia/" + id; render(); };
ACT["dossier-edit"] = el => {
  const d = DB.dossiers.get(el.dataset.d); const cats = uniq([...Object.values(KONU), ...[...DB.dossiers.values()].map(x => x.kategori).filter(Boolean)]);
  const F = [{ k: "baslik", label: "İddia başlığı", value: d.baslik, wide: true }, { k: "kategori", label: "Kategori", value: d.kategori, list: "dl-cat" }, { k: "arastirma", label: "Araştırma ilerlemesi", type: "select", value: d.arastirma, opts: PROG_KEYS.filter(k => k !== "arastirilmadi").map(k => [k, PROG[k]]) },
  { k: "sade", label: "Sade açıklama (iddia tam olarak ne söylüyor?)", type: "textarea", rows: 3, value: d.sade }, { type: "head", label: "Araştırmacı değerlendirmesi" },
  ...EVAL_Q.map((qq, i) => ({ k: "q" + i, label: qq, type: "textarea", rows: 2, value: d.eval[qq] || "" })), { k: "notlar", label: "Notlar", type: "textarea", rows: 3, value: d.notlar }];
  modal({ title: "İddia dosyası", wide: true, html: formHtml(F) + `<datalist id="dl-cat">${cats.map(x => `<option value="${esc(x)}">`).join("")}</datalist>`, buttons: [{ label: "Vazgeç" }, { label: "Kaydet", primary: true, act: async m => { const v = formRead(m, F); const before = `${PROG[d.arastirma]} · ${d.eval[EVAL_Q[5]] || ""}`; Object.assign(d, { baslik: v.baslik || d.baslik, kategori: v.kategori, arastirma: v.arastirma, sade: v.sade, notlar: v.notlar }); EVAL_Q.forEach((qq, i) => d.eval[qq] = v["q" + i]); await saveDossier(d, "degerlendirme", d.baslik + " (" + d.id + ")", before, `${PROG[d.arastirma]} · ${d.eval[EVAL_Q[5]] || ""}`); commit("Dosya kaydedildi"); } }] });
};
function evForm(d, e) {
  const names = [...DB.sources.values()].map(s => s.ad).sort(cmpTr); const s = e ? DB.sources.get(e.kid) : null;
  const F = [{ k: "yon", label: "Kanıtın yönü", type: "select", value: e ? e.yon : "destekliyor", opts: EV_DIR }, { k: "sinif", label: "Kanıt türü", type: "select", value: e ? e.sinif : EV_CLASS[1], opts: EV_CLASS },
  { k: "kaynak", label: "Kaynak adı", value: s ? s.ad : "", list: "dl-src", wide: true, hint: "Arşivdeki bir kaynağı seç ya da yeni bir ad yaz. Aynı ad ya da aynı URL varsa yeniden oluşturulmaz." },
  { type: "head", label: "Kaynak arşivde yoksa (yeni kayıt açılır)" }, { k: "kategori", label: "Kaynak kategorisi", type: "select", value: 7, opts: SRC_CAT.map(c => [c[0], `${c[0]}. ${c[1]}`]) }, { k: "url", label: "Bağlantı (URL)", type: "url" }, { k: "yazar", label: "Yazar / kurum" }, { k: "yayin", label: "Yayın tarihi", ph: "1999 ya da 1999-07-08" },
  { type: "head", label: "Bu iddiayla ilgisi" }, { k: "bolum", label: "İlgili bölüm / sayfa / dakika", value: e ? e.bolum : "" }, { k: "guven", label: "Güvenilirlik değerlendirmen", type: "select", value: e ? e.guven : "", opts: SRC_GUVEN.map(x => [x, x || "—"]) },
  { k: "ozet", label: "Kanıtın kısa özeti", type: "textarea", value: e ? e.ozet : "" }, { k: "iliski", label: "Kanıtın iddiayla ilişkisi (neyi gösteriyor, neyi göstermiyor?)", type: "textarea", value: e ? e.iliski : "" }, { k: "not", label: "Kişisel not", type: "textarea", rows: 2, value: e ? e.not : "" }];
  modal({
    title: e ? "Kanıtı düzenle" : "Kanıt ekle", wide: true, html: formHtml(F) + `<datalist id="dl-src">${names.map(x => `<option value="${esc(x)}">`).join("")}</datalist>`, buttons: [{ label: "Vazgeç" }, {
      label: "Kaydet", primary: true, act: async m => {
        const v = formRead(m, F); if (!v.kaynak) { toast("Kaynak adı gerekli.", "err"); return false; }
        let src = findSourceDup(v.kaynak, v.url);
        if (!src) { src = await saveSource({ ad: v.kaynak, yazar: v.yazar, kategori: +v.kategori, yayin_tarihi: v.yayin, url: v.url, erisim_tarihi: v.url ? today() : "", dosya: "", olcutler: [], guven: "", aliases: [], aciklama: "", gerekce: "", not: "", ilgili: "" }); rebuild(); d = DB.dossiers.get(d.id); if (e) e = d.ev.find(x => x.id === e.id); }
        const rec = { id: e ? e.id : genId("e"), yon: v.yon, sinif: v.sinif, kid: src.id, bolum: v.bolum, ozet: v.ozet, iliski: v.iliski, guven: v.guven, not: v.not, koken: e ? e.koken : "elle", onay: e ? e.onay : true, eklendi: e ? e.eklendi : today() };
        if (e) d.ev[d.ev.indexOf(e)] = rec; else d.ev.push(rec);
        await saveDossier(d, e ? "kanit-guncellendi" : "kanit-eklendi", `${d.baslik} (${d.id})`, "", `${rec.yon}: ${src.ad}`); commit(e ? "Kanıt güncellendi" : "Kanıt eklendi");
      }
    }]
  });
}
ACT["ev-add"] = el => evForm(DB.dossiers.get(el.dataset.d), null);
ACT["ev-edit"] = el => { const d = DB.dossiers.get(el.dataset.d); evForm(d, d.ev.find(e => e.id === el.dataset.e)); };
ACT["ev-del"] = async el => { const d = DB.dossiers.get(el.dataset.d); const e = d.ev.find(x => x.id === el.dataset.e); const s = DB.sources.get(e.kid); if (!await confirmBox(`Bu kanıt kaydı dosyadan kaldırılsın mı?\n${s ? s.ad : e.kid}\n(Kaynak kaydı arşivde kalır.)`, "Kaldır", true)) return; d.ev = d.ev.filter(x => x !== e); await saveDossier(d, "kanit-silindi", `${d.baslik} (${d.id})`, `${e.yon}: ${s ? s.ad : e.kid}`, "kaldırıldı"); commit("Kanıt kaldırıldı"); };
ACT["ev-approve"] = async el => { const d = DB.dossiers.get(el.dataset.d); const e = d.ev.find(x => x.id === el.dataset.e); e.onay = true; await saveDossier(d, "kanit-onaylandi", `${d.baslik} (${d.id})`, "öneri", "onaylandı"); commit("Öneri onaylandı"); };

/* ================== 4. Kanıtlar ve Kaynaklar ================== */
function viewKaynaklar(q) {
  const tab = q.get("tab") || "arsiv"; const srcs = [...DB.sources.values()]; const allEv = [...DB.dossiers.values()].flatMap(d => d.ev.map(e => ({ d, e })));
  const head = pageHead("Kanıtlar ve Kaynaklar", `${srcs.length} kaynak kaydı · ${allEv.length} kanıt bağlantısı · kaynağın güvenilirliği ile iddianın doğruluğu ayrı değerlendirilir`, canEdit() ? `<button class="btn primary" data-act="src-new">Kaynak ekle</button>` : "") + tabsHtml("kaynaklar", q, "tab", [["arsiv", "Kaynak arşivi", srcs.length], ["kanit", "Kanıtlar", allEv.length], ["rehber", "Güvenilirlik rehberi"]]);
  if (tab === "rehber") return head + `<div class="cols c2"><section class="panel"><h2>Kaynak kategorileri</h2><table class="tbl flat"><tr><th>#</th><th>Kategori</th><th class="num">Gösterge tabanı</th></tr>${SRC_CAT.map(c => `<tr><td>${c[0]}</td><td>${esc(c[1])}</td><td class="num">${c[2]}</td></tr>`).join("")}</table>
    <h3>Ölçütler</h3><table class="tbl flat">${SRC_CRIT.map(c => `<tr><td>${esc(c[1])}</td><td class="num">${c[2] > 0 ? "+" : ""}${c[2]}</td></tr>`).join("")}</table>
    <p class="muted small">Gösterge = kategori tabanı + işaretlenen ölçütler (0–100). Yalnızca bir başlangıç noktasıdır: kaynak türü tek başına doğruluk garantisi değildir, hakemli bir yayın da yanılabilir, bir tanıklık da doğru çıkabilir. Kendi değerlendirmeni “araştırmacı güveni” ve “güvenilirlik gerekçesi” alanlarına yaz.</p></section>
    <section class="panel"><h2>Doğruluk durumları</h2><dl class="qa">${ST_KEYS.map(k => `<dt>${stBadge(k)}</dt><dd>${esc(ST[k].desc)}</dd>`).join("")}</dl>
    <h2>Araştırma ilerlemesi</h2><p class="muted small">Doğruluk durumundan bağımsızdır: bir iddia “doğrulanmadı” durumundayken araştırması “tamamlandı” olabilir (yeterli kanıt bulunamadığı sonucuna varılmıştır).</p><div class="chips">${PROG_KEYS.map(progBadge).join(" ")}</div>
    <h2>Kanıt yönleri</h2><p class="muted small">Destekleyen · karşı çıkan · bağlam. Yapay zekâ ya da toplu aktarımla gelen kanıtlar “onay bekleyen öneri” olarak durur; sen onaylamadan hiçbir sayıma girmez.</p></section></div>`;
  if (tab === "kanit") {
    const s = fold(q.get("q") || ""), yon = q.get("yon") || ""; const list = allEv.filter(x => (!yon || x.e.yon === yon) && (!s || fold(x.d.baslik + " " + x.e.ozet + " " + (DB.sources.get(x.e.kid) || {}).ad).includes(s)));
    return head + `<div class="toolbar"><input class="inp grow" data-q="q" placeholder="Kanıtlarda ara…" value="${esc(q.get("q") || "")}"><select class="inp" data-q="yon"><option value="">Tüm yönler</option>${EV_DIR.map(x => `<option ${x === yon ? "selected" : ""}>${x}</option>`).join("")}</select></div>
    <table class="tbl rows"><tr><th>Yön</th><th>Kaynak</th><th>Tür</th><th>İddia</th><th>Özet</th><th></th></tr>${list.map(({ d, e }) => { const src = DB.sources.get(e.kid); return `<tr><td><span class="evtag ${e.yon === "destekliyor" ? "des" : e.yon === "karşı çıkıyor" ? "kar" : "bag"}">${esc(e.yon)}</span></td><td>${src ? `<a href="#/kaynak/${src.id}">${esc(clip(src.ad, 50))}</a>` : esc(e.kid)}</td><td class="small">${esc(e.sinif)}</td><td><a href="#/iddia/${d.id}">${esc(clip(d.baslik, 70))}</a></td><td class="small">${esc(clip(e.ozet, 110))}</td><td>${e.onay ? "" : `<span class="chip tiny">onay bekliyor</span>`}</td></tr>`; }).join("") || `<tr><td colspan="6" class="empty">Henüz kanıt kaydı yok. Bir iddia dosyası açıp “Kanıt ekle” ile başla.</td></tr>`}</table>`;
  }
  const s = fold(q.get("q") || ""), kat = q.get("kat") || "", sort = q.get("sort") || "ad";
  let list = srcs.filter(x => (!kat || (kat === "akademik" ? x.kategori <= 3 : x.kategori === +kat)) && (!s || fold(x.ad + " " + x.yazar + " " + x.url + " " + x.aciklama).includes(s)));
  const use = x => (DB.evBySource.get(x.id) || []).length;
  list.sort(sort === "kullanim" ? (a, b) => use(b) - use(a) : sort === "puan" ? (a, b) => sourceScore(b).total - sourceScore(a).total : sort === "yeni" ? (a, b) => (b.eklendi || "").localeCompare(a.eklendi || "") : (a, b) => cmpTr(a.ad, b.ad));
  return head + `<div class="toolbar"><input class="inp grow" data-q="q" placeholder="Kaynak adı, yazar, bağlantı ara…" value="${esc(q.get("q") || "")}">
    <select class="inp" data-q="kat"><option value="">Tüm kategoriler</option><option value="akademik" ${kat === "akademik" ? "selected" : ""}>Akademik (1–3)</option>${SRC_CAT.map(c => `<option value="${c[0]}" ${String(c[0]) === kat ? "selected" : ""}>${c[0]}. ${esc(c[1])}</option>`).join("")}</select>
    <select class="inp" data-q="sort">${[["ad", "Ada göre"], ["kullanim", "Kullanım sayısına göre"], ["puan", "Göstergeye göre"], ["yeni", "Önce yeni eklenenler"]].map(([v, l]) => `<option value="${v}" ${v === sort ? "selected" : ""}>${l}</option>`).join("")}</select>
    <button class="btn" data-act="export-sources">Dışa aktar</button></div>
  <table class="tbl rows"><tr><th>Kaynak</th><th>Yazar / kurum</th><th>Kategori</th><th>Yayın</th><th class="num">Gösterge</th><th>Güven</th><th class="num">Kullanım</th></tr>
  ${list.map(x => `<tr data-go="#/kaynak/${x.id}"><td><a href="#/kaynak/${x.id}"><b>${esc(x.ad)}</b></a>${x.url ? ` <span class="muted small">↗</span>` : ""}${x.dosya ? ` <span class="muted small">PDF</span>` : ""}</td><td>${esc(x.yazar)}</td><td class="small">${x.kategori}. ${esc(catName(x.kategori))}</td><td>${esc(x.yayin_tarihi)}</td><td class="num"><span class="scm" title="Güvenilirlik göstergesi (0–100): kaynağın türü ve ölçütlerinden; iddianın doğruluğunu göstermez"><i style="width:${sourceScore(x).total}%"></i></span>${sourceScore(x).total}</td><td>${esc(x.guven)}</td><td class="num">${use(x)}</td></tr>`).join("") || `<tr><td colspan="7" class="empty">${srcs.length ? "Sonuç yok." : "Henüz kaynak kaydı yok. “Kaynak ekle” ile web bağlantısı, makale, resmî belge ya da kitap kaydedebilirsin; Kitaplık’taki bir kitabı da tek tıkla kaynak kaydına çevirebilirsin."}</td></tr>`}</table>`;
}
function srcFields(s) {
  s = s || {}; return [{ k: "ad", label: "Kaynak adı", value: s.ad, wide: true }, { k: "yazar", label: "Yazar veya kurum", value: s.yazar }, { k: "kategori", label: "Kaynak türü", type: "select", value: s.kategori || 7, opts: SRC_CAT.map(c => [c[0], `${c[0]}. ${c[1]}`]) },
  { k: "yayin_tarihi", label: "Yayın tarihi", value: s.yayin_tarihi, ph: "1999 ya da 1999-07-08" }, { k: "erisim_tarihi", label: "Erişim tarihi", type: "date", value: s.erisim_tarihi || today() }, { k: "url", label: "Bağlantı (URL)", type: "url", value: s.url, wide: true },
  { k: "olcutler", label: "Güvenilirlik ölçütleri", type: "checks", value: s.olcutler || [], opts: SRC_CRIT.map(c => [c[0], `${c[1]} (${c[2] > 0 ? "+" : ""}${c[2]})`]) }, { k: "guven", label: "Araştırmacı güveni (senin değerlendirmen)", type: "select", value: s.guven || "", opts: SRC_GUVEN.map(x => [x, x || "—"]) }, { k: "aliases", label: "Diğer adlar (virgülle)", value: (s.aliases || []).join(", ") },
  { k: "aciklama", label: "Açıklama", type: "textarea", value: s.aciklama }, { k: "gerekce", label: "Güvenilirlik gerekçesi", type: "textarea", value: s.gerekce }, { k: "not", label: "Araştırmacı notu", type: "textarea", rows: 2, value: s.not }, { k: "ilgili", label: "İlgili kişi, olay, video (her satıra bir [[ad]])", type: "textarea", rows: 2, value: s.ilgili }];
}
function srcForm(s, preset) {
  const F = srcFields(s || preset);
  modal({
    title: s ? "Kaynağı düzenle" : "Kaynak ekle", wide: true, html: formHtml(F), buttons: [{ label: "Vazgeç" }, {
      label: "Kaydet", primary: true, act: async m => {
        const v = formRead(m, F); if (!v.ad) { toast("Kaynak adı gerekli.", "err"); return false; }
        const dup = findSourceDup(v.ad, v.url, s && s.id); if (dup) { toast(`Bu kaynak zaten arşivde: “${dup.ad}”. Aynı kaynak tekrar oluşturulmaz.`, "err"); return false; }
        const rec = Object.assign({}, s || { dosya: "", extra: [] }, v, { kategori: +v.kategori, aliases: v.aliases.split(",").map(x => x.trim()).filter(Boolean) });
        await saveSource(rec); commit(s ? "Kaynak güncellendi" : "Kaynak eklendi"); if (!s) location.hash = "#/kaynak/" + rec.id;
      }
    }]
  });
}
ACT["src-new"] = () => srcForm(null);
ACT["src-edit"] = el => srcForm(DB.sources.get(el.dataset.id));
ACT["src-del"] = async el => { const s = DB.sources.get(el.dataset.id); const n = (DB.evBySource.get(s.id) || []).length; if (n) { toast(`Bu kaynak ${n} kanıtta kullanılıyor. Önce o kanıt kayıtlarını kaldır ya da başka kaynağa bağla.`, "err"); return; } if (!await confirmBox(`“${s.ad}” kaynak kaydı silinsin mi? Bir kopyası 80-Gecmis/surumler altında saklanır.`, "Sil", true)) return; await removeSource(s); location.hash = "#/kaynaklar"; commit("Kaynak silindi"); };
ACT["src-pdf"] = el => { const s = DB.sources.get(el.dataset.id); const inp = document.createElement("input"); inp.type = "file"; inp.accept = "application/pdf,.pdf"; inp.onchange = async () => { try { const f = inp.files[0]; if (!f) return; store.guard(); const rel = `${DIRS.ekler}/${s.id} ${fileSafe(f.name)}`; await store.be.write(rel, f); s.dosya = rel; await saveSource(s); commit("PDF eklendi"); } catch (e) { showError(e); } }; inp.click(); };
ACT["src-open-pdf"] = async el => { try { const f = await store.be.file(el.dataset.rel); window.open(URL.createObjectURL(new Blob([f], { type: "application/pdf" })), "_blank"); } catch (e) { toast("Dosya açılamadı. PDF ekleri yalnız yerel sürümde ve klasör bağlıyken açılır.", "err"); } };
function viewKaynak(id) {
  const s = DB.sources.get(id); if (!s) return `<div class="empty">Kaynak kaydı bulunamadı.</div>`;
  const sc = sourceScore(s), uses = DB.evBySource.get(s.id) || [], E = canEdit(); const hist = DB.history.filter(h => h.rel === s.rel).slice(0, 10);
  const rel = uniq([...s.ilgili.matchAll(/\[\[([^\]|]+)/g)].map(m => m[1]));
  return `<div class="crumb"><a href="#/kaynaklar">Kanıtlar ve Kaynaklar</a> /</div>${pageHead(s.ad, `${esc(catName(s.kategori))}${s.yazar ? " · " + esc(s.yazar) : ""}${s.yayin_tarihi ? " · " + esc(s.yayin_tarihi) : ""} · ${s.id}`,
    E ? `<button class="btn" data-act="src-edit" data-id="${s.id}">Düzenle</button><button class="btn" data-act="src-pdf" data-id="${s.id}">PDF ekle</button><button class="btn" data-act="src-del" data-id="${s.id}">Sil</button>` : "")}
  <div class="cols c2"><section class="panel"><div class="kvs">${kvRow("Yazar / kurum", esc(s.yazar))}${kvRow("Kaynak türü", `${s.kategori}. ${esc(catName(s.kategori))}`)}${kvRow("Yayın tarihi", esc(s.yayin_tarihi))}${kvRow("Bağlantı", s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(clip(s.url, 80))} ↗</a>` : "")}${kvRow("Erişim tarihi", esc(s.erisim_tarihi))}${kvRow("Ek dosya", s.dosya ? `<a data-act="src-open-pdf" data-rel="${esc(s.dosya)}">${esc(s.dosya.split("/").pop())}</a>` : "")}${kvRow("Diğer adlar", esc(s.aliases.join(", ")))}${kvRow("İlgili", rel.map(x => `<a class="chip" href="${routeFor(x)}">${esc(x)}</a>`).join(""))}</div>
      <h3>Açıklama</h3><div class="md">${s.aciklama ? mdRender(s.aciklama) : `<span class="muted">—</span>`}</div>${s.not ? `<h3>Araştırmacı notu</h3><div class="md">${mdRender(s.not)}</div>` : ""}</section>
    <section class="panel"><h2>Güvenilirlik</h2><div class="scorebox"><b>${sc.total}</b><span>/100 gösterge</span></div>
      <table class="tbl flat">${sc.parts.map(p => `<tr><td>${esc(p[0])}</td><td class="num">${p[1] > 0 ? "+" : ""}${p[1]}</td></tr>`).join("")}</table>
      <div class="kvs">${kvRow("Araştırmacı güveni", esc(s.guven))}</div><h3>Güvenilirlik gerekçesi</h3><div class="md">${s.gerekce ? mdRender(s.gerekce) : `<span class="muted">Henüz yazılmadı.</span>`}</div>
      <p class="muted small">Gösterge yalnız kaynağın türü ve işaretlenen ölçütlerden hesaplanır; bu kaynağa dayanan iddiaların doğruluğunu göstermez.</p></section></div>
  <section class="panel"><h2>Kullanım geçmişi <span class="cnt">${uses.length}</span></h2>
    ${uses.length ? `<table class="tbl rows"><tr><th>Yön</th><th>İddia</th><th>Video</th><th>Bölüm</th><th>Eklendi</th></tr>${uses.map(({ d, ev }) => `<tr><td><span class="evtag ${ev.yon === "destekliyor" ? "des" : ev.yon === "karşı çıkıyor" ? "kar" : "bag"}">${esc(ev.yon)}</span></td><td><a href="#/iddia/${d.id}">${esc(clip(d.baslik, 80))}</a></td><td class="small"><a href="#/video/${enc(d.video)}">${esc(clip(d.video, 50))}</a></td><td class="small">${esc(ev.bolum)}</td><td class="small muted">${esc(ev.eklendi)}</td></tr>`).join("")}</table>` : `<div class="empty">Bu kaynak henüz bir iddiaya kanıt olarak bağlanmadı.</div>`}</section>
  ${hist.length ? `<section class="panel"><h2>Değişiklik geçmişi</h2>${histList(hist)}</section>` : ""}`;
}
