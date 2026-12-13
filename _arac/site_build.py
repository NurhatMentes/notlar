"""Çevrim içi site için şifreli paket (notlar.enc) üretir.

Paket: 10-Kaynaklar, 20-Kavramlar, 30-Analiz (+ isteğe bağlı 90-Dokumler) klasörlerindeki .md dosyaları
→ JSON → gzip → AES-256-GCM. Anahtar, kullanıcı adı + parola'dan PBKDF2-HMAC-SHA256 (600.000 tur) ile türetilir.
Parola hiçbir dosyaya yazılmaz; her yayında yeniden sorulur (ya da NOTLAR_USER / NOTLAR_PASS ortam değişkenleri).

Güvenlik notu: GitHub Pages statik bir sunucudur; sunucu tarafı oturum/kısıtlama yoktur. Koruma tamamen
şifrelemeye dayanır: paketi indiren biri parolayı bilmeden içeriği okuyamaz, ama çevrim dışı deneme yapabilir.
Bu yüzden parola UZUN olmalı (en az 4-5 kelimelik bir cümle). Yayın ayarları: _arac/yayin_ayar.json
"""
import os, sys, io, json, gzip, base64, hashlib, secrets, getpass, datetime, unicodedata
if hasattr(sys.stdout, "buffer"): sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AYAR = os.path.join(ROOT, "_arac", "yayin_ayar.json")
ITER = 600_000

def load_cfg():
    cfg = json.load(open(AYAR, encoding="utf-8")) if os.path.exists(AYAR) else {}
    cfg.setdefault("transkriptleri_yayinla", False)
    cfg.setdefault("yayinlanmayacak_notlar", [])
    if not cfg.get("salt"):
        cfg["salt"] = base64.b64encode(secrets.token_bytes(16)).decode()
    json.dump(cfg, open(AYAR, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    return cfg

def data_root():
    """Notların gerçek klasörü. 10-Kaynaklar bir bağlantıysa (junction) asıl klasörü bulur; yeni klasörler oradadır."""
    # NOTLAR_VERI: yalnız deneme paketi (NOTLAR_OUT) üretirken başka bir veri klasörü kullanılır; yayını etkilemez
    if os.environ.get("NOTLAR_VERI") and os.environ.get("NOTLAR_OUT"):
        return os.environ["NOTLAR_VERI"]
    return os.path.dirname(os.path.realpath(os.path.join(ROOT, "10-Kaynaklar")))

VERI = ["10-Kaynaklar", "20-Kavramlar", "30-Analiz", "40-Kanitlar", "50-Olaylar", "60-Arastirma", "70-Raporlar", "80-Gecmis"]
HARIC_KLASOR = {"80-Gecmis/surumler", "40-Kanitlar/Dosyalar"}   # dosya kopyaları ve PDF ekleri pakete girmez

def collect(cfg):
    files = {}
    haric = set(cfg["yayinlanmayacak_notlar"])
    base = data_root()
    dirs = VERI + (["90-Dokumler"] if cfg["transkriptleri_yayinla"] else [])
    for d in dirs:
        top = os.path.join(base, d)
        if not os.path.isdir(top):
            continue
        for cur, sub, names in os.walk(top):
            rel_dir = os.path.relpath(cur, base).replace("\\", "/")
            sub[:] = [x for x in sorted(sub) if (rel_dir + "/" + x) not in HARIC_KLASOR]
            for name in sorted(names):
                if name.endswith(".md") and name not in haric:
                    files[rel_dir + "/" + name] = open(os.path.join(cur, name), encoding="utf-8").read().replace("\r\n", "\n")
    return files

def credentials():
    user = os.environ.get("NOTLAR_USER") or input("Kullanıcı adı: ").strip()
    pw = os.environ.get("NOTLAR_PASS") or getpass.getpass("Parola (yazarken görünmez): ")
    if not user or not pw:
        sys.exit("Kullanıcı adı ve parola boş olamaz.")
    if any(ord(c) > 127 for c in user):
        print("UYARI: Kullanıcı adında Türkçe/özel karakter var; ASCII öneririm.")
    if len(pw) < 12:
        print("UYARI: Parola 12 karakterden kısa. Statik sitede koruma yalnız parola gücüne dayanır; uzun bir cümle kullan.")
    if not os.environ.get("NOTLAR_PASS"):
        pw2 = getpass.getpass("Parola (tekrar): ")
        if pw != pw2:
            sys.exit("Parolalar uyuşmuyor.")
    return unicodedata.normalize("NFC", user), unicodedata.normalize("NFC", pw)

def main():
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    cfg = load_cfg()
    files = collect(cfg)
    if not files:
        sys.exit("Paketlenecek not bulunamadı.")
    user, pw = credentials()
    salt = base64.b64decode(cfg["salt"])
    key = hashlib.pbkdf2_hmac("sha256", (user + "\x00" + pw).encode("utf-8"), salt, ITER, dklen=32)
    built = datetime.datetime.now().astimezone().isoformat(timespec="seconds")
    mtimes = {}
    trd = os.path.join(data_root(), "90-Dokumler")
    if os.path.isdir(trd):
        for name in os.listdir(trd):
            if name.endswith(" - transkript.md"):
                ts = os.path.getmtime(os.path.join(trd, name))
                mtimes[name[:-len(" - transkript.md")]] = datetime.datetime.fromtimestamp(ts).astimezone().isoformat(timespec="seconds")
    payload = json.dumps({"files": files, "built": built, "mtimes": mtimes}, ensure_ascii=False).encode("utf-8")
    gz = gzip.compress(payload, compresslevel=9)
    iv = secrets.token_bytes(12)
    ct = AESGCM(key).encrypt(iv, gz, None)
    pkg = {"v": 1, "kdf": "PBKDF2-SHA256", "iter": ITER, "enc": "AES-256-GCM", "gz": True,
           "salt": cfg["salt"], "iv": base64.b64encode(iv).decode(), "ct": base64.b64encode(ct).decode(), "built": built}
    out = os.environ.get("NOTLAR_OUT") or os.path.join(ROOT, "notlar.enc")   # NOTLAR_OUT: deneme paketi (yayını etkilemez)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(pkg, f)
    if not os.environ.get("NOTLAR_OUT"):
        # Statik sunucu için yalnız gerekli dosyalar: _site/
        import shutil
        site = os.path.join(ROOT, "_site"); os.makedirs(site, exist_ok=True)
        for name in ("Notlar.html", "index.html", "notlar.enc"):
            shutil.copyfile(os.path.join(ROOT, name), os.path.join(site, name))
        # yeni arayüz (v2) yalnız kullanıcı onayından sonra yayınlanır: _arac/v2_yayin.ok dosyası varsa
        if os.path.isdir(os.path.join(ROOT, "app")) and os.path.exists(os.path.join(ROOT, "_arac", "v2_yayin.ok")):
            shutil.rmtree(os.path.join(site, "app"), ignore_errors=True)
            shutil.copytree(os.path.join(ROOT, "app"), os.path.join(site, "app"))
        open(os.path.join(site, "_headers"), "w", encoding="utf-8").write("/*\n  X-Robots-Tag: noindex\n  Cache-Control: no-cache\n")
    n_tr = sum(1 for k in files if k.startswith("90-Dokumler/"))
    print(f"notlar.enc yazildi: {len(files) - n_tr} not + {n_tr} transkript, {len(payload)//1024} KB -> sifreli {os.path.getsize(out)//1024} KB")

if __name__ == "__main__":
    main()
