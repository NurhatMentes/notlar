import os, sys, glob, time, json, re, subprocess
site = os.path.join(os.path.dirname(sys.executable), "..", "Lib", "site-packages", "nvidia")
for sub in ("cublas", "cudnn"):
    p = os.path.abspath(os.path.join(site, sub, "bin"))
    if os.path.isdir(p):
        os.add_dll_directory(p)
        os.environ["PATH"] = p + os.pathsep + os.environ["PATH"]
from faster_whisper import WhisperModel, BatchedInferencePipeline

ROOT = r"F:\Nurhat\nurhat pc yedek\iby"  # video klasörü
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "90-Dokumler")
os.makedirs(OUT, exist_ok=True)
SKIP = {"Mars'ta Yaşanan Antik Nükleer Savaşın İzleri!.mkv"}  # same as .mp4

def safe(name):
    return re.sub(r"[#|^:%\[\]\\/*?\"<>]", "", name).strip()

def title_of(path):
    b = os.path.basename(path)
    for ext in (".mp4", ".mkv"):
        if b.lower().endswith(ext):
            b = b[: -len(ext)]
    return safe(b)

def ts(s):
    s = int(s)
    return f"{s//3600:02d}:{s%3600//60:02d}:{s%60:02d}"

vids = []
for dp, dn, fn in os.walk(ROOT):
    if os.path.basename(dp) == "pdf" or os.sep + "pdf" + os.sep in dp + os.sep:
        continue
    for f in fn:
        full = os.path.join(dp, f)
        if f in SKIP:
            continue
        if f.lower().endswith((".mp4", ".mkv")) or f.endswith("Hükümdarlar"):
            vids.append(full)

def dur(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True)
    return float(r.stdout.strip())

vids = sorted(((dur(v), v) for v in vids))
model = WhisperModel("large-v3-turbo", device="cuda", compute_type="int8")
pipe = BatchedInferencePipeline(model=model)

for d, v in vids:
    t = title_of(v)
    out = os.path.join(OUT, f"{t} - transkript.md")
    if os.path.exists(out):
        continue
    t0 = time.time()
    import numpy as np
    raw = subprocess.run(["ffmpeg","-nostdin","-v","error","-i",v,"-vn","-ac","1","-ar","16000","-f","s16le","-"], capture_output=True).stdout
    audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
    segs, info = pipe.transcribe(audio, language="tr", batch_size=8, vad_filter=True, beam_size=5)
    lines = [f"[{ts(s.start)}] {s.text.strip()}" for s in segs]
    rel = os.path.relpath(v, os.path.dirname(ROOT)).replace("\\", "/")
    ek = ""
    side = os.path.splitext(v)[0] + ".json"   # yt_ekle.py'nin yazdığı bilgi dosyası
    if os.path.exists(side):
        try:
            import json as _j; m = _j.load(open(side, encoding="utf-8"))
            if m.get("youtube"): ek += f"youtube: \"{m['youtube']}\"\n"
            if m.get("kanal"): ek += f"kanal: \"{m['kanal']}\"\n"
        except Exception: pass
    body = (f"---\ntype: transkript\ntitle: \"{t}\"\ndosya: \"{rel}\"\nsure_dk: {d/60:.1f}\n{ek}"
            f"kaynak_notu: \"[[{t}]]\"\ntags: [islem/ham]\n---\n\n" + "\n".join(lines) + "\n")
    tmp = out + ".part"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(body)
    os.replace(tmp, out)
    print(f"DONE {d/60:.1f}dk in {(time.time()-t0)/60:.1f}dk: {t}", flush=True)
print("ALL DONE", flush=True)
