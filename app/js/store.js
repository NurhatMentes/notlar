"use strict";
/* ================== Klasörler ================== */
const DIRS = {
  video: "10-Kaynaklar", ent: "20-Kavramlar", analiz: "30-Analiz", kanit: "40-Kanitlar", dosya: "40-Kanitlar/Iddialar",
  kaynak: "40-Kanitlar/Kaynaklar", ekler: "40-Kanitlar/Dosyalar", olay: "50-Olaylar", defter: "60-Arastirma",
  rapor: "70-Raporlar", gecmis: "80-Gecmis", surum: "80-Gecmis/surumler", tr: "90-Dokumler"
};
const DATA_TOP = ["10-Kaynaklar", "20-Kavramlar", "30-Analiz", "40-Kanitlar", "50-Olaylar", "60-Arastirma", "70-Raporlar", "80-Gecmis"];
const F_KUYRUK = DIRS.defter + "/_Kuyruk.md", F_KUME = DIRS.defter + "/_Karsilastirmalar.md", F_MERAK = DIRS.defter + "/_Merak.md";

/* ================== IndexedDB (klasör bağlantısını hatırlamak için) ================== */
const idb = {
  db: null,
  open() { return this.db || (this.db = new Promise((res, rej) => { const r = indexedDB.open("iby-notlar", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); },
  async get(k) { try { const d = await this.open(); return await new Promise(r => { const q = d.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); } catch (e) { return null; } },
  async set(k, v) { try { const d = await this.open(); await new Promise(r => { const t = d.transaction("kv", "readwrite"); t.objectStore("kv").put(v, k); t.oncomplete = () => r(); t.onerror = () => r(); }); } catch (e) { } },
};

/* ================== Arka uçlar ==================
   FsBackend  : File System Access API (yerel, okuma + yazma)
   MemBackend : bellekte dosya haritası (çevrim içi paket, salt okunur klasör yüklemesi, testler) */
class FsBackend {
  constructor(root) { this.root = root; this.writable = true; this.name = root.name; this.kind = "fs"; }
  async dirOf(rel, create) { const parts = rel.split("/"); parts.pop(); let h = this.root; for (const p of parts) h = await h.getDirectoryHandle(p, { create: !!create }); return h; }
  async walk() {
    const files = new Map(), ftimes = new Map(), mtimes = new Map();
    const rec = async (h, prefix) => {
      const jobs = [];
      for await (const [name, ch] of h.entries()) {
        const rel = prefix + name;
        if (ch.kind === "directory") { if (rel === DIRS.surum || rel === DIRS.ekler) continue; jobs.push(rec(ch, rel + "/")); }
        else if (name.endsWith(".md")) jobs.push(ch.getFile().then(async f => { files.set(rel, await f.text()); ftimes.set(rel, f.lastModified); }));
      }
      await Promise.all(jobs);
    };
    for (const d of DATA_TOP) { let h; try { h = await this.root.getDirectoryHandle(d); } catch (e) { continue; } await rec(h, d + "/"); }
    try { const th = await this.root.getDirectoryHandle(DIRS.tr); for await (const [name, ch] of th.entries()) if (ch.kind === "file" && / - transkript\.md$/.test(name)) mtimes.set(name.replace(/ - transkript\.md$/, ""), (await ch.getFile()).lastModified); } catch (e) { }
    return { files, mtimes, ftimes };
  }
  async file(rel) { const d = await this.dirOf(rel, false); return (await d.getFileHandle(rel.split("/").pop())).getFile(); }
  async read(rel) { return (await this.file(rel)).text(); }
  async write(rel, data) { const d = await this.dirOf(rel, true); const h = await d.getFileHandle(rel.split("/").pop(), { create: true }); const w = await h.createWritable(); await w.write(data); await w.close(); }
  async remove(rel) { const d = await this.dirOf(rel, false); await d.removeEntry(rel.split("/").pop()); }
  async list(dir) { const out = []; try { const parts = dir.split("/"); let h = this.root; for (const p of parts) h = await h.getDirectoryHandle(p); for await (const [name, ch] of h.entries()) if (ch.kind === "file") out.push(name); } catch (e) { } return out; }
  async transcript(name) { try { return await this.read(DIRS.tr + "/" + name); } catch (e) { return null; } }
}
class MemBackend {
  constructor(files, { writable = false, tr = null, mtimes = null, name = "bellek", kind = "mem" } = {}) { this.files = files; this.writable = writable; this.tr = tr; this.mtimes = mtimes || new Map(); this.name = name; this.kind = kind; }
  async walk() { const files = new Map(); for (const [k, v] of this.files) if (!k.startsWith(DIRS.tr + "/") && !k.startsWith(DIRS.surum + "/") && k.endsWith(".md")) files.set(k, v); return { files, mtimes: this.mtimes, ftimes: new Map() }; }
  async read(rel) { if (!this.files.has(rel)) throw new Error("Dosya yok: " + rel); return this.files.get(rel); }
  async file(rel) { return new Blob([await this.read(rel)]); }
  async write(rel, data) { if (!this.writable) throw new Error("Salt okunur depoya yazılamaz."); this.files.set(rel, data); }
  async remove(rel) { if (!this.writable) throw new Error("Salt okunur depodan silinemez."); this.files.delete(rel); }
  async list(dir) { return [...this.files.keys()].filter(k => k.startsWith(dir + "/") && !k.slice(dir.length + 1).includes("/")).map(k => k.slice(dir.length + 1)); }
  async transcript(name) { if (this.tr) return this.tr(name); return this.files.get(DIRS.tr + "/" + name) ?? null; }
}

/* ================== Depo ================== */
const store = {
  be: null, mode: null, files: new Map(), mtimes: new Map(), ftimes: new Map(), video: null, built: null,
  get canEdit() { return !!(this.be && this.be.writable); },
  async load() { const r = await this.be.walk(); this.files = r.files; this.mtimes = r.mtimes; this.ftimes = r.ftimes || new Map(); },
  /* Diskten taze okur (Obsidian aynı anda değiştirmiş olabilir) */
  async fresh(rel) { const t = (await this.be.read(rel)).replace(/\r\n/g, "\n"); this.files.set(rel, t); return t; },
  async exists(rel) { try { await this.be.read(rel); return true; } catch (e) { return false; } },
  guard() { if (!this.canEdit) throw new Error("Bu sürüm salt okunur. Düzenlemek için bilgisayarındaki uygulamada not klasörünü bağla."); },
  /* Yazmadan önce var olan dosyanın kopyasını 80-Gecmis/surumler altına alır */
  /* opts.confirmed: kullanıcı bu değişikliği ayrı bir önizlemede onayladı (geçiş, geri yükleme, sürüme dönüş)
     opts.what: onay kutusunda gösterilecek açıklama. Var olan eski notlar (10/20/30/90) sorulmadan değiştirilmez. */
  async write(rel, text, opts = {}) {
    this.guard(); if (!opts.raw) text = text.replace(/\r\n/g, "\n");   // opts.raw: geri yüklemede satır sonları dahil bayt bayt yaz
    let old = null; try { old = await this.be.read(rel); if (!opts.raw) old = old.replace(/\r\n/g, "\n"); } catch (e) { }
    if (old === text) return false;
    if (old !== null && isLegacy(rel) && !opts.confirmed && !this.legacyOk && localStorage.getItem("iby_kilit") !== "serbest") {
      if (!(await askLegacy(rel, opts.what))) { const e = new Error("Vazgeçildi; not değiştirilmedi."); e.cancel = true; throw e; }
    }
    if (old !== null && !rel.startsWith(DIRS.gecmis + "/")) await this.be.write(`${DIRS.surum}/${fileStamp()}__${rel.replace(/\//g, "__")}`, old);
    await this.be.write(rel, text); this.files.set(rel, text); this.ftimes.set(rel, Date.now()); return true;
  },
  async remove(rel) {
    this.guard(); let old = null; try { old = await this.be.read(rel); } catch (e) { }
    if (old !== null) await this.be.write(`${DIRS.surum}/${fileStamp()}__SILINDI__${rel.replace(/\//g, "__")}`, old);
    await this.be.remove(rel); this.files.delete(rel);
  },
  /* Değişiklik günlüğü: 80-Gecmis/YYYY-AA.md */
  async log(kind, rel, summary, before, after) {
    if (!this.canEdit) return;
    const f = `${DIRS.gecmis}/${today().slice(0, 7)}.md`; let t;
    try { t = (await this.be.read(f)).replace(/\r\n/g, "\n"); } catch (e) { t = `---\ntype: gecmis\ntitle: "Değişiklik geçmişi ${today().slice(0, 7)}"\ntags: [tur/gecmis]\n---\n## Değişiklikler\n`; }
    t = t.replace(/\n*$/, "\n") + `- ${stamp()} | tür: ${kind} | kayıt: ${rel} | öz: ${kvClean(clip(summary, 300))} | önce: ${kvClean(clip(before, 400))} | sonra: ${kvClean(clip(after, 400))}\n`;
    await this.be.write(f, t); this.files.set(f, t);
  },
  async transcript(base) { try { return await this.be.transcript(base + ".md"); } catch (e) { return null; } },
  async videoFile(dosya) {
    if (!this.video || !dosya) return null;
    let parts = dosya.split("/").filter(Boolean); if (parts[0] === this.video.name) parts = parts.slice(1);
    try { let h = this.video; for (let i = 0; i < parts.length - 1; i++) h = await h.getDirectoryHandle(parts[i]); return await (await h.getFileHandle(parts[parts.length - 1])).getFile(); } catch (e) { return null; }
  },
};

/* Eski notlar: uygulamadan önce var olan Markdown kayıtları. Bunlara yazmak her zaman açık onay ister. */
const LEGACY_DIRS = [DIRS.video + "/", DIRS.ent + "/", DIRS.analiz + "/", DIRS.tr + "/"];
const isLegacy = rel => LEGACY_DIRS.some(d => rel.startsWith(d));
function askLegacy(rel, what) {
  return new Promise(res => {
    let done = false;
    modal({ title: "Mevcut not değişecek", html: `<p>Bu işlem var olan bir notu değiştirir:</p><p><code>${esc(rel)}</code></p>${what ? `<p>${esc(what)}</p>` : ""}<p class="muted small">Onaylarsan dosyanın şimdiki hâli önce 80-Gecmis/surumler altına kopyalanır.</p><label class="chk"><input type="checkbox" id="lg-rem"> Bu oturumda tekrar sorma</label>`, onClose: () => { if (!done) res(false); },
      buttons: [{ label: "Vazgeç", act: () => { done = true; res(false); } }, { label: "Notu değiştir", primary: true, act: m => { done = true; if ($("#lg-rem", m).checked) store.legacyOk = true; res(true); } }] });
  });
}

/* ================== Çevrim içi sürüm: şifreli paket ==================
   notlar.enc: {v, kdf:"PBKDF2-SHA256", iter, salt, iv, ct, gz, built}
   Anahtar = PBKDF2(kullanıcı adı + "\0" + parola, salt, iter) → AES-256-GCM. Parola hiçbir yere gönderilmez. */
const WEB = { pkg: null, key: null, keyStoreName: "iby_notlar_anahtar", url: "../notlar.enc" };
async function tryWeb() {
  if (!/^https?:$/.test(location.protocol)) return false;
  if (new URLSearchParams(location.search).get("yerel") === "1") return false;
  WEB.pkg = null; WEB.err = "";
  for (const u of ["notlar.enc", "../notlar.enc"]) {
    let r; try { r = await fetch(u, { cache: "no-cache" }); } catch (e) { continue; } if (!r.ok) continue;
    try { const p = await r.json(); if (!p || typeof p.ct !== "string" || !p.salt || !p.iv || !p.iter) throw new Error("eksik alan"); atob(p.ct.slice(0, 64)); WEB.pkg = p; }
    catch (e) { WEB.err = "Şifreli paket (notlar.enc) bozuk ya da eksik: " + (e.message || e) + ". Paketi yeniden yayınla."; store.mode = "web"; return true; }
    break;
  }
  if (!WEB.pkg) return false;
  store.mode = "web";
  const cached = sessionStorage.getItem(WEB.keyStoreName) || localStorage.getItem(WEB.keyStoreName);
  if (cached) { try { const key = await crypto.subtle.importKey("raw", b64d(cached), "AES-GCM", true, ["decrypt"]); await openPackage(key); return true; } catch (e) { forgetKey(); } }
  return true;
}
function forgetKey() { sessionStorage.removeItem(WEB.keyStoreName); localStorage.removeItem(WEB.keyStoreName); }
async function deriveKey(user, pass) {
  const p = WEB.pkg; const mat = new TextEncoder().encode(user.trim().normalize("NFC") + "\u0000" + pass.normalize("NFC"));
  const base = await crypto.subtle.importKey("raw", mat, "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: b64d(p.salt), iterations: p.iter }, base, { name: "AES-GCM", length: 256 }, true, ["decrypt"]);
}
async function openPackage(key) {
  const p = WEB.pkg;
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64d(p.iv) }, key, b64d(p.ct)); // yanlış anahtar → hata
  let bytes = new Uint8Array(plain);
  if (p.gz) { const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")); bytes = new Uint8Array(await new Response(s).arrayBuffer()); }
  const data = JSON.parse(new TextDecoder().decode(bytes));
  const files = new Map(Object.entries(data.files || {}));
  const mt = new Map(Object.entries(data.mtimes || {}).map(([k, v]) => [k, Date.parse(v)]));
  store.be = new MemBackend(files, { writable: false, mtimes: mt, name: "çevrim içi paket", kind: "web" });
  store.built = data.built || p.built || null; WEB.key = key;
  await store.load();
}
async function doLogin(ev) {
  ev.preventDefault();
  const u = $("#lu").value, pw = $("#lp").value, rem = $("#lr").checked, err = $("#lerr"), btn = $("#lbtn");
  if (!u || !pw) { err.textContent = "Kullanıcı adı ve parola gerekli."; return; }
  btn.disabled = true; err.textContent = "Anahtar türetiliyor…";
  try {
    const key = await deriveKey(u, pw); await openPackage(key);
    const raw = b64e(new Uint8Array(await crypto.subtle.exportKey("raw", key)));
    (rem ? localStorage : sessionStorage).setItem(WEB.keyStoreName, raw);
    rebuild(); render();
  } catch (e) { btn.disabled = false; WEB.key = null; err.textContent = e.name === "OperationError" ? "Kullanıcı adı veya parola yanlış (ya da paket bozulmuş)." : "Paket açılamadı: içerik bozuk olabilir (" + (e.message || e.name || e) + ")."; }
}
function logout() { forgetKey(); location.reload(); }

/* ================== Klasör bağlama (yerel sürüm) ================== */
async function verifyPerm(handle, write) {
  const opts = { mode: write ? "readwrite" : "read" };
  if (await handle.queryPermission(opts) === "granted") return true;
  return (await handle.requestPermission(opts)) === "granted";
}
async function connectFs(h) { store.be = new FsBackend(h); store.mode = "fs"; await idb.set("root", h); await store.load(); rebuild(); render(); }
async function pickRoot() {
  try {
    const h = await window.showDirectoryPicker({ id: "arastirma", mode: "readwrite" });
    try { await h.getDirectoryHandle(DIRS.video); } catch (e) { toast("Bu klasörde '10-Kaynaklar' yok. Notların asıl klasörünü seç (Obsidian kasasındaki 400-Arastirma).", "err"); return; }
    await connectFs(h);
  } catch (e) { if (e.name !== "AbortError") showError(e); }
}
async function reconnect() { const h = await idb.get("root"); if (!h) return pickRoot(); try { if (await verifyPerm(h, true)) await connectFs(h); } catch (e) { showError(e); } }
/* Deneme alanı: tarayıcının kendi özel dosya sistemi (OPFS). Gerçek notlara dokunmadan her şeyi denemek için. */
async function connectSandbox() {
  const root = await navigator.storage.getDirectory(); let ok = true; try { await root.getDirectoryHandle(DIRS.video); } catch (e) { ok = false; }
  if (!ok) return false;
  store.be = new FsBackend(root); store.be.name = "deneme alanı (tarayıcı içi kopya)"; store.mode = "fs"; store.sandbox = true; store.legacyOk = false; await store.load(); rebuild(); render(); return true;
}
async function pickVideoDir() {
  try { const h = await window.showDirectoryPicker({ id: "iby-video", mode: "read" }); store.video = h; await idb.set("video", h); toast("Video klasörü bağlandı: " + h.name); render(true); }
  catch (e) { if (e.name !== "AbortError") showError(e); }
}
function pickReadOnly() {
  const inp = document.createElement("input"); inp.type = "file"; inp.webkitdirectory = true; inp.multiple = true;
  inp.onchange = async () => {
    try {
      const files = new Map(), trs = new Map(), mt = new Map();
      for (const f of inp.files) {
        const p = f.webkitRelativePath.split("/").slice(1).join("/"); if (!p.endsWith(".md")) continue;
        if (p.startsWith(DIRS.tr + "/")) { trs.set(p.slice(DIRS.tr.length + 1), f); const m = p.match(/\/(.+) - transkript\.md$/); if (m) mt.set(m[1], f.lastModified); }
        else if (DATA_TOP.some(d => p.startsWith(d + "/")) && !p.startsWith(DIRS.surum + "/")) files.set(p, await f.text());
      }
      if (![...files.keys()].some(k => k.startsWith(DIRS.video + "/"))) { toast("Seçilen klasörde '10-Kaynaklar' bulunamadı.", "err"); return; }
      store.be = new MemBackend(files, { writable: false, mtimes: mt, name: "yüklenen klasör", kind: "ro", tr: async name => trs.has(name) ? trs.get(name).text() : null });
      store.mode = "ro"; await store.load(); rebuild(); render();
    } catch (e) { showError(e); }
  };
  inp.click();
}
