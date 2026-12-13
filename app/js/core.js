"use strict";
/* ================== Temel yardımcılar ================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const unesc = t => t.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const enc = encodeURIComponent;
const dec = s => { try { return decodeURIComponent(s); } catch (e) { return s; } };
const low = s => (s || "").toLocaleLowerCase("tr");
const FOLD = { "ı": "i", "ğ": "g", "ü": "u", "ş": "s", "ö": "o", "ç": "c", "â": "a", "î": "i", "û": "u" };
/* Türkçe harf katlama: arama ve eşleştirmede İ/ı, ş/s vb. farkını yok sayar */
const fold = s => low(s).replace(/[ığüşöçâîû]/g, c => FOLD[c]).normalize("NFD").replace(/[̀-ͯ]/g, "");
const secOf = ts => { const [h, m, s] = ts.split(":").map(Number); return h * 3600 + m * 60 + s; };
const unlink = s => (s || "").replace(/\[\[([^\]|]+)(\|[^\]]*)?\]\]/g, (m, a, b) => b ? b.slice(1) : a);
const pad = n => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const stamp = () => { const d = new Date(); return `${today()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
let _fsN = 0;
const fileStamp = () => { const d = new Date(); return `${today().replace(/-/g, "")}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}-${String(d.getMilliseconds()).padStart(3, "0")}${String(++_fsN % 100).padStart(2, "0")}`; };
const fmtDate = ms => ms ? new Date(ms).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" }) : "";
const fileSafe = name => String(name || "").replace(/[#|^:%\[\]\\/*?"<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 90) || "adsiz";
const clip = (s, n) => { s = String(s || ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const uniq = a => [...new Set(a)];
const cmpTr = (a, b) => a.localeCompare(b, "tr");

/* Yıl ayrıştırma: "1947-07-08", "1947", "-9500", "M.Ö. 9500", "MÖ 9.500" → sayı (M.Ö. negatif) */
function parseYear(v) {
  if (v == null) return null; v = String(v).replace(/^"|"$/g, "").trim(); if (!v || v === "—") return null;
  let m;
  if ((m = v.match(/^(-?\d{1,9})$/))) return +m[1];
  if ((m = v.match(/^(-?\d{1,6})-(\d{1,2})(?:-(\d{1,2}))?/))) { const y = +m[1]; const f = ((+m[2] - 1) * 30.4 + (+(m[3] || 1))) / 366; return y + (y < 0 ? -f : f); }
  if ((m = v.match(/^(\d{4})(\d{2})(\d{2})$/))) return +m[1] + ((+m[2] - 1) * 30.4 + +m[3]) / 366;
  if ((m = v.match(/M\.?\s?[ÖO]\.?\s*([\d.]+)/i))) return -(+m[1].replace(/\./g, ""));
  if ((m = v.match(/(\d{3,4})/))) return +m[1];
  return null;
}
const yearLabel = y => { const r = Math.trunc(y); return r < 0 ? `M.Ö. ${Math.abs(r).toLocaleString("tr")}` : (r < 1000 ? `M.S. ${r}` : String(r)); };

/* ================== Bildirim, pencere, form ================== */
function toast(msg, kind) { const t = $("#toast"); t.textContent = msg; t.className = "toast show" + (kind ? " " + kind : ""); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), kind === "err" ? 6000 : 2600); }
function showError(e) { if (e && e.cancel) { toast(e.message); return; } console.error(e); toast(e && e.message ? e.message : String(e), "err"); }
function modal({ title, html, wide, buttons = [], onOpen, onClose }) {
  const m = document.createElement("div"); m.className = "modal";
  m.innerHTML = `<div class="box ${wide ? "wide" : ""}"><header><b>${esc(title)}</b><button class="iconbtn" data-close title="Kapat (Esc)">✕</button></header><div class="mbody">${html}</div>${buttons.length ? `<footer>${buttons.map((b, i) => `<button class="btn ${b.primary ? "primary" : ""} ${b.danger ? "danger" : ""}" data-b="${i}">${esc(b.label)}</button>`).join("")}</footer>` : ""}</div>`;
  document.body.appendChild(m);
  let closed = false;
  const close = () => { if (closed) return; closed = true; m.remove(); onClose && onClose(); };
  m.addEventListener("mousedown", e => { if (e.target === m) close(); });
  m.addEventListener("click", async e => {
    if (e.target.closest("[data-close]")) return close();
    const b = e.target.closest("[data-b]"); if (!b || b.disabled) return;
    const def = buttons[+b.dataset.b]; b.disabled = true;
    try { const r = def.act ? await def.act(m) : undefined; if (r !== false) close(); else b.disabled = false; }
    catch (err) { b.disabled = false; showError(err); }
  });
  m._close = close; onOpen && onOpen(m);
  const f = $("input,textarea,select", m); f && setTimeout(() => f.focus(), 30);
  return { el: m, close };
}
function confirmBox(msg, okLabel = "Evet", danger = false) {
  return new Promise(res => { let done = false; modal({ title: "Onay", html: `<p style="margin:0;white-space:pre-wrap">${esc(msg)}</p>`, onClose: () => { if (!done) res(false); }, buttons: [{ label: "Vazgeç", act: () => { done = true; res(false); } }, { label: okLabel, primary: !danger, danger, act: () => { done = true; res(true); } }] }); });
}
/* fields: [{k,label,type,value,opts,hint,wide,rows,list,ph}]  type: text|textarea|select|date|checks|url */
function formHtml(fields) {
  return `<div class="form">` + fields.map(f => {
    const v = f.value ?? ""; let inp;
    if (f.type === "head") return `<div class="fhead wide">${esc(f.label)}</div>`;
    if (f.type === "textarea") inp = `<textarea name="${f.k}" rows="${f.rows || 3}" placeholder="${esc(f.ph || "")}">${esc(v)}</textarea>`;
    else if (f.type === "select") inp = `<select name="${f.k}">${f.opts.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? "selected" : ""}>${esc(lab)}</option>`; }).join("")}</select>`;
    else if (f.type === "checks") return `<div class="fld wide"><span>${esc(f.label)}</span><div class="checksrow">${f.opts.map(([val, lab]) => `<label><input type="checkbox" name="${f.k}" value="${esc(val)}" ${(v || []).includes(val) ? "checked" : ""}> ${esc(lab)}</label>`).join("")}</div>${f.hint ? `<small>${esc(f.hint)}</small>` : ""}</div>`;
    else inp = `<input name="${f.k}" type="${f.type || "text"}" value="${esc(v)}" ${f.list ? `list="${f.list}"` : ""} placeholder="${esc(f.ph || "")}" autocomplete="off">`;
    return `<label class="fld ${f.wide || f.type === "textarea" ? "wide" : ""}"><span>${esc(f.label)}</span>${inp}${f.hint ? `<small>${esc(f.hint)}</small>` : ""}</label>`;
  }).join("") + `</div>`;
}
function formRead(root, fields) {
  const o = {};
  for (const f of fields) { if (f.type === "head") continue; if (f.type === "checks") o[f.k] = $$(`[name="${f.k}"]:checked`, root).map(x => x.value); else o[f.k] = ($(`[name="${f.k}"]`, root)?.value ?? "").trim(); }
  return o;
}
function download(name, content, mime = "text/plain;charset=utf-8") {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/* Sıkıştırmasız ZIP (bağımlılık yok). entries: [{name, text}] */
function makeZip(entries) {
  const te = new TextEncoder(); const T = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
  const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (~c) >>> 0; };
  const parts = [], cen = []; let off = 0;
  for (const e of entries) {
    const nm = te.encode(e.name), d = te.encode(e.text), c = crc(d);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x0021, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true);
    parts.push(new Uint8Array(h.buffer), nm, d);
    const g = new DataView(new ArrayBuffer(46)); g.setUint32(0, 0x02014b50, true); g.setUint16(4, 20, true); g.setUint16(6, 20, true); g.setUint16(8, 0x0800, true); g.setUint16(14, 0x0021, true); g.setUint32(16, c, true); g.setUint32(20, d.length, true); g.setUint32(24, d.length, true); g.setUint16(28, nm.length, true); g.setUint32(42, off, true);
    cen.push(new Uint8Array(g.buffer), nm); off += 30 + nm.length + d.length;
  }
  const cenSize = cen.reduce((s, p) => s + p.length, 0); const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true); end.setUint32(12, cenSize, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...cen, new Uint8Array(end.buffer)], { type: "application/zip" });
}
/* ZIP okuma (geri yükleme): saklanmış (0) ve deflate (8) girdiler; CRC doğrulanır. Bozuksa hata fırlatır. */
async function readZip(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), td = new TextDecoder("utf-8", { fatal: true });
  const T = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
  const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (~c) >>> 0; };
  let e = -1; for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error("ZIP dosyası bozuk ya da eksik (dizin sonu bulunamadı).");
  const count = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const out = [];
  for (let i = 0; i < count; i++) {
    if (p + 46 > u8.length || dv.getUint32(p, true) !== 0x02014b50) throw new Error("ZIP dizini bozuk.");
    const method = dv.getUint16(p + 10, true), crc0 = dv.getUint32(p + 16, true), csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true), nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = td.decode(u8.subarray(p + 46, p + 46 + nlen)); p += 46 + nlen + elen + clen;
    if (name.endsWith("/")) continue;
    if (off + 30 > u8.length || dv.getUint32(off, true) !== 0x04034b50) throw new Error("ZIP girdisi bozuk: " + name);
    const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true); if (start + csize > u8.length) throw new Error("ZIP dosyası eksik (kesilmiş): " + name);
    let data = u8.subarray(start, start + csize);
    if (method === 8) data = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    else if (method !== 0) throw new Error("Desteklenmeyen ZIP sıkıştırması: " + name);
    if (data.length !== usize || crc(data) !== crc0) throw new Error("ZIP girdisi bozuk (sağlama toplamı tutmuyor): " + name);
    out.push({ name: name.replace(/\\/g, "/"), text: td.decode(data) });
  }
  return out;
}
/* Kısa içerik özeti (değişiklik denetimi için; kriptografik değil) */
function hash32(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36) + "." + s.length; }
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64e = u8 => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };

/* ================== Markdown görüntüleme ================== */
let MD_EXPORT = false; // true iken wikilinkler düz metne çevrilir (rapor dışa aktarma)
function inline(s) {
  let h = esc(s);
  h = h.replace(/\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g, (m, t, a) => { if (MD_EXPORT) return a || t; return `<a href="${routeFor(unesc(t))}">${a || t}</a>`; });
  if (!MD_EXPORT) h = h.replace(/(<a href="#\/video\/([^"]+)">[^<]*<\/a>)\s*\[(\d{2}:\d{2}:\d{2})\]/g, (m, a, t, ts) => `${a} <span class="tsl" data-jump="${t}|${secOf(ts)}">[${ts}]</span>`);
  h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  h = h.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  return h.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^\s*][^*\n]*?)\*(?=[\s.,;:)!?]|$)/g, "$1<i>$2</i>").replace(/`([^`]+)`/g, "<code>$1</code>");
}
function mdRender(text) {
  const L = (text || "").replace(/\r\n/g, "\n").split("\n"); const out = []; let list = null, tbl = null, para = [];
  const fP = () => { if (para.length) { out.push("<p>" + para.map(inline).join("<br>") + "</p>"); para = []; } };
  const fL = () => { if (list) { out.push(`</${list}>`); list = null; } };
  const fT = () => { if (tbl) { out.push("<table class='tbl md'>" + tbl.map((r, i) => "<tr>" + r.map(c => i === 0 ? `<th>${inline(c)}</th>` : `<td>${inline(c)}</td>`).join("") + "</tr>").join("") + "</table>"); tbl = null; } };
  for (const raw of L) {
    const l = raw.trimEnd(); let m;
    if ((m = l.match(/^(#{1,4}) (.+)$/))) { fP(); fL(); fT(); const n = Math.min(m[1].length + 1, 5); out.push(`<h${n}>${inline(m[2])}</h${n}>`); }
    else if ((m = l.match(/^\s*[-*] (\[[ xX]\] )?(.*)$/))) { fP(); fT(); if (list !== "ul") { fL(); out.push("<ul>"); list = "ul"; } out.push(`<li>${m[1] ? (/x/i.test(m[1]) ? "☑ " : "☐ ") : ""}${inline(m[2])}</li>`); }
    else if ((m = l.match(/^\s*\d+[.)] (.*)$/))) { fP(); fT(); if (list !== "ol") { fL(); out.push("<ol>"); list = "ol"; } out.push(`<li>${inline(m[1])}</li>`); }
    else if (/^\|.*\|$/.test(l)) { fP(); fL(); if (/^\|[\s:|-]+\|$/.test(l)) continue; (tbl = tbl || []).push(l.slice(1, -1).split("|").map(s => s.trim())); }
    else if ((m = l.match(/^> ?(.*)$/))) { fP(); fL(); fT(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); }
    else if (!l.trim()) { fP(); fL(); fT(); }
    else { fL(); fT(); para.push(l); }
  }
  fP(); fL(); fT(); return out.join("");
}

/* ================== Frontmatter ve bölüm işlemleri ================== */
function parseList(v) {
  v = (v || "").trim(); if (!v) return []; if (!v.startsWith("[")) return [v.replace(/^"|"$/g, "")];
  const inner = v.slice(1, v.lastIndexOf("]")).trim(); if (!inner) return [];
  const out = []; const re = /\s*(?:"((?:[^"\\]|\\.)*)"|([^,]+))/g; let m;
  while ((m = re.exec(inner))) { const s = (m[1] ?? m[2]).trim(); if (s) out.push(s); }
  return out;
}
function parseFront(text) {
  text = (text || "").replace(/\r\n/g, "\n");
  const fm = {}; let body = text;
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (m) { body = text.slice(m[0].length); for (const l of m[1].split("\n")) { const k = l.match(/^([\w_]+):\s*(.*)$/); if (k) fm[k[1]] = k[2].replace(/\s+#\s.*$/, "").trim(); } }
  const sections = []; let cur = null; const lines = text.split("\n"); const startLine = text.slice(0, text.length - body.length).split("\n").length - 1;
  const pre = [];
  for (let i = startLine; i < lines.length; i++) {
    const l = lines[i]; const h = l.match(/^## (.+)$/);
    if (h) { cur = { title: h[1].trim(), lines: [], start: i }; sections.push(cur); continue; }
    if (cur) cur.lines.push(l); else pre.push(l);
  }
  for (const s of sections) while (s.lines.length && !s.lines[s.lines.length - 1].trim()) s.lines.pop();
  return { text, fm, sections, lines, pre: pre.join("\n").trim() };
}
const fmGet = (fm, k) => (fm[k] || "").replace(/^"|"$/g, "");
const fmQ = s => `"${String(s ?? "").replace(/"/g, "”").replace(/\r?\n/g, " ")}"`;
const fmList = a => `[${(a || []).join(", ")}]`;
/* Var olan dosyada tek bir frontmatter alanını değiştirir (dosyanın geri kalanına dokunmaz) */
function setFm(text, key, raw) {
  text = text.replace(/\r\n/g, "\n"); const m = text.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return raw == null || raw === "" ? text : `---\n${key}: ${raw}\n---\n` + text;
  let lines = m[1].split("\n"); const i = lines.findIndex(l => new RegExp("^" + key + ":").test(l));
  if (raw == null || raw === "") { if (i >= 0) lines.splice(i, 1); }
  else if (i >= 0) lines[i] = `${key}: ${raw}`; else lines.push(`${key}: ${raw}`);
  return "---\n" + lines.join("\n") + "\n---" + text.slice(m[0].length);
}
function setSection(text, title, body) {
  text = text.replace(/\r\n/g, "\n"); const lines = text.split("\n");
  const i = lines.findIndex(l => l.trim() === "## " + title);
  const block = ["## " + title, ...(body ? body.replace(/\s+$/, "").split("\n") : []), ""];
  if (i < 0) return text.replace(/\n*$/, "\n") + block.join("\n");
  let j = i + 1; while (j < lines.length && !/^## /.test(lines[j])) j++;
  lines.splice(i, j - i, ...block); return lines.join("\n");
}
/* "- anahtar: değer | anahtar: değer" satırları */
function kvParse(line) {
  const o = {}; line.replace(/^- (\[[ xX]\] )?/, "").split(" | ").forEach(p => { const m = p.match(/^([^:]+?):\s*(.*)$/); if (m) o[m[1].trim()] = m[2].trim().replace(/¦/g, "|").replace(/ ⏎ /g, "\n"); });
  return o;
}
const kvClean = v => String(v ?? "").replace(/\r?\n/g, " ⏎ ").replace(/\|/g, "¦").trim();
const kvLine = (pairs, box) => "- " + (box == null ? "" : box ? "[x] " : "[ ] ") + pairs.filter(([k, v]) => v !== undefined && v !== null && String(v) !== "").map(([k, v]) => `${k}: ${kvClean(v)}`).join(" | ");
