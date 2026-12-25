"use strict";
/* ================== Merak Dolabı ==================
   Üç katman: (1) hazır ve kullanıcının eklediği kartlar, (2) arşivdeki verilerden hesaplanan bağlantılar,
   (3) Zaman Köprüsü. Kart metinleri curiosities-data.js içindedir; kullanıcı kartları 60-Arastirma/_Merak.md dosyasında durur. */

/* ---------- veri ---------- */
const allCuriosities = () => [...CURIOSITIES, ...DB.curiosities];
const findCuriosity = id => allCuriosities().find(c => c.id === id);
const canonicalName = name => DB.alias.get(fold(name)) || name;
/* Verilen adlarla ilgili kartlar; ilgi listesinde öne yazılan ad daha güçlü bağ sayılır. */
function curiositiesFor(names, limit = 2) {
  const wanted = new Set([...names].map(n => fold(canonicalName(n)))); if (!wanted.size) return [];
  return allCuriosities().map(c => ({ c, score: c.related.reduce((sum, name, i) => sum + (wanted.has(fold(canonicalName(name))) ? 1 / (i + 1) : 0), 0) }))
    .filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map(x => x.c);
}
const dayNumber = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400e3); };
let dailyOffset = 0;   // “Başka bir tane” düğmesi bu oturumda sırayı ilerletir
function dailyCuriosity(pool = allCuriosities()) {
  const ordered = [...pool].sort((a, b) => hash32(a.id) < hash32(b.id) ? -1 : 1);   // sabit ama tahmin edilmeyen sıra; hepsi görülmeden tekrar etmez
  return ordered[(dayNumber() + dailyOffset) % ordered.length];
}
const KEPT_KEY = "iby_merak";
function keptCuriosities() { try { return new Set(JSON.parse(localStorage.getItem(KEPT_KEY) || "[]")); } catch (e) { return new Set(); } }

/* ---------- Zaman Köprüsü ---------- */
/* Takvimde 0 yılı yoktur; M.Ö.'den M.S.'ye geçerken bir yıl düşülür. */
const yearsBetween = (from, to) => { const a = Math.trunc(from), b = Math.trunc(to); return b - a - (a < 0 && b > 0 ? 1 : 0); };
const bridgePoints = ids => ids.map(id => TIME_ANCHORS.find(a => a.id === id));
const BRIDGE_MIN_SHARE = 7;   // yüzde; daha dar bir kemer görünmez olurdu
/* Üç olayı gerçek ölçekli iki kemer olarak çizer. Kısa kemer vurgulanır: ortadaki olay o tarafa daha yakındır. */
function timeBridge(points) {
  const [first, middle, last] = [...points].sort((a, b) => a.year - b.year);
  const left = yearsBetween(first.year, middle.year), right = yearsBetween(middle.year, last.year), total = left + right;
  if (left <= 0 || right <= 0) return `<div class="empty">Köprü kurmak için üç farklı yıl gerekir.</div>`;
  const share = Math.min(100 - BRIDGE_MIN_SHARE, Math.max(BRIDGE_MIN_SHARE, left / total * 100)), pier = share * 10;
  const arch = (from, to, near) => { const g = 7, r = (to - from) / 2 - g; return `<path class="${near ? "near" : ""}" d="M${from + g} 100 A${r} 74 0 0 1 ${to - g} 100Z"/>`; };
  const span = (years, width, near) => `<span class="${near ? "near" : ""}" style="width:${width}%"><b>${nf(years)}</b> yıl</span>`;
  const verdict = left === right ? `Ortadaki olay iki uca da eşit uzaklıkta: ${nf(left)} yıl.`
    : `Altın kemer <b>${esc((left < right ? first : last).label)}</b> tarafında: ortadaki an o uca ${nf(Math.abs(left - right))} yıl daha yakın.`;
  const end = (p, cls) => `<div class="tb-end ${cls}"><b>${yearLabel(p.year)}</b><span>${esc(p.label)}</span></div>`;
  return `<figure class="tb"><div class="tb-mid ${share > 60 ? "to-left" : share < 40 ? "to-right" : ""}" style="--at:${share}%"><b>${yearLabel(middle.year)}</b><span>${esc(middle.label)}</span></div>
    <div class="tb-deck"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><rect class="deck" width="1000" height="100"/>${arch(0, pier, left < right)}${arch(pier, 1000, right < left)}<line x1="${pier}" x2="${pier}" y1="0" y2="100"/></svg>
      <div class="tb-spans">${span(left, share, left < right)}${span(right, 100 - share, right < left)}</div></div>
    <div class="tb-ends">${end(first, "")}${end(last, "last")}</div><figcaption>${verdict}</figcaption></figure>`;
}

/* ---------- kart bileşeni ---------- */
const kindBadge = kind => `<span class="ck ck-${kind}" title="${esc(CURIOSITY_KINDS[kind].desc)}">${CURIOSITY_KINDS[kind].label}</span>`;
function curiosityCard(c, { bridge = true, eyebrow = "", extra = "" } = {}) {
  const kept = keptCuriosities().has(c.id), [sourceName, sourceUrl] = c.source;
  const links = c.related.map(canonicalName).filter(name => DB.ents.has(name)).slice(0, 4);
  return `<article class="wn" id="wn-${esc(c.id)}"><header>${eyebrow ? `<span class="wn-eye">${eyebrow}</span>` : `<span class="wn-topic">${esc(c.topic)}</span>`}${kindBadge(c.kind)}
      <button class="wn-keep ${kept ? "on" : ""}" data-act="curiosity-keep" data-id="${esc(c.id)}" aria-pressed="${kept}" title="${kept ? "Sakladıklarından çıkar" : "Sakla (bu cihazda)"}">${icon("yildiz")}</button></header>
    <h3>${esc(c.title)}</h3><p>${esc(c.text)}</p>${bridge && c.bridge ? timeBridge(bridgePoints(c.bridge)) : ""}
    ${links.length ? `<div class="wn-links"><span>Arşivinde:</span>${links.map(entChip).join("")}</div>` : ""}
    <footer>${sourceUrl ? `<a href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer">Kaynak: ${esc(sourceName || sourceUrl)} ↗</a>` : `<span>${sourceName ? "Kaynak: " + esc(sourceName) : "Kaynak yazılmadı"}</span>`}<span class="grow"></span>
      ${canEdit() ? `<button class="btn tiny ghost" data-act="curiosity-note" data-id="${esc(c.id)}">Deftere not al</button>${c.custom ? `<button class="btn tiny ghost" data-act="curiosity-edit" data-id="${esc(c.id)}">Düzenle</button><button class="btn tiny ghost" data-act="curiosity-del" data-id="${esc(c.id)}">Sil</button>` : ""}` : ""}${extra}</footer></article>`;
}
/* Ayrıntı sayfalarına serpiştirilen bölüm; ilgili kart yoksa hiç yer kaplamaz. */
function curiositySection(names, limit = 2, title = "Biliyor muydun?") {
  const cards = curiositiesFor(names, limit); if (!cards.length) return "";
  return `<section class="wn-sec"><header class="rc-sec"><h2>${title}</h2><span class="muted">bu sayfadaki adlarla ilgili</span><span class="grow"></span><a href="#/merak">Merak Dolabı</a></header><div class="wn-grid ${cards.length === 1 ? "one" : ""}">${cards.map(c => curiosityCard(c)).join("")}</div></section>`;
}
const anotherButton = () => `<button class="btn tiny ghost" data-act="curiosity-next">Başka bir tane</button>`;
const dailyCard = opts => curiosityCard(dailyCuriosity(), Object.assign({ eyebrow: "Günün merakı", extra: anotherButton() }, opts));
/* Boş sonuç ekranı: ne yapılacağını söyler, altına bir merak kartı koyar. */
const emptyWithCuriosity = message => `<div class="empty">${message}</div><div class="wn-solo">${dailyCard({ eyebrow: "Hazır buradayken" })}</div>`;
/* Giriş ekranı herkese açıktır: yalnız hazır kartlar gösterilir, arşivden hiçbir şey okunmaz. */
function loginCuriosity() {
  const c = dailyCuriosity(CURIOSITIES);
  return `<aside class="login-wn"><span class="wn-eye">Günün merakı</span><h2>${esc(c.title)}</h2><p>${esc(c.text)}</p>${c.bridge ? timeBridge(bridgePoints(c.bridge)) : ""}<small>${CURIOSITY_KINDS[c.kind].label} · Kaynak: ${esc(c.source[0])}</small></aside>`;
}

/* ---------- arşivden hesaplanan bağlantılar ---------- */
/* “M.Ö. ~2560”, “M.Ö. 2.600–2.500”, “yaklaşık 1500” gibi serbest metinden tek bir yıl. Süre bildiren ifadeler (… yıl önce, … bin) yıla çevrilmez. */
function parseAcceptedYear(text) {
  const s = unlink(text || ""); if (!s || s === "—" || /milyon|milyar|\bbin\b|yıl önce|yüzyıl|yy\b/i.test(s)) return null;
  const bc = s.match(/M\.?\s?Ö\.?\s*(?:~|≈|yaklaşık|yak\.|c\.)?\s*(\d{1,3}(?:\.\d{3})+|\d{1,5})/i); if (bc) return -Number(bc[1].replace(/\./g, ""));
  const ad = s.match(/(?:^|[^\d.])(\d{3,4})(?![\d.]*\d|\s*(?:yıl|metre|km|m\b|kişi))/); return ad ? Number(ad[1]) : null;
}
function archiveInsights() {
  const out = [], speakers = new Set(DB.speakers.map(s => s.name)), topics = [...DB.ents.values()].filter(e => !speakers.has(e.name));
  const top = (list, score) => list.map(x => [x, score(x)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])[0];
  const gap = top(DB.timelineRaw, t => { const y = parseAcceptedYear(t.accepted); return y == null || t.year == null ? 0 : Math.abs(yearsBetween(Math.min(t.year, y), Math.max(t.year, y))); });
  if (gap) out.push({ title: `Söylenen ile bilinen arasında ${nf(gap[1])} yıl`, text: `“${clip(unlink(gap[0].event), 130)}” için videoda ${yearLabel(gap[0].year)} deniyor; zaman çizelgene yazılan kabul gören tarih: ${clip(unlink(gap[0].accepted), 90)}.`, href: "#/zaman?kabul=1&q=" + enc(clip(unlink(gap[0].event), 30).replace(/…$/, "")), link: "Çizelgede gör", basis: "Zaman çizelgesinde iki tarihi de yazılı kayıtlar arasındaki en büyük fark." });
  const conflicts = e => e.claims.filter(c => c.st === "cel").length + (e.note ? e.note.conflicts.length : 0), disputed = top(topics, conflicts);
  if (disputed && disputed[1] > 1) out.push({ title: `En tartışmalı konun: ${disputed[0].name}`, text: `Hakkında ${nf(disputed[0].claims.length)} iddia var; ${nf(disputed[1])} çelişki kaydı bu ada bağlı.`, href: "#/karsilastir?ad=" + enc(disputed[0].name), link: "Kim ne demiş", basis: "Çelişkili iddialar + videolar arası çelişki kayıtları; anlatıcılar sayılmaz." });
  const pair = videoPairs(1)[0];
  if (pair) out.push({ title: `${pair.a} ile ${pair.b} ayrılmıyor`, text: `İkisi ${nf(pair.n)} videoda birlikte geçiyor. Arşivindeki en güçlü ikili bu.`, href: "#/grafik?f=" + enc("e:" + pair.a), link: "Grafikte gör", basis: "En çok geçen 60 ad arasında: ortak video sayısı, bu sayının daha seyrek geçen adın videolarındaki payıyla çarpılır. Anlatıcılar sayılmaz." });
  const byYear = new Map(); for (const t of DB.timelineRaw) { const y = Math.trunc(t.year); if (y % 100 === 0) continue; (byYear.get(y) || byYear.set(y, []).get(y)).push(t); }   // yuvarlak yıllar tahmindir, rastlantı sayılmaz
  const twins = [...byYear.values()].map(list => { const a = list[0], b = list.find(x => x.video !== a.video && fold(x.event) !== fold(a.event)); return b && [a, b]; }).filter(Boolean);
  if (twins.length) { const [a, b] = twins[dayNumber() % twins.length]; out.push({ title: `Aynı yıl: ${yearLabel(a.year)}`, text: `“${clip(unlink(a.event), 95)}” ve “${clip(unlink(b.event), 95)}”. İki ayrı videodan, aynı yıla düşen iki kayıt.`, href: "#/zaman?q=" + enc(clip(unlink(a.event), 30).replace(/…$/, "")), link: "Çizelgede gör", basis: `Aynı yıla düşen ${nf(twins.length)} çiftten bugünküsü; yuvarlak yıllar (…00) sayılmaz. Aralarında bağ olduğu anlamına gelmez.` }); }
  const book = top(DB.books, b => new Set(b.mentions.map(m => m.video)).size);
  if (book && book[1] > 1) out.push({ title: `En çok anılan kitap: ${book[0].title}`, text: `${book[0].author !== "—" ? book[0].author + " imzalı eser " : "Bu eser "}${nf(book[1])} ayrı videoda anılıyor.`, href: "#/kitaplik?q=" + enc(book[0].title), link: "Kitaplıkta aç", basis: "Kitaplıktaki kayıtların geçtiği farklı video sayısı." });
  return out;
}
const insightCard = x => `<article class="ins"><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p><details><summary>Nasıl hesaplandı?</summary><p>${esc(x.basis)}</p></details><a href="${x.href}">${x.link} →</a></article>`;

/* ---------- sayfa ---------- */
/* Köprü seçicisinde arşivden gelen anlar: tarihli iddialar, olaylar ve yaşam dönemleri (yayın tarihleri değil). */
/* Zaman çizelgesindeki bir kaydın köprü adresindeki kimliği; aralık dışı kayıtlar için boş döner */
const inBridge = t => !["yayin", "video"].includes(t.cat) && Number.isFinite(t.year) && t.year !== 0;
const bridgeId = t => inBridge(t) ? "a" + hash32(Math.trunc(t.year) + t.label) : "";
function bridgeChoices() {
  const archive = timelineItems().filter(inBridge).map(t => ({ id: bridgeId(t), year: Math.trunc(t.year), label: clip(unlink(t.label), 70) }));
  return { known: TIME_ANCHORS, archive: [...new Map(archive.map(x => [x.id, x])).values()] };
}
/* Ortadaki olayın, ilk bakışta “uzak” sanılan son olaya daha yakın olduğu bir üçlü arar. */
function surprisingTriple(pool) {
  for (let i = 0; i < 400; i++) { const t = [0, 1, 2].map(() => pool[Math.floor(Math.random() * pool.length)]).sort((a, b) => a.year - b.year), l = yearsBetween(t[0].year, t[1].year), r = yearsBetween(t[1].year, t[2].year); if (l > r * 1.05 && r > 30 && l < r * 8) return t; }
  return bridgePoints(["pyramid", "cleopatra", "moon"]);
}
function viewBridgeLab(q) {
  const { known, archive } = bridgeChoices(), all = [...known, ...archive], pick = (key, fallback) => all.find(x => x.id === (q.get(key) || fallback)) || known.find(x => x.id === fallback);
  const chosen = [pick("a", "pyramid"), pick("b", "cleopatra"), pick("c", "moon")];
  const option = (x, current) => `<option value="${x.id}" ${x.id === current.id ? "selected" : ""}>${yearLabel(x.year)} · ${esc(x.label)}</option>`;
  const select = (key, label, current) => `<label class="fld"><span>${label}</span><select class="inp" data-q="${key}"><optgroup label="Bilinen anlar">${known.map(x => option(x, current)).join("")}</optgroup>${archive.length ? `<optgroup label="Arşivindeki tarihler">${archive.map(x => option(x, current)).join("")}</optgroup>` : ""}</select></label>`;
  return `<section class="panel tb-lab"><div class="tb-pick">${select("a", "Birinci an", chosen[0])}${select("b", "İkinci an", chosen[1])}${select("c", "Üçüncü an", chosen[2])}<button class="btn primary" data-act="bridge-random">Beni şaşırt</button></div>${timeBridge(chosen)}
    <p class="muted small">Kemerlerin genişliği aradaki yıl sayısıyla orantılıdır; kısa olan altın rengiyle vurgulanır. Payı %${BRIDGE_MIN_SHARE}'nin altında kalan bir kemer görünür kalsın diye biraz geniş çizilir, üstündeki sayı yine gerçektir. Eski tarihler yaklaşıktır. Arşivindeki tarihler videolarda söylenen tarihlerdir, doğrulanmış sayılmaz.</p></section>
  <h2>Hazır köprüler</h2><div class="wn-grid">${CURIOSITIES.filter(c => c.bridge).map(c => curiosityCard(c)).join("")}</div>`;
}
function viewInsights() {
  const list = archiveInsights();
  return `<p class="muted">Bu kartlar internetten değil, senin notlarından hesaplanır. Yeni video ekledikçe değişir.</p>${list.length ? `<div class="ins-grid">${list.map(insightCard).join("")}</div>` : `<div class="empty">Henüz yeterli veri yok. Zaman çizelgesi, kitaplar ve birkaç video notu eklenince burada bağlantılar belirir.</div>`}`;
}
function viewCuriosityCards(q) {
  const s = fold(q.get("q") || ""), kind = q.get("tur") || "", topic = q.get("konu") || "", onlyKept = q.get("sakli") === "1", seed = q.get("kar") || "", focus = q.get("k") || "", kept = keptCuriosities(), all = allCuriosities();
  const list = all.filter(c => (!kind || c.kind === kind) && (!topic || c.topic === topic) && (!onlyKept || kept.has(c.id)) && (!s || fold([c.title, c.text, c.topic, ...c.related].join(" ")).includes(s)));
  if (seed) list.sort((a, b) => hash32(seed + a.id) < hash32(seed + b.id) ? -1 : 1);
  if (focus) list.sort((a, b) => (b.id === focus) - (a.id === focus));
  const toggle = (key, value, on, label) => `<a class="chip ${on ? "on" : ""}" href="${qhref("merak", q, { [key]: on ? "" : value, k: "" })}">${label}</a>`;
  return `<div class="toolbar"><input class="inp grow" data-q="q" placeholder="Kartlarda ara…" value="${esc(q.get("q") || "")}"><select class="inp" data-q="konu" aria-label="Konu"><option value="">Tüm konular</option>${uniq(all.map(c => c.topic)).sort(cmpTr).map(t => `<option ${t === topic ? "selected" : ""}>${esc(t)}</option>`).join("")}</select><button class="btn" data-act="curiosity-shuffle">Karıştır</button></div>
  <div class="toolbar">${Object.entries(CURIOSITY_KINDS).map(([k, v]) => toggle("tur", k, kind === k, `${v.label} <i>${all.filter(c => c.kind === k).length}</i>`)).join("")}${toggle("sakli", "1", onlyKept, `Sakladıklarım <i>${all.filter(c => kept.has(c.id)).length}</i>`)}</div>
  ${list.length ? `<div class="wn-grid">${list.map(c => curiosityCard(c)).join("")}</div>` : `<div class="empty">${onlyKept && !kept.size ? "Henüz kart saklamadın. Beğendiğin kartın yıldızına bas, burada toplansın." : "Bu süzgece uyan kart yok."}</div>`}`;
}
function viewMerak(q) {
  const tab = q.get("tab") || "kartlar";
  return pageHead("Merak Dolabı", "Arşivindeki konulara değen kısa, kaynaklı ve şaşırtıcı bilgiler.", canEdit() ? `<button class="btn primary" data-act="curiosity-new">Kart ekle</button>` : "") +
    tabsHtml("merak", q, "tab", [["kartlar", "Kartlar", allCuriosities().length], ["kopru", "Zaman Köprüsü"], ["arsiv", "Arşivinden"]]) +
    (tab === "kopru" ? viewBridgeLab(q) : tab === "arsiv" ? viewInsights() : viewCuriosityCards(q));
}

/* ---------- eylemler ---------- */
ACT["curiosity-keep"] = el => { const kept = keptCuriosities(), id = el.dataset.id, add = !kept.has(id); add ? kept.add(id) : kept.delete(id); localStorage.setItem(KEPT_KEY, JSON.stringify([...kept])); toast(add ? "Saklandı" : "Sakladıklarından çıkarıldı"); render(true); };
ACT["curiosity-next"] = () => { dailyOffset++; render(true); };
ACT["curiosity-shuffle"] = () => { const { path, q } = parseHash(); location.hash = qhref(path, q, { kar: Math.random().toString(36).slice(2, 7), k: "" }); };
ACT["bridge-random"] = () => { const { known, archive } = bridgeChoices(), [a, b, c] = surprisingTriple(archive.length > 5 && Math.random() < .5 ? [...known, ...archive] : known), { path, q } = parseHash(); location.hash = qhref(path, q, { a: a.id, b: b.id, c: c.id }); };
ACT["curiosity-note"] = el => { const c = findCuriosity(el.dataset.id), names = c.related.map(canonicalName).filter(n => DB.ents.has(n)); defterForm(null, "not", "", { title: c.title, body: `${c.text}\n\nKesinlik: ${CURIOSITY_KINDS[c.kind].label}\nKaynak: ${[c.source[0], c.source[1]].filter(Boolean).join(" — ") || "yazılmadı"}\n${names.length ? "\nİlgili: " + names.map(n => `[[${n}]]`).join(", ") + "\n" : ""}` }); };
function curiosityForm(existing) {
  const c = existing || { kind: "documented", topic: "", title: "", text: "", source: ["", ""], related: [] };
  const fields = [{ k: "title", label: "Başlık", value: c.title, wide: true, ph: "Tek cümlede şaşırtıcı olan ne?" }, { k: "text", label: "Bilgi", type: "textarea", rows: 5, value: c.text, hint: "İki üç kısa cümle yeter." },
    { k: "kind", label: "Kesinlik", type: "select", value: c.kind, opts: Object.entries(CURIOSITY_KINDS).map(([k, v]) => [k, v.label]) }, { k: "topic", label: "Konu", value: c.topic, list: "dl-topic", ph: "Arkeoloji" },
    { k: "sourceName", label: "Kaynağın adı", value: c.source[0] }, { k: "sourceUrl", label: "Kaynağın adresi", type: "url", value: c.source[1], ph: "https://…" }, { k: "related", label: "İlgili adlar (virgülle)", value: c.related.join(", "), wide: true, hint: "Kart, bu adların sayfalarında kendiliğinden görünür." }];
  modal({ title: existing ? "Kartı düzenle" : "Merak kartı ekle", wide: true, html: formHtml(fields) + `<datalist id="dl-topic">${uniq(allCuriosities().map(x => x.topic)).map(t => `<option value="${esc(t)}">`).join("")}</datalist>`, buttons: [{ label: "Vazgeç" }, { label: "Kaydet", primary: true, act: async m => {
    const v = formRead(m, fields); if (!v.title || !v.text) { toast("Başlık ve bilgi gerekli.", "err"); return false; }
    if (v.sourceUrl && !/^https?:\/\//i.test(v.sourceUrl)) { toast("Kaynağın adresi http:// ya da https:// ile başlamalı.", "err"); return false; }
    const record = { id: existing ? existing.id : genId("m"), kind: v.kind, topic: v.topic || "Diğer", title: v.title, text: v.text, source: [v.sourceName, v.sourceUrl], related: v.related.split(",").map(x => x.trim()).filter(Boolean), added: existing ? existing.added : today(), custom: true };
    await saveCuriosity(record, !existing); commit(existing ? "Kart güncellendi" : "Kart eklendi"); if (!existing) location.hash = "#/merak?k=" + record.id;
  } }] });
}
ACT["curiosity-new"] = () => curiosityForm(null);
ACT["curiosity-edit"] = el => curiosityForm(DB.curiosities.find(c => c.id === el.dataset.id));
ACT["curiosity-del"] = async el => { const c = DB.curiosities.find(x => x.id === el.dataset.id); if (!await confirmBox(`“${c.title}” kartı silinsin mi? Dosyanın önceki hâli 80-Gecmis/surumler altında saklanır.`, "Sil", true)) return; await removeCuriosity(c); commit("Kart silindi"); };
