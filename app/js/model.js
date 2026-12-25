"use strict";
/* ================== Sabitler ================== */
const ST = {
  dog: { label: "doğrulanmadı", desc: "Kanıt sunulmamış ya da henüz incelenmemiş. Doğru ya da yanlış olduğu bilinmiyor." },
  cel: { label: "çelişkili", desc: "Videonun kendi içinde, başka bir videoyla ya da yaygın kabul gören kayıtlarla çelişiyor." },
  des: { label: "destekli", desc: "Güvenilir kaynaklarla uyumlu. Bu, bilimsel olarak kesin kanıtlandığı anlamına gelmez; yalnız eldeki kaynakların iddiayla uyuştuğunu gösterir." },
  cur: { label: "çürütüldü", desc: "Güvenilir kaynaklar iddianın yanlış olduğunu açıkça gösteriyor." },
};
const ST_KEYS = ["dog", "cel", "des", "cur"];
function stKey(s) { s = low(s).trim(); if (s.startsWith("doğrulanmad")) return "dog"; if (s.startsWith("çelişkili")) return "cel"; if (s.startsWith("destekli")) return "des"; if (s.startsWith("çürütüldü")) return "cur"; return "oth"; }
const PROG = { "arastirilmadi": "Araştırılmadı", "arastiriliyor": "Araştırılıyor", "kaynak-bekliyor": "Kaynak bekliyor", "degerlendirme-bekliyor": "Değerlendirme bekliyor", "tamamlandi": "Tamamlandı" };
const PROG_KEYS = Object.keys(PROG);
const KONU = { "konu/ufo": "UFO", "konu/antik-uygarlik": "Antik uygarlık", "konu/boyut-kapisi": "Boyut kapısı", "konu/ezoterik": "Ezoterik", "konu/mitoloji": "Mitoloji", "konu/gizli-tarih": "Gizli tarih" };
const ENT_TYPE = { kisi: "Kişi", yer: "Yer", kavram: "Kavram", olay: "Olay" };
const ENT_SLUG = { "Kişi": "kisi", "Yer": "yer", "Kavram": "kavram", "Olay": "olay" };
/* Kaynak kategorileri: [no, ad, gösterge tabanı] — taban yalnız başlangıç değeridir, doğruluk garantisi değildir */
const SRC_CAT = [[1, "Birincil bilimsel kaynak", 80], [2, "Hakemli akademik yayın", 78], [3, "Üniversite / araştırma kurumu", 70], [4, "Resmî devlet / kurum belgesi", 65], [5, "Uzman görüşü", 55], [6, "Güvenilir haber kuruluşu", 50], [7, "Kitap / tarihî belge", 45], [8, "Belgesel / araştırma videosu", 35], [9, "Kişisel anlatım / tanıklık", 22], [10, "Forum / sosyal medya / anonim", 10]];
const SRC_CRIT = [["yazar-belli", "Yazar veya kurum açıkça belli", 5], ["birincil-veri", "Birincil veri ya da belge sunuyor", 8], ["atif-var", "Kaynak gösteriyor / atıf içeriyor", 5], ["bagimsiz-dogrulama", "Bağımsız kaynaklarca doğrulanmış", 8], ["cikar-catismasi", "Çıkar çatışması ya da ticari amaç belirgin", -12], ["izlenemez", "Anonim ya da izlenemeyen kaynak", -10], ["duzeltme-gecmisi", "Bilinen yanlışlama / geri çekme geçmişi", -15]];
const SRC_GUVEN = ["", "yüksek", "orta", "düşük", "belirsiz"];
const EV_CLASS = ["birincil kaynak", "ikincil kaynak", "akademik makale", "resmî belge", "arşiv kaydı", "tanık ifadesi", "görsel / video"];
const EV_DIR = ["destekliyor", "karşı çıkıyor", "bağlam"];
const EVAL_Q = ["İddianın dayandığı temel kanıt nedir?", "Bu kanıt gerçekten iddiayı destekliyor mu?", "Kanıtın alternatif açıklaması var mı?", "Karşıt görüşler neler?", "Bilimsel veya tarihsel açıdan hangi noktalar belirsiz?", "Araştırma sonucunda hangi kanaate varıldı?", "Hangi sorular hâlâ cevaplanmadı?"];
const EVENT_CAT = { "tarihsel-olay": "Tarihsel olay", "bilimsel-kesif": "Bilimsel keşif", "arkeolojik-bulgu": "Arkeolojik bulgu", "ufo-vakasi": "UFO vakası", "aciklama": "Önemli açıklama", "belge-yayini": "Belge yayını", "diger": "Diğer" };
const TL_CAT = Object.assign({ iddia: "Videolardaki tarihli iddia" }, EVENT_CAT, { yasam: "Yaşam dönemi", yayin: "Kaynak yayın tarihi", video: "Video yayın tarihi" });
const DEFTER_TUR = { not: "Not", hipotez: "Hipotez", soru: "Araştırma sorusu" };
const HIPOTEZ_DURUM = ["açık", "test ediliyor", "desteklendi", "çürütüldü", "terk edildi"];
const HIPOTEZ_SEC = ["Hipotez", "Destekleyen kaynaklar", "Karşıt kaynaklar", "Test edilecek noktalar", "Son değerlendirme"];
const PRIO = ["yüksek", "orta", "düşük"];
const PROFILE_FIELDS = {
  "Kişi": [["dogum", "Doğum (yıl ya da tarih)"], ["olum", "Ölüm"], ["meslek", "Mesleği"], ["uzmanlik", "Uzmanlık alanı"]],
  "Yer": [["konum", "Coğrafi konum"], ["koordinat", "Koordinat"], ["donem", "Tarihsel dönem"]],
  "Kavram": [["koken", "Tarihsel kökeni"], ["alan", "Bilimsel / felsefi alan"]],
};
const PROFILE_SECTIONS = { "Kişi": ["Biyografi", "Çalışmaları", "Önemli açıklamaları"], "Yer": ["Tarihsel bilgiler", "Arkeolojik bilgiler"], "Kavram": ["Açıklama", "Bilimsel veya felsefi karşılığı", "Alternatif açıklamalar"] };
const EVENT_SEC = ["Özet", "Tanıklar", "Belgeler", "Farklı anlatımlar", "İlgili"];

/* ================== Ayrıştırıcılar ================== */
const baseName = rel => rel.split("/").pop().replace(/\.md$/, "");
const secText = (p, t) => { const s = p.sections.find(x => x.title === t); return s ? s.lines.join("\n").trim() : ""; };
function parseChecks(sec, rel, owner) {
  const out = []; if (!sec) return out;
  sec.lines.forEach((l, k) => { const m = l.match(/^- \[([ xX])\] (.*)$/); if (m) out.push({ rel, owner, line: l, idx: sec.start + 1 + k, done: m[1] !== " ", text: m[2] }); });
  return out;
}
function parseClaim(line, idx) {
  const m = line.match(/^- \[(\d{2}:\d{2}:\d{2})\]\s*(.*)$/); if (!m) return null;
  let rest = m[2], bid = ""; const bm = rest.match(/\s\^(i-[a-z0-9]+)\s*$/); if (bm) { bid = bm[1]; rest = rest.slice(0, bm.index); }
  const parts = rest.split(/\s+—\s+(?=(?:söyleyen|durum|ilgili):)/);
  const c = { ts: m[1], sec: secOf(m[1]), text: parts[0], who: "", stRaw: "", rel: "", line, idx, bid };
  for (const p of parts.slice(1)) {
    if (/^söyleyen:/.test(p)) c.who = p.replace(/^söyleyen:\s*/, "");
    else if (/^durum:/.test(p)) c.stRaw = p.replace(/^durum:\s*/, "").replace(/\s*—\s*$/, "");
    else if (/^ilgili:/.test(p)) c.rel = p.replace(/^ilgili:\s*/, "");
  }
  c.st = stKey(c.stRaw);
  const pm = c.stRaw.match(/^[^(]*\((.*)\)\s*$/); c.stNote = pm ? pm[1] : ""; c.conflict = "";
  const cm = c.stNote.match(/^\s*çelişki:\s*([\s\S]*)$/i);
  if (cm) { c.conflict = cm[1].trim(); c.stNote = ""; } else if (c.st === "cel" && c.stNote) { c.conflict = c.stNote; c.stNote = ""; }
  const rm = c.rel.match(/^(.*?)(\s*\(.*\))?$/); if (rm && rm[2]) { c.stNote = (c.stNote ? c.stNote + " · " : "") + rm[2].trim().replace(/^\(|\)$/g, ""); c.rel = rm[1]; }
  return c;
}
const whoOf = c => unlink(c.who).replace(/\s*\(.*\)$/, "").trim() || "anlatıcı";
function parseVideo(rel, text) {
  const p = parseFront(text), g = k => fmGet(p.fm, k);
  const n = { rel, file: rel.split("/").pop(), raw: p.text, fm: p.fm, sections: p.sections, claims: [], kind: "video" };
  n.title = g("title") || baseName(rel); n.id = g("id"); n.kanal = g("kanal"); n.sure = parseFloat(p.fm.sure_dk) || 0; n.dosya = g("dosya"); n.youtube = g("youtube"); n.yayin = g("yayin_tarihi");
  n.ytId = (n.youtube.match(/[?&]v=([\w-]{6,})/) || n.youtube.match(/youtu\.be\/([\w-]{6,})/) || [])[1] || "";
  n.tags = parseList(p.fm.tags); const L = k => parseList(p.fm[k]).map(unlink);
  n.anlatici = L("anlatici"); n.yerler = L("yerler"); n.kavramlar = L("kavramlar"); n.kisiler = L("kisiler");
  n.transkript = unlink(g("transkript")) || (n.title + " - transkript");
  const sec = p.sections.find(s => s.title === "İddialar"); const seen = {};
  if (sec) sec.lines.forEach((l, k) => { const c = parseClaim(l, sec.start + 1 + k); if (c) { c.note = n; const nth = seen[c.ts] = (seen[c.ts] ?? -1) + 1; c.nth = nth; c.key = c.bid || `${n.title}~${c.ts}~${nth}`; n.claims.push(c); } });
  n.checks = parseChecks(p.sections.find(s => s.title === "Kontrol edilecekler"), rel, n);
  n.konu = n.tags.filter(t => KONU[t]); n.added = store.mtimes.get(n.title) || 0;
  n.stCount = { dog: 0, cel: 0, des: 0, cur: 0, oth: 0 }; n.claims.forEach(c => n.stCount[c.st]++);
  return n;
}
function parseEntity(rel, text) {
  const p = parseFront(text); const e = { rel, file: rel.split("/").pop(), raw: p.text, fm: p.fm, sections: p.sections, kind: "entity" };
  e.title = fmGet(p.fm, "title") || baseName(rel); e.id = fmGet(p.fm, "id"); e.type = ENT_TYPE[(p.fm.type || "").trim()] || "Kavram"; e.aliases = parseList(p.fm.aliases);
  const cs = p.sections.find(s => /^Videolar arası çelişkiler/.test(s.title));
  e.conflicts = cs ? cs.lines.filter(l => /^- /.test(l) && !/çelişki saptanmadı/i.test(l)).map(l => ({ ent: e, text: l.replace(/^- /, "") })) : [];
  e.checks = parseChecks(p.sections.find(s => s.title === "Kontrol edilecekler"), rel, e);
  return e;
}
function parseEvent(rel, text) {
  const p = parseFront(text), g = k => fmGet(p.fm, k);
  const e = { rel, file: rel.split("/").pop(), raw: p.text, fm: p.fm, sections: p.sections, kind: "event", type: "Olay" };
  e.title = g("title") || baseName(rel); e.id = g("id"); e.kategori = g("kategori") || "diger"; e.tarih = g("tarih"); e.bitis = g("bitis"); e.yer = g("yer"); e.aliases = parseList(p.fm.aliases);
  e.conflicts = []; e.checks = parseChecks(p.sections.find(s => s.title === "Kontrol edilecekler"), rel, e);
  return e;
}
function eventText(e, secs) {
  return `---\ntype: olay\nid: ${e.id}\ntitle: ${fmQ(e.title)}\nkategori: ${e.kategori}\ntarih: ${fmQ(e.tarih)}\nbitis: ${fmQ(e.bitis)}\nyer: ${fmQ(e.yer)}\naliases: [${(e.aliases || []).map(fmQ).join(", ")}]\ntags: [tur/olay]\n---\n` + EVENT_SEC.map(t => `## ${t}\n${(secs[t] || "").trim()}\n`).join("\n");
}
function parseBooks(text) {
  const out = [];
  for (const l of text.replace(/\r\n/g, "\n").split("\n")) {
    if (!/^- kitap:/.test(l)) continue; const f = kvParse(l);
    const mentions = []; for (const m of (f["anılan"] || "").matchAll(/\[\[([^\]]+)\]\](?:\s*\[(\d{2}:\d{2}:\d{2})\])?/g)) mentions.push({ video: m[1], ts: m[2] || "" });
    out.push({ title: f["kitap"] || "", author: f["yazar"] || "—", type: f["tür"] || "kitap", mentions, context: f["bağlam"] || "", status: f["durum"] || "", raw: l });
  }
  return out.sort((a, b) => cmpTr(a.title, b.title));
}
function parseTimeline(text) {
  const out = [];
  for (const l of text.replace(/\r\n/g, "\n").split("\n")) {
    if (!/^- yıl:/.test(l)) continue; const f = kvParse(l);
    const yr = parseInt(String(f["yıl"] || "").replace(/[^\d-]/g, ""), 10); if (isNaN(yr)) continue;
    const src = f["kaynak"] || ""; const vm = src.match(/\[\[([^\]]+)\]\]/); const tm = src.match(/\[(\d{2}:\d{2}:\d{2})\]/);
    out.push({ year: yr, event: f["olay"] || "", video: vm ? vm[1] : "", ts: tm ? tm[1] : "", who: f["söyleyen"] || "", accepted: f["kabul gören"] || "", st: stKey(f["durum"] || ""), stRaw: f["durum"] || "", raw: l });
  }
  return out.sort((a, b) => a.year - b.year);
}
/* ---- Kaynak kaydı ---- */
function parseSource(rel, text) {
  const p = parseFront(text), g = k => fmGet(p.fm, k); const known = ["Açıklama", "Güvenilirlik gerekçesi", "Araştırmacı notu", "İlgili"];
  return {
    rel, file: rel.split("/").pop(), kind: "source", id: g("id"), ad: g("ad") || baseName(rel), yazar: g("yazar"), kategori: +g("kategori") || 7, yayin_tarihi: g("yayin_tarihi"), url: g("url"),
    erisim_tarihi: g("erisim_tarihi"), dosya: g("dosya"), olcutler: parseList(p.fm.olcutler), guven: g("guven"), aliases: parseList(p.fm.aliases), eklendi: g("eklendi"),
    aciklama: secText(p, "Açıklama"), gerekce: secText(p, "Güvenilirlik gerekçesi"), not: secText(p, "Araştırmacı notu"), ilgili: secText(p, "İlgili"),
    extra: p.sections.filter(s => !known.includes(s.title)), raw: p.text
  };
}
function sourceText(s) {
  return `---\ntype: kaynak-kaydi\nid: ${s.id}\nad: ${fmQ(s.ad)}\nyazar: ${fmQ(s.yazar)}\nkategori: ${s.kategori}\nyayin_tarihi: ${fmQ(s.yayin_tarihi)}\nurl: ${fmQ(s.url)}\nerisim_tarihi: ${fmQ(s.erisim_tarihi)}\ndosya: ${fmQ(s.dosya)}\nolcutler: ${fmList(s.olcutler)}\nguven: ${fmQ(s.guven)}\naliases: [${(s.aliases || []).map(fmQ).join(", ")}]\neklendi: ${s.eklendi || today()}\ntags: [tur/kaynak-kaydi]\n---\n` +
    `## Açıklama\n${s.aciklama || ""}\n\n## Güvenilirlik gerekçesi\n${s.gerekce || ""}\n\n## Araştırmacı notu\n${s.not || ""}\n\n## İlgili\n${s.ilgili || ""}\n` + (s.extra || []).map(x => `\n## ${x.title}\n${x.lines.join("\n")}\n`).join("");
}
function sourceScore(s) {
  const cat = SRC_CAT.find(c => c[0] === s.kategori) || SRC_CAT[6]; const parts = [[`Kategori tabanı: ${cat[1]}`, cat[2]]];
  for (const [k, lab, pt] of SRC_CRIT) if ((s.olcutler || []).includes(k)) parts.push([lab, pt]);
  return { total: Math.max(0, Math.min(100, parts.reduce((a, p) => a + p[1], 0))), parts };
}
const catName = n => (SRC_CAT.find(c => c[0] === +n) || [0, "—"])[1];
const normUrl = u => (u || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
/* ---- İddia dosyası ---- */
function parseDossier(rel, text) {
  const p = parseFront(text), g = k => fmGet(p.fm, k);
  const d = { rel, file: rel.split("/").pop(), kind: "dossier", id: g("id"), baslik: g("baslik"), video: unlink(g("video")), zaman: g("zaman"), sira: +g("sira") || 0, parmak: g("parmak"), soyleyen: g("soyleyen"), kategori: g("kategori"), arastirma: PROG[g("arastirma")] ? g("arastirma") : "arastiriliyor", ilk_kayit: g("ilk_kayit"), son_arastirma: g("son_arastirma"), ev: [], eval: {}, extra: [], raw: p.text };
  for (const s of p.sections) {
    if (/^İddia/.test(s.title)) d.metin = s.lines.map(l => l.replace(/^> ?/, "")).join("\n").trim();
    else if (s.title === "Sade açıklama") d.sade = s.lines.join("\n").trim();
    else if (s.title === "Kanıtlar") { for (const l of s.lines) if (/^- kanıt:/.test(l)) { const f = kvParse(l); d.ev.push({ id: f["kanıt"], yon: EV_DIR.includes(f["yön"]) ? f["yön"] : "bağlam", sinif: f["sınıf"] || "", kid: f["kid"] || "", bolum: f["bölüm"] || "", ozet: f["özet"] || "", iliski: f["ilişki"] || "", guven: f["güven"] || "", not: f["not"] || "", koken: f["köken"] || "elle", onay: (f["onay"] || "evet") !== "hayır", eklendi: f["eklendi"] || "" }); } }
    else if (s.title === "Değerlendirme") { let cur = null; for (const l of s.lines) { const h = l.match(/^### (.+)$/); if (h) { cur = h[1].trim(); d.eval[cur] = ""; } else if (cur) d.eval[cur] += l + "\n"; } for (const k in d.eval) d.eval[k] = d.eval[k].trim(); }
    else if (s.title === "Notlar") d.notlar = s.lines.join("\n").trim();
    else d.extra.push(s);
  }
  d.metin = d.metin || ""; d.sade = d.sade || ""; d.notlar = d.notlar || "";
  return d;
}
function dossierText(d) {
  const evLines = d.ev.map(e => { const s = DB.sources.get(e.kid); return kvLine([["kanıt", e.id], ["yön", e.yon], ["sınıf", e.sinif], ["kid", e.kid], ["kaynak", s ? `[[${baseName(s.rel)}]]` : ""], ["bölüm", e.bolum], ["özet", e.ozet], ["ilişki", e.iliski], ["güven", e.guven], ["not", e.not], ["köken", e.koken || "elle"], ["onay", e.onay ? "evet" : "hayır"], ["eklendi", e.eklendi]]); }).join("\n");
  return `---\ntype: iddia-dosyasi\nid: ${d.id}\nbaslik: ${fmQ(d.baslik)}\nvideo: ${fmQ("[[" + d.video + "]]")}\nzaman: ${fmQ(d.zaman)}\nsira: ${d.sira || 0}\nparmak: ${d.parmak || ""}\nsoyleyen: ${fmQ(d.soyleyen)}\nkategori: ${fmQ(d.kategori)}\narastirma: ${d.arastirma}\nilk_kayit: ${d.ilk_kayit}\nson_arastirma: ${d.son_arastirma}\ntags: [tur/iddia-dosyasi]\n---\n` +
    `## İddia (videodaki hâli)\n${(d.metin || "").split("\n").map(l => "> " + l).join("\n")}\n\n## Sade açıklama\n${d.sade || ""}\n\n## Kanıtlar\n${evLines}\n\n## Değerlendirme\n${EVAL_Q.map(q => `### ${q}\n${(d.eval[q] || "").trim()}\n`).join("\n")}\n## Notlar\n${d.notlar || ""}\n` + (d.extra || []).map(x => `\n## ${x.title}\n${x.lines.join("\n")}\n`).join("");
}
/* ---- Defter ---- */
function parseDefter(rel, text) {
  const p = parseFront(text), g = k => fmGet(p.fm, k); const m = p.text.match(/^---\n[\s\S]*?\n---\n?/);
  return { rel, file: rel.split("/").pop(), kind: "defter", id: g("id"), tur: DEFTER_TUR[g("tur")] ? g("tur") : "not", title: g("title") || baseName(rel), durum: g("durum"), olusturma: g("olusturma"), guncelleme: g("guncelleme"), iddialar: parseList(p.fm.iddialar), kaynaklar: parseList(p.fm.kaynaklar), body: (m ? p.text.slice(m[0].length) : p.text).trim(), sections: p.sections };
}
function defterText(n) {
  return `---\ntype: defter\nid: ${n.id}\ntur: ${n.tur}\ntitle: ${fmQ(n.title)}\ndurum: ${fmQ(n.durum)}\nolusturma: ${n.olusturma}\nguncelleme: ${n.guncelleme}\niddialar: ${fmList(n.iddialar)}\nkaynaklar: ${fmList(n.kaynaklar)}\ntags: [tur/defter]\n---\n${(n.body || "").trim()}\n`;
}
/* ---- Kuyruk, kümeler, geçmiş ---- */
function parseQueue(text) {
  const out = []; (text || "").split("\n").forEach((l, i) => { const m = l.match(/^- \[([ xX])\] kuyruk:/); if (!m) return; const f = kvParse(l); out.push({ id: f["kuyruk"], done: m[1] !== " ", oncelik: PRIO.includes(f["öncelik"]) ? f["öncelik"] : "orta", tur: f["tür"] || "elle", konu: f["konu"] || "", bag: f["bağ"] || "", eklendi: f["eklendi"] || "", bitti: f["bitti"] || "", sonuc: f["sonuç"] || "", line: l }); });
  return out;
}
const queueLine = q => kvLine([["kuyruk", q.id], ["öncelik", q.oncelik], ["tür", q.tur], ["konu", q.konu], ["bağ", q.bag], ["eklendi", q.eklendi], ["bitti", q.bitti], ["sonuç", q.sonuc]], !!q.done);
function parseClusters(text) {
  const out = []; (text || "").split("\n").forEach(l => { if (!/^- küme:/.test(l)) return; const f = kvParse(l); out.push({ id: f["küme"], baslik: f["başlık"] || "", iddialar: (f["iddialar"] || "").split(",").map(s => s.trim()).filter(Boolean), ortak: f["ortak"] || "", celisen: f["çelişen"] || "", eksik: f["eksik"] || "", onay: f["onay"] || "" }); });
  return out;
}
const clusterLine = c => kvLine([["küme", c.id], ["başlık", c.baslik], ["iddialar", c.iddialar.join(", ")], ["ortak", c.ortak], ["çelişen", c.celisen], ["eksik", c.eksik], ["onay", c.onay]]);
/* Kullanıcının kendi merak kartları (hazır kartlar curiosities-data.js içindedir) */
function parseCuriosities(text) {
  return (text || "").split("\n").filter(l => /^- merak:/.test(l)).map(kvParse).map(f => ({ id: f["merak"], kind: Object.keys(CURIOSITY_KINDS).find(k => fold(CURIOSITY_KINDS[k].label) === fold(f["tür"])) || "legend", topic: f["konu"] || "Diğer", title: f["başlık"] || "", text: f["metin"] || "", source: [f["kaynak"] || "", /^https?:\/\//i.test(f["adres"] || "") ? f["adres"] : ""], related: unlink(f["ilgili"] || "").split(",").map(s => s.trim()).filter(Boolean), added: f["eklendi"] || "", custom: true })).filter(c => c.id && c.title);
}
const curiosityLine = c => kvLine([["merak", c.id], ["başlık", c.title], ["metin", c.text], ["tür", CURIOSITY_KINDS[c.kind].label], ["konu", c.topic], ["kaynak", c.source[0]], ["adres", c.source[1]], ["ilgili", c.related.join(", ")], ["eklendi", c.added]]);
function parseHistory(text) {
  const out = []; (text || "").split("\n").forEach(l => { const m = l.match(/^- (\d{4}-\d{2}-\d{2} \d{2}:\d{2}) \| (.*)$/); if (!m) return; const f = kvParse("- " + m[2]); out.push({ at: m[1], tur: f["tür"] || "", rel: f["kayıt"] || "", oz: f["öz"] || "", once: f["önce"] || "", sonra: f["sonra"] || "" }); });
  return out;
}
const listFile = (title, lines) => `---\ntype: analiz\ntitle: ${fmQ(title)}\ntags: [tur/analiz]\n---\n## Kayıtlar\n${lines.join("\n")}\n`;

/* ================== Veritabanı (bellekte dizin) ================== */
const DB = { notes: [], byTitle: new Map(), claims: [], claimByKey: new Map(), ents: new Map(), entNotes: new Map(), events: new Map(), timelineRaw: [], books: [], checks: [], xconf: [], speakers: [], dossiers: new Map(), sources: new Map(), defter: new Map(), queue: [], clusters: [], curiosities: [], history: [], reports: [], errors: [], ids: new Set(), alias: new Map(), fileIndex: new Map(), evBySource: new Map(), search: [] };
/* İddia parmak izi: metnin katlanmış hâlinin özeti. Dosyayı, video notuna dokunmadan iddia satırına bağlar. */
const claimFp = text => hash32(fold(unlink(text)).replace(/[^a-z0-9]+/g, " ").trim());
function genId(prefix) { let id; do { id = prefix + "-" + Math.random().toString(36).slice(2, 8).padEnd(6, "0"); } while (DB.ids.has(id)); DB.ids.add(id); return id; }
function rebuild() {
  const F = store.files;
  Object.assign(DB, { notes: [], entNotes: new Map(), events: new Map(), timelineRaw: [], books: [], dossiers: new Map(), sources: new Map(), defter: new Map(), queue: [], clusters: [], curiosities: [], history: [], reports: [], errors: [], ids: new Set(), alias: new Map(), fileIndex: new Map(), evBySource: new Map(), _sim: null, _search: null, dupIds: [], orphans: [] });
  const put = (map, r, rel) => { if (map.has(r.id)) DB.dupIds.push({ id: r.id, a: map.get(r.id).rel, b: rel }); else map.set(r.id, r); };
  for (const [rel, text] of F) {
    try {
      if (rel.startsWith(DIRS.video + "/")) DB.notes.push(parseVideo(rel, text));
      else if (rel.startsWith(DIRS.ent + "/")) { const e = parseEntity(rel, text); DB.entNotes.set(e.title, e); }
      else if (rel.startsWith(DIRS.analiz + "/")) { if (/Zaman/.test(rel)) DB.timelineRaw = parseTimeline(text); else if (/Kitap/.test(rel)) DB.books = parseBooks(text); }
      else if (rel.startsWith(DIRS.dosya + "/")) { const d = parseDossier(rel, text); if (d.id) put(DB.dossiers, d, rel); else DB.errors.push({ rel, msg: "id alanı yok" }); }
      else if (rel.startsWith(DIRS.kaynak + "/")) { const s = parseSource(rel, text); if (s.id) put(DB.sources, s, rel); else DB.errors.push({ rel, msg: "id alanı yok" }); }
      else if (rel.startsWith(DIRS.olay + "/")) { const e = parseEvent(rel, text); DB.events.set(e.title, e); }
      else if (rel === F_KUYRUK) DB.queue = parseQueue(text);
      else if (rel === F_KUME) DB.clusters = parseClusters(text);
      else if (rel === F_MERAK) DB.curiosities = parseCuriosities(text);
      else if (rel.startsWith(DIRS.defter + "/")) { const n = parseDefter(rel, text); if (n.id) put(DB.defter, n, rel); else DB.errors.push({ rel, msg: "id alanı yok" }); }
      else if (rel.startsWith(DIRS.rapor + "/")) DB.reports.push({ rel, title: fmGet(parseFront(text).fm, "title") || baseName(rel), text });
      else if (rel.startsWith(DIRS.gecmis + "/") && /\/\d{4}-\d{2}\.md$/.test(rel)) DB.history.push(...parseHistory(text));
    } catch (e) { DB.errors.push({ rel, msg: e.message }); }
  }
  DB.notes.sort((a, b) => cmpTr(a.title, b.title)); DB.history.reverse(); DB.history.sort((a, b) => b.at.localeCompare(a.at));
  DB.byTitle = new Map(DB.notes.map(n => [n.title, n]));
  DB.claims = DB.notes.flatMap(n => n.claims); DB.claimByKey = new Map();
  const byBid = new Map();
  DB.claims.forEach((c, i) => { c.gid = i; c.dossier = null; DB.claimByKey.set(c.key, c); if (c.bid) { if (byBid.has(c.bid)) DB.dupIds.push({ id: c.bid, a: byBid.get(c.bid).note.rel, b: c.note.rel }); else byBid.set(c.bid, c); DB.ids.add(c.bid); } });
  /* Dosya → iddia bağı. Sıra: (1) satırdaki kalıcı kimlik, (2) aynı video + dakika + parmak izi, (3) aynı videoda parmak izi,
     (4) aynı dakikadaki sıra, (5) metin benzerliği. Video notu bu bağ için değiştirilmez. */
  for (const d of DB.dossiers.values()) {
    let c = byBid.get(d.id), how = "kalıcı kimlik";
    if (!c) { const note = DB.byTitle.get(d.video); if (note) {
      const at = note.claims.filter(x => x.ts === d.zaman && !x.dossier);
      c = d.parmak ? at.find(x => claimFp(x.text) === d.parmak) : null; how = "dakika + parmak izi";
      if (!c && d.parmak) { c = note.claims.find(x => !x.dossier && claimFp(x.text) === d.parmak); how = "parmak izi (dakika değişmiş)"; }
      if (!c && at.length) { c = at[d.sira] || at[0]; how = "dakika + sıra (metin değişmiş)"; }
      if (!c && d.metin) { const a = stems(d.metin); let best = 0; for (const x of note.claims) { if (x.dossier) continue; const b = stems(x.text); let k = 0; for (const t of a) if (b.has(t)) k++; const s = k / Math.max(1, Math.min(a.size, b.size)); if (s > best && s >= 0.7) { best = s; c = x; } } how = "metin benzerliği"; }
    } }
    if (c && !c.dossier) { c.dossier = d; d.claim = c; d.linkHow = how; DB.claimByKey.set(d.id, c); } else { d.claim = null; d.linkHow = ""; DB.orphans.push(d); }
  }
  for (const col of [DB.dossiers, DB.sources, DB.defter]) for (const r of col.values()) { DB.ids.add(r.id); DB.fileIndex.set(baseName(r.rel), r); }
  for (const r of [...DB.entNotes.values(), ...DB.events.values(), ...DB.notes]) if (r.id) DB.ids.add(r.id);
  DB.queue.forEach(q => DB.ids.add(q.id)); DB.clusters.forEach(c => DB.ids.add(c.id)); DB.curiosities.forEach(c => DB.ids.add(c.id));
  // takma adlar
  for (const r of [...DB.entNotes.values(), ...DB.events.values()]) for (const a of r.aliases || []) DB.alias.set(fold(a), r.title);
  // varlıklar
  const ents = new Map();
  const add = (name, type, note) => {
    name = (name || "").trim(); if (!name || DB.byTitle.has(name) || name.endsWith(" - transkript") || DB.fileIndex.has(name)) return;
    name = DB.alias.get(fold(name)) || name;
    let e = ents.get(name); if (!e) { e = { name, types: {}, notes: new Set() }; ents.set(name, e); }
    e.types[type] = (e.types[type] || 0) + 1; if (note) e.notes.add(note);
  };
  for (const n of DB.notes) {
    n.yerler.forEach(x => add(x, "Yer", n)); n.kavramlar.forEach(x => add(x, "Kavram", n)); n.kisiler.forEach(x => add(x, "Kişi", n)); n.anlatici.forEach(x => add(x, "Kişi", n));
    for (const c of n.claims) for (const m of (c.who + " " + c.rel + " " + c.text).matchAll(/\[\[([^\]|]+)/g)) add(m[1], "Diğer", n);
  }
  for (const en of DB.entNotes.values()) if (!ents.has(en.title)) ents.set(en.title, { name: en.title, types: {}, notes: new Set() });
  for (const ev of DB.events.values()) if (!ents.has(ev.title)) ents.set(ev.title, { name: ev.title, types: {}, notes: new Set() });
  for (const e of ents.values()) {
    const ev = DB.events.get(e.name), en = DB.entNotes.get(e.name);
    const t = Object.entries(e.types).filter(([k]) => k !== "Diğer").sort((a, b) => b[1] - a[1]);
    e.event = ev || null; e.note = en || null; e.type = ev ? "Olay" : en ? en.type : (t.length ? t[0][0] : "Kavram"); e.claims = [];
  }
  DB.ents = ents;
  for (const c of DB.claims) { c.ents = new Set(); for (const m of (c.rel + " " + c.text).matchAll(/\[\[([^\]|]+)/g)) { const nm = DB.alias.get(fold(m[1])) || m[1]; const e = ents.get(nm); if (e) { c.ents.add(nm); e.claims.push(c); } } }
  DB.checks = [...DB.notes.flatMap(n => n.checks), ...[...DB.entNotes.values()].flatMap(e => e.checks), ...[...DB.events.values()].flatMap(e => e.checks)]; DB.checks.forEach((c, i) => c.gid = i);
  DB.xconf = [...DB.entNotes.values()].flatMap(e => e.conflicts);
  // kanıt kullanımı
  for (const d of DB.dossiers.values()) { for (const ev of d.ev) { if (!ev.kid) continue; if (!DB.evBySource.has(ev.kid)) DB.evBySource.set(ev.kid, []); DB.evBySource.get(ev.kid).push({ d, ev }); } }
  // anlatıcılar
  const sp = new Map();
  for (const c of DB.claims) { const w = whoOf(c); let r = sp.get(w); if (!r) { r = { name: w, n: 0, st: { dog: 0, cel: 0, des: 0, cur: 0, oth: 0 }, videos: new Set(), topics: {} }; sp.set(w, r); } r.n++; r.st[c.st]++; r.videos.add(c.note); for (const t of c.ents) r.topics[t] = (r.topics[t] || 0) + 1; }
  DB.speakers = [...sp.values()].sort((a, b) => b.n - a.n);
}
/* Wikilink hedefinden sayfa adresi */
function routeFor(t) {
  if (DB.byTitle.has(t)) return "#/video/" + enc(t);
  if (t.endsWith(" - transkript")) { const b = t.slice(0, -13); if (DB.byTitle.has(b)) return "#/video/" + enc(b); }
  const r = DB.fileIndex.get(t);
  if (r) return r.kind === "source" ? "#/kaynak/" + r.id : r.kind === "dossier" ? "#/iddia/" + r.id : "#/defter/" + r.id;
  return "#/varlik/" + enc(DB.alias.get(fold(t)) || t);
}
const evOk = d => d ? d.ev.filter(e => e.onay) : [];
const evCount = d => { const a = evOk(d); return { des: a.filter(e => e.yon === "destekliyor").length, kar: a.filter(e => e.yon === "karşı çıkıyor").length, bag: a.filter(e => e.yon === "bağlam").length, bekleyen: d ? d.ev.length - a.length : 0 }; };
const progOf = c => c.dossier ? c.dossier.arastirma : "arastirilmadi";

/* ================== Değişiklikler (hepsi dosyaya yazar ve geçmişe kaydeder) ================== */
function commit(msg) { rebuild(); if (msg) toast(msg); render(true); }
async function editLine(rel, idx, oldLine, fn, opts) {
  const text = await store.fresh(rel); const lines = text.split("\n");
  const i = lines[idx] === oldLine ? idx : lines.indexOf(oldLine);
  if (i < 0) throw new Error("Satır dosyada bulunamadı; not dışarıda değişmiş olabilir. \"Yeniden oku\" deyip tekrar dene.");
  lines[i] = fn(lines[i]); await store.write(rel, lines.join("\n"), opts); return lines[i];
}
const splitBid = l => { const m = l.match(/\s\^(i-[a-z0-9]+)\s*$/); return m ? [l.slice(0, m.index), " ^" + m[1]] : [l.replace(/\s+$/, ""), ""]; };
async function setClaimStatus(c, k) {
  const label = ST[k].label, before = ST[c.st] ? ST[c.st].label : c.stRaw;
  await editLine(c.note.rel, c.idx, c.line, l => { const [body, bid] = splitBid(l); return (/—\s*durum:\s*/.test(body) ? body.replace(/(—\s*durum:\s*)(doğrulanmadı|çelişkili|destekli|çürütüldü|[^—(]*?)(?=\s*(\(|—|$))/, `$1${label}`) : body + ` — durum: ${label}`) + bid; }, { what: `İddianın doğruluk durumu video notunda değişecek: ${before} → ${label}` });
  await store.log("iddia-durum", c.note.rel, `[${c.ts}] ${clip(unlink(c.text), 140)}${c.bid ? " (" + c.bid + ")" : ""}`, before, label);
  commit(`Durum kaydedildi: ${label}`);
}
/* Araştırma dosyası açmak video notunu DEĞİŞTİRMEZ: bağ, dosyadaki video + dakika + parmak izi ile kurulur.
   İddia satırına kalıcı kimlik yazmak ayrı ve isteğe bağlı bir geçiş işlemidir (Ayarlar → Kimlik geçişi). */
async function openDossier(c) {
  const live = DB.claimByKey.get(c.key) || c; if (live.dossier) return live.dossier.id; c = live;
  const id = c.bid || genId("i"), c2 = c;
  {
    const d = { id, sira: c2.nth || 0, parmak: claimFp(c2.text), baslik: clip(unlink(c2.text), 90), video: c2.note.title, zaman: c2.ts, soyleyen: whoOf(c2), kategori: c2.note.konu.map(t => KONU[t])[0] || "", arastirma: "arastiriliyor", ilk_kayit: today(), son_arastirma: today(), metin: unlink(c2.text), sade: "", ev: [], eval: {}, notlar: "", extra: [] };
    d.rel = `${DIRS.dosya}/${id} ${fileSafe(d.baslik).slice(0, 60)}.md`;
    await store.write(d.rel, dossierText(d)); await store.log("dosya-acildi", d.rel, `[${c2.ts}] ${d.baslik}`, "", "araştırma dosyası açıldı");
    rebuild();
  }
  return id;
}
/* ---- Kimlik geçişi (kontrollü migration): önce plan çıkarılır, kullanıcı dosya dosya onaylar ---- */
function idPlan() {
  const files = new Map(); const get = rel => files.get(rel) || files.set(rel, { rel, lines: [], fm: null }).get(rel);
  for (const c of DB.claims) if (c.dossier && !c.bid) get(c.note.rel).lines.push({ old: c.line, add: " ^" + c.dossier.id, ts: c.ts });
  for (const r of [...DB.notes, ...DB.entNotes.values()]) if (!r.id) get(r.rel).fm = r.kind === "video" ? "v" : "e";
  return [...files.values()].sort((a, b) => cmpTr(a.rel, b.rel));
}
async function applyIdPlan(items) {
  let nf = 0, nl = 0;
  for (const it of items) {
    let t = await store.fresh(it.rel); const lines = t.split("\n"); let miss = 0;
    for (const l of it.lines) { const i = lines.indexOf(l.old); if (i < 0) { miss++; continue; } lines[i] = l.old.replace(/\s+$/, "") + l.add; nl++; }
    t = lines.join("\n"); if (it.fm && !/^id:/m.test(t.split("\n---")[0])) t = setFm(t, "id", genId(it.fm));
    if (await store.write(it.rel, t, { confirmed: true })) nf++;
    await store.log("kimlik-gecisi", it.rel, `${it.lines.length - miss} iddia satırı${it.fm ? " + not kimliği" : ""}`, "", miss ? miss + " satır bulunamadı, atlandı" : "tamam");
  }
  return { nf, nl };
}
/* ---- Veri bütünlüğü ---- */
function dbStats() {
  const ents = [...DB.ents.values()], t = k => ents.filter(e => e.type === k).length;
  return { "Video notu": DB.notes.length, "İddia": DB.claims.length, "Kişi": t("Kişi"), "Yer": t("Yer"), "Kavram": t("Kavram"), "Olay": t("Olay"), "Profil notu": DB.entNotes.size, "Kitap": DB.books.length, "Zaman çizelgesi satırı": DB.timelineRaw.length, "Kontrol maddesi": DB.checks.length,
    "Videolar arası çelişki": DB.xconf.length, "İlişki: varlık–video": ents.reduce((s, e) => s + e.notes.size, 0), "İlişki: iddia–varlık": DB.claims.reduce((s, c) => s + c.ents.size, 0), "İlişki: kitap–video": DB.books.reduce((s, b) => s + b.mentions.length, 0),
    "Araştırma dosyası": DB.dossiers.size, "Kanıt bağlantısı": [...DB.dossiers.values()].reduce((s, d) => s + d.ev.length, 0), "Kaynak kaydı": DB.sources.size, "Defter kaydı": DB.defter.size, "Kuyruk maddesi": DB.queue.length, "Karşılaştırma kümesi": DB.clusters.length };
}
function integrity() {
  const issues = []; const add = (tur, msg) => issues.push({ tur, msg });
  for (const d of DB.dupIds) add("Mükerrer kimlik", `${d.id}: ${d.a} ↔ ${d.b}`);
  for (const d of DB.orphans) add("Kopuk ilişki", `Araştırma dosyası iddiasını bulamıyor: ${d.rel} (${d.video} [${d.zaman}])`);
  for (const d of DB.dossiers.values()) { for (const e of d.ev) if (e.kid && !DB.sources.has(e.kid)) add("Kopuk ilişki", `Kanıt, olmayan kaynağa bağlı: ${d.rel} → ${e.kid}`); if (d.claim && d.linkHow && /değişmiş|benzerliği/.test(d.linkHow)) add("Uyarı", `Dosya iddiaya dolaylı bağlandı (${d.linkHow}): ${d.rel}`); }
  for (const k of DB.clusters) for (const i of k.iddialar) if (!DB.claimByKey.has(i)) add("Kopuk ilişki", `Küme “${k.baslik}” olmayan iddiaya bağlı: ${i}`);
  for (const n of DB.defter.values()) { for (const i of n.iddialar) if (!DB.claimByKey.has(i)) add("Kopuk ilişki", `Defter “${n.title}” olmayan iddiaya bağlı: ${i}`); for (const i of n.kaynaklar) if (!DB.sources.has(i)) add("Kopuk ilişki", `Defter “${n.title}” olmayan kaynağa bağlı: ${i}`); }
  for (const b of DB.books) for (const m of b.mentions) if (!DB.byTitle.has(m.video)) add("Kopuk ilişki", `Kitap “${b.title}” olmayan videoya bağlı: ${m.video}`);
  for (const t of DB.timelineRaw) if (t.video && !DB.byTitle.has(t.video)) add("Kopuk ilişki", `Zaman çizelgesi satırı olmayan videoya bağlı: ${t.video}`);
  const ids = new Map(); for (const r of [...DB.notes, ...DB.entNotes.values(), ...DB.events.values()]) if (r.id) { if (ids.has(r.id)) add("Mükerrer kimlik", `${r.id}: ${ids.get(r.id)} ↔ ${r.rel}`); else ids.set(r.id, r.rel); }
  for (const e of DB.errors) add("Okuma hatası", `${e.rel}: ${e.msg}`);
  return issues;
}
async function saveDossier(d, kind, summary, before, after) {
  d.son_arastirma = today(); await store.write(d.rel, dossierText(d));
  if (kind) await store.log(kind, d.rel, summary || d.baslik, before || "", after || "");
}
function findSourceDup(ad, url, exceptId) {
  const fa = fold(ad), nu = normUrl(url);
  for (const s of DB.sources.values()) { if (s.id === exceptId) continue; if (fa && (fold(s.ad) === fa || s.aliases.some(a => fold(a) === fa))) return s; if (nu && normUrl(s.url) === nu) return s; }
  return null;
}
async function saveSource(s) {
  const isNew = !s.rel;
  if (isNew) { s.id = s.id || genId("k"); s.eklendi = today(); let base = fileSafe(s.ad), n = 1; while (store.files.has(`${DIRS.kaynak}/${base}.md`)) base = fileSafe(s.ad) + " " + (++n); s.rel = `${DIRS.kaynak}/${base}.md`; }
  await store.write(s.rel, sourceText(s)); await store.log(isNew ? "kaynak-eklendi" : "kaynak-guncellendi", s.rel, s.ad, "", catName(s.kategori));
  return s;
}
async function removeSource(s) { await store.remove(s.rel); await store.log("kaynak-silindi", s.rel, s.ad, catName(s.kategori), "silindi (kopyası 80-Gecmis/surumler altında)"); }
async function saveEvent(e, secs, isNew) {
  if (isNew) { e.id = genId("o"); e.rel = `${DIRS.olay}/${fileSafe(e.title)}.md`; if (store.files.has(e.rel)) throw new Error("Bu adla bir olay zaten var."); await store.write(e.rel, eventText(e, secs)); }
  else { let t = await store.fresh(e.rel); for (const [k, v] of [["title", e.title], ["tarih", e.tarih], ["bitis", e.bitis], ["yer", e.yer]]) t = setFm(t, k, fmQ(v)); t = setFm(t, "kategori", e.kategori); t = setFm(t, "aliases", `[${(e.aliases || []).map(fmQ).join(", ")}]`); for (const sn of EVENT_SEC) if (secs[sn] !== undefined) t = setSection(t, sn, secs[sn]); await store.write(e.rel, t); }
  await store.log(isNew ? "olay-eklendi" : "olay-guncellendi", e.rel, e.title, "", e.tarih);
}
async function saveProfile(name, type, fields, aliases, secs) { // var olan profil dosyası değişiyorsa store.write onay ister
  const en = DB.entNotes.get(name); let rel, text, isNew = !en;
  if (isNew) { rel = `${DIRS.ent}/${fileSafe(name)}.md`; text = `---\ntype: ${ENT_SLUG[type] || "kavram"}\ntitle: ${fmQ(name)}\nid: ${genId("e")}\ntags: [tur/kavram, islem/ham]\n---\n`; }
  else { rel = en.rel; text = await store.fresh(rel); text = setFm(text, "type", ENT_SLUG[type] || "kavram"); }
  for (const [k, v] of Object.entries(fields)) text = setFm(text, k, v ? fmQ(v) : "");
  text = setFm(text, "aliases", aliases.length ? `[${aliases.map(fmQ).join(", ")}]` : "");
  for (const [t, v] of Object.entries(secs)) if (v.trim() || (en && en.sections.some(s => s.title === t))) text = setSection(text, t, v.trim());
  await store.write(rel, text); await store.log(isNew ? "profil-olusturuldu" : "profil-guncellendi", rel, name, "", type);
}
async function saveDefter(n, isNew) {
  if (isNew) { n.id = genId("d"); n.olusturma = today(); let base = fileSafe(n.title), k = 1; while (store.files.has(`${DIRS.defter}/${base}.md`)) base = fileSafe(n.title) + " " + (++k); n.rel = `${DIRS.defter}/${base}.md`; }
  n.guncelleme = today(); const before = isNew ? "" : (DB.defter.get(n.id) || {}).durum || "";
  await store.write(n.rel, defterText(n)); await store.log(isNew ? "defter-eklendi" : (n.tur === "hipotez" ? "hipotez-guncellendi" : "defter-guncellendi"), n.rel, n.title, before, n.durum || "");
}
async function writeList(rel, title, lines) { await store.write(rel, listFile(title, lines)); }
async function saveQueue() { await writeList(F_KUYRUK, "Araştırma kuyruğu", DB.queue.map(queueLine)); }
async function saveClusters() { await writeList(F_KUME, "Karşılaştırma kümeleri", DB.clusters.map(clusterLine)); }
async function writeCuriosities(list) { await writeList(F_MERAK, "Merak kartları", list.map(curiosityLine)); }
async function saveCuriosity(c, isNew) { await writeCuriosities(isNew ? [...DB.curiosities, c] : DB.curiosities.map(x => x.id === c.id ? c : x)); await store.log(isNew ? "merak-eklendi" : "merak-guncellendi", F_MERAK, c.title, "", CURIOSITY_KINDS[c.kind].label); }
async function removeCuriosity(c) { await writeCuriosities(DB.curiosities.filter(x => x.id !== c.id)); await store.log("merak-silindi", F_MERAK, c.title, "", "silindi"); }
async function toggleCheck(ch, done) {
  await editLine(ch.rel, ch.idx, ch.line, l => l.replace(/^- \[[ xX]\] /, done ? "- [x] " : "- [ ] "), { what: `Kontrol maddesi ${done ? "tamamlandı" : "açık"} olarak işaretlenecek.` });
  await store.log("kontrol", ch.rel, clip(unlink(ch.text), 160), done ? "açık" : "tamam", done ? "tamam" : "açık"); commit(done ? "İşaretlendi" : "İşaret kaldırıldı");
}

/* ================== Benzer iddia bulma (yerel, dış servis yok) ================== */
const STOP = new Set("ve ile bir bu su da de ki icin gibi olarak olan oldugu daha cok en ise ama veya ya hem her ne o onun bunu buna gore kadar sonra once var yok ben biz siz onlar bunlar sey seyi diye mi mu degil ancak yani ayni iste hatta zaten bile tum butun ayrica cunku eger artik simdi burada orada videoda anlatici anlaticiya iddia ediliyor soyluyor soyleniyor oldugunu olduguna edilen eden etmis olmus".split(" "));
function stems(text) { const out = new Set(); for (const w of fold(unlink(text)).split(/[^a-z0-9]+/)) { if (w.length < 3 || STOP.has(w)) continue; out.add(/^\d+$/.test(w) ? w : w.slice(0, 5)); } return out; }
function simIndex() {
  if (DB._sim) return DB._sim; const df = new Map();
  const vec = DB.claims.map(c => { const s = stems(c.text); for (const t of s) df.set(t, (df.get(t) || 0) + 1); return s; });
  const N = DB.claims.length || 1; const idf = t => Math.log(1 + N / (df.get(t) || 1));
  const norm = vec.map(v => { let n = 0; for (const t of v) n += idf(t) ** 2; return Math.sqrt(n) || 1; });
  return DB._sim = { vec, idf, norm };
}
function simScore(a, b) {
  const S = simIndex(), x = S.vec[a.gid], y = S.vec[b.gid]; let dot = 0; const [p, q] = x.size < y.size ? [x, y] : [y, x];
  for (const t of p) if (q.has(t)) dot += S.idf(t) ** 2;
  let sh = 0; for (const e of a.ents) if (b.ents.has(e)) sh++;
  return dot / (S.norm[a.gid] * S.norm[b.gid]) + Math.min(sh, 2) * 0.07;
}
function similarClaims(c, n = 8, min = 0.2) {
  const out = []; for (const o of DB.claims) { if (o === c) continue; const s = simScore(c, o); if (s >= min) out.push({ c: o, s }); }
  return out.sort((a, b) => b.s - a.s).slice(0, n);
}
/* Bir iddia kümesinde benzerleri gruplar (öneri). En az iki farklı video/anlatıcı içeren gruplar döner. */
function suggestClusters(claims, min = 0.3) {
  const par = claims.map((_, i) => i); const find = i => par[i] === i ? i : (par[i] = find(par[i]));
  for (let i = 0; i < claims.length; i++) for (let j = i + 1; j < claims.length; j++) if (simScore(claims[i], claims[j]) >= min) par[find(i)] = find(j);
  const g = new Map(); claims.forEach((c, i) => { const r = find(i); if (!g.has(r)) g.set(r, []); g.get(r).push(c); });
  return [...g.values()].filter(a => a.length > 1 && (new Set(a.map(c => c.note.title)).size > 1 || new Set(a.map(whoOf)).size > 1)).sort((a, b) => b.length - a.length);
}

/* ================== Zaman çizelgesi öğeleri (ayrı tarih alanları ayrı kategoride) ================== */
function timelineItems() {
  const out = [];
  DB.timelineRaw.forEach(t => out.push({ cat: "iddia", year: t.year, label: t.event, st: t.st, stRaw: t.stRaw, video: t.video, ts: t.ts, who: t.who, accepted: t.accepted }));
  for (const ev of DB.events.values()) { const y = parseYear(ev.tarih); if (y != null) out.push({ cat: EVENT_CAT[ev.kategori] ? ev.kategori : "diger", year: y, end: parseYear(ev.bitis), label: ev.title, ent: ev.title, dateRaw: ev.tarih }); }
  for (const e of DB.entNotes.values()) { const b = parseYear(e.fm.dogum), d = parseYear(e.fm.olum); if (b != null) out.push({ cat: "yasam", year: b, end: d, label: e.title, ent: e.title, dateRaw: fmGet(e.fm, "dogum") + (d != null ? " – " + fmGet(e.fm, "olum") : "") }); }
  for (const s of DB.sources.values()) { const y = parseYear(s.yayin_tarihi); if (y != null) out.push({ cat: "yayin", year: y, label: s.ad, src: s.id, dateRaw: s.yayin_tarihi }); }
  for (const n of DB.notes) { const y = parseYear(n.yayin); if (y != null) out.push({ cat: "video", year: y, label: n.title, video: n.title, dateRaw: n.yayin }); }
  out.sort((a, b) => a.year - b.year); out.forEach((t, i) => t.i = i); return out;
}

/* ================== Otomatik araştırma kuyruğu ================== */
function autoQueue() {
  const out = [], pinned = new Set(DB.queue.map(q => q.bag));
  const push = (k, tur, konu, href, prio = "orta") => { if (!pinned.has(k)) out.push({ k, tur, konu, href, prio }); };
  for (const c of DB.claims) if (c.st === "cel" && !c.dossier) push("iddia:" + c.key, "Çelişkili iddia (dosyası açılmamış)", `[${c.ts}] ${clip(unlink(c.text), 150)}`, "#/iddia/" + enc(c.key), "yüksek");
  for (const d of DB.dossiers.values()) {
    const n = evCount(d); if (d.arastirma === "tamamlandi") continue;
    if (!n.des && !n.kar && !n.bag) push("kaynak:" + d.id, "Kaynağı eksik iddia", d.baslik, "#/iddia/" + d.id, "yüksek");
    else if (n.des && !n.kar) push("karsit:" + d.id, "Karşıt kanıt bekleyen iddia", d.baslik, "#/iddia/" + d.id);
    if (n.bekleyen) push("yz:" + d.id, "Onay bekleyen YZ önerisi", `${d.baslik} (${n.bekleyen} öneri)`, "#/iddia/" + d.id, "yüksek");
  }
  DB.timelineRaw.forEach(t => { if (t.st === "dog" && (!t.accepted || t.accepted === "—")) push("zaman:" + t.video + "@" + t.ts + ":" + t.year, "Doğrulanmamış tarihsel bilgi", `${yearLabel(t.year)} · ${clip(unlink(t.event), 120)}`, "#/zaman?q=" + enc(clip(unlink(t.event), 30)), "düşük"); });
  for (const n of DB.notes) if (!n.anlatici.length) push("anlatici:" + n.title, "Kimliği belirsiz kişi", `Anlatıcısı belli olmayan video: ${n.title}`, "#/video/" + enc(n.title), "düşük");
  const unsure = new Set(); for (const c of DB.claims) if (/\?\)/.test(c.who)) unsure.add(whoOf(c));
  for (const w of unsure) push("kisi:" + w, "Kimliği belirsiz kişi", `Adı/kimliği kesin değil: ${w}`, "#/varlik/" + enc(w), "düşük");
  for (const b of DB.books) if (!/^gerçek/.test(b.status)) push("kitap:" + b.title, "Kaynağı belirsiz kitap", `${b.title}${b.author !== "—" ? " — " + b.author : ""} (${b.status || "?"})`, "#/kitaplik?q=" + enc(b.title), /^şüpheli/.test(b.status) ? "orta" : "düşük");
  for (const n of DB.defter.values()) if (n.tur === "soru" && (!n.durum || n.durum === "açık")) push("soru:" + n.id, "Yanıtlanmamış araştırma sorusu", n.title, "#/defter/" + n.id);
  return out;
}
