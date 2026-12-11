"""YouTube bağlantısından videoyu indirir (iby/YouTube/<başlık>.mp4) ve yanına bilgi dosyası (.json) yazar.
Kullanım: python yt_ekle.py URL [URL ...]   (venv içindeki python ile; yt-dlp kurulu olmalı)
Sonra transcribe.py yeni videoyu yazıya döker; transkript başlığına youtube/kanal bilgisi eklenir."""
import os, sys, io, re, json
if hasattr(sys.stdout, "buffer"): sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
import yt_dlp

VIDEO_ROOT = r"F:\Nurhat\nurhat pc yedek\iby"
OUT = os.path.join(VIDEO_ROOT, "YouTube")
os.makedirs(OUT, exist_ok=True)

def safe(name):
    name = re.sub(r"[#|^:%\[\]\\/*?\"<>]", "", name)
    name = re.sub(r"\s+", " ", name).strip()
    return name[:120]

def indir(url):
    with yt_dlp.YoutubeDL({"quiet": True, "noplaylist": True, "js_runtimes": {"node": {}}}) as y:
        info = y.extract_info(url, download=False)
    title = safe(info.get("title") or info["id"])
    target = os.path.join(OUT, title + ".mp4")
    meta = {"youtube": f"https://www.youtube.com/watch?v={info['id']}", "kanal": info.get("uploader") or info.get("channel") or "",
            "baslik": info.get("title"), "sure_sn": info.get("duration"), "tarih": info.get("upload_date")}
    json.dump(meta, open(os.path.join(OUT, title + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    if os.path.exists(target):
        print("zaten indirilmiş:", title); return target
    opts = {"outtmpl": target[:-4] + ".%(ext)s", "format": "bv*[height<=480][ext=mp4]+ba[ext=m4a]/b[height<=480][ext=mp4]/bv*+ba/b",
            "merge_output_format": "mp4", "noplaylist": True, "js_runtimes": {"node": {}}, "quiet": False, "no_warnings": True}
    with yt_dlp.YoutubeDL(opts) as y:
        y.download([url])
    print("indirildi:", title, f"({(info.get('duration') or 0)//60} dk, kanal: {meta['kanal']})")
    return target

if __name__ == "__main__":
    urls = [a for a in sys.argv[1:] if a.strip()]
    if not urls:
        urls = [input("YouTube adresi: ").strip()]
    for u in urls:
        try:
            indir(u)
        except Exception as e:
            print("HATA:", u, e)
