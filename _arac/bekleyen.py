"""Transkripti olup notu olmayan videoları listeler ve Claude Code'a verilecek hazır talimatı BEKLEYEN.md'ye yazar."""
import os, sys, io
if hasattr(sys.stdout, "buffer"): sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tr = os.path.join(ROOT, "90-Dokumler"); nt = os.path.join(ROOT, "10-Kaynaklar")
atla = set(open(os.path.join(ROOT,"_arac","atla.txt"),encoding="utf-8").read().split("\n")) if os.path.exists(os.path.join(ROOT,"_arac","atla.txt")) else set()
bekleyen = []
for f in sorted(os.listdir(tr)):
    if f.endswith(" - transkript.md"):
        t = f[:-len(" - transkript.md")]
        if t not in atla and not os.path.exists(os.path.join(nt, t + ".md")):
            bekleyen.append(t)
out = os.path.join(ROOT, "_arac", "BEKLEYEN.md")
if not bekleyen:
    open(out, "w", encoding="utf-8").write("Notu olmayan transkript yok.\n")
    print("Notu olmayan transkript yok."); sys.exit(0)
lines = ["# Notu bekleyen videolar", "", "Claude Code'da (Arastirma klasöründe) şu mesajı gönder:", "", "```"]
lines.append("Aşağıdaki transkriptler için _arac/not_brief.md talimatına göre 10-Kaynaklar altına not yaz, sonra `python _arac/normalize.py` çalıştır:")
for t in bekleyen:
    lines.append(f"- 90-Dokumler/{t} - transkript.md")
lines += ["```", "", f"Toplam {len(bekleyen)} video."]
open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print(f"{len(bekleyen)} video notu bekliyor. Talimat: {out}")
