"""10-Kaynaklar notlarında ad yazımlarını tekleştirir, söyleyen: kişilerini wikilink yapar,
İddialar bölümünü dakikaya göre sıralar. Kullanım: python normalize.py [--dry]"""
import os, re, sys, glob

DIR = os.environ.get("NOT_DIR", r"F:\Nurhat\Arastirma\10-Kaynaklar")
DRY = "--dry" in sys.argv

ALIAS = {
    "Bucegi Dağı": "Bucegi Dağları",
    "Ley hatları": "Ley hattı",
    "Younger Dryas": "Genç Dryas",
    "Hz. Süleyman": "Süleyman",
    "Göbekli Tepe": "Göbeklitepe",
    "Kont Saint Germain": "Saint Germain Kontu",
}

files = sorted(glob.glob(os.path.join(DIR, "*.md")))
raw = {f: open(f, "rb").read() for f in files}
texts = {f: raw[f].decode("utf-8").replace("\r\n", "\n") for f in files}
ALLOWED = {"tur/kaynak","konu/ufo","konu/antik-uygarlik","konu/boyut-kapisi","konu/ezoterik","konu/mitoloji","konu/gizli-tarih","durum/dogrulanmadi","durum/celiskili","durum/destekli","durum/curutuldu","islem/ham"}

# kişiler = tüm notlardaki anlatici/kisiler alanlarındaki adlar
people = set()
for t in texts.values():
    for field in ("anlatici", "kisiler"):
        m = re.search(rf"^{field}:\s*\[(.*)\][ \t]*$", t, re.M)
        if m:
            people.update(re.findall(r"\[\[([^\]]+)\]\]", m.group(1)))
people = {ALIAS.get(p, p) for p in people}

ts_re = re.compile(r"^- \[(\d{2}):(\d{2}):(\d{2})\]")

def sort_claims(t):
    m = re.search(r"(^## İddialar\s*\n)(.*?)(?=^## )", t, re.M | re.S)
    if not m:
        return t
    lines = m.group(2).split("\n")
    # bir iddia = "- [hh:mm:ss]" ile başlayan satır + ona ait devam satırları
    items, cur, head = [], None, []
    for ln in lines:
        if ts_re.match(ln):
            cur = [ln]; items.append(cur)
        elif cur is not None and ln.strip():
            cur.append(ln)
        elif cur is None:
            head.append(ln)
    if not items:
        return t
    key = lambda it: tuple(map(int, ts_re.match(it[0]).groups()))
    items_sorted = sorted(items, key=key)  # stable
    body = "\n".join(head + [l for it in items_sorted for l in it]) + "\n\n"
    if head and not "".join(head).strip():
        body = "\n".join(l for it in items_sorted for l in it) + "\n\n"
    return t[: m.start(2)] + body + t[m.end(2):]

def link_speaker(t):
    def rep(m):
        name = m.group(1).strip()
        base = ALIAS.get(name, name)
        if base in people:
            return f"söyleyen: [[{base}]]{m.group(2)}"
        return m.group(0)
    return re.sub(r"söyleyen: ([^\[\]—(]+?)(\s*(?:\(|—|$))", rep, t, flags=re.M)

changed = 0
for f, t in texts.items():
    n = t
    for a, b in ALIAS.items():
        n = n.replace(f"[[{a}]]", f"[[{b}]]")
    n = link_speaker(n)
    n = sort_claims(n)
    # frontmatter listelerinde aynı öğe iki kez geçerse teke indir
    def dedup(m):
        items = re.findall(r'"\[\[[^\]]+\]\]"', m.group(2))
        seen = []
        for i in items:
            if i not in seen:
                seen.append(i)
        return f"{m.group(1)}[{', '.join(seen)}]"
    n = re.sub(r"^((?:anlatici|yerler|kavramlar|kisiler): )\[(.*)\][ \t]*$", dedup, n, flags=re.M)
    # anlatıcı yalnız İlhan Berat Yılmam ise kanal onun YouTube kanalı (yayında kendisi söylüyor)
    if re.search(r'^anlatici: \["\[\[İlhan Berat Yılmam\]\]"\]$', n, re.M):
        n = n.replace('kanal: "bilinmiyor"', 'kanal: "İlhan Berat Yılmam"', 1)
    tm = re.search(r"^tags: \[(.*)\]$", n, re.M)
    bad = [x.strip() for x in tm.group(1).split(",")] if tm else ["(tags yok)"]
    bad = [x for x in bad if x not in ALLOWED]
    if bad:
        print("  İZİN DIŞI ETİKET:", os.path.basename(f), bad)
    if n != t or b"\r" in raw[f]:
        changed += 1
        print("değişti:", os.path.basename(f))
        if not DRY:
            open(f, "w", encoding="utf-8", newline="\n").write(n)
print(f"{changed}/{len(files)} not güncellendi", "(deneme)" if DRY else "")
