@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Yeni videolari yaziya dokme ===
echo Video klasoru: F:\Nurhat\nurhat pc yedek\iby  (yeni .mp4/.mkv dosyalarini oraya koy)
echo Daha once yazilmis transkriptler atlanir.
echo.
set "PY=%~dp0_arac\venv\Scripts\python.exe"
if not exist "%PY%" (
  echo Whisper ortami kuruluyor, ilk seferde birkac dakika surer...
  py -3.13 -m venv "_arac\venv" || python -m venv "_arac\venv"
  "%PY%" -m pip install -q faster-whisper nvidia-cublas-cu12 "nvidia-cudnn-cu12==9.*"
)
set PYTHONIOENCODING=utf-8
set HF_HUB_DISABLE_SYMLINKS_WARNING=1
"%PY%" -u "_arac\transcribe.py"
echo.
python "_arac\bekleyen.py"
if exist "_arac\BEKLEYEN.md" start "" notepad "_arac\BEKLEYEN.md"
echo.
echo Not yazdirmak icin BEKLEYEN.md icindeki mesaji Claude Codea yapistir; sonra "Yayinla.bat".
pause
