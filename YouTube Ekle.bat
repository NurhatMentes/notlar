@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === YouTube videosu ekle ===
set "PY=%~dp0_arac\venv\Scripts\python.exe"
if not exist "%PY%" ( echo Once "Yeni Video Ekle.bat" calistirip Whisper ortamini kur. & pause & exit /b 1 )
"%PY%" -c "import yt_dlp" 2>nul || "%PY%" -m pip install -q yt-dlp
set PYTHONIOENCODING=utf-8
set HF_HUB_DISABLE_SYMLINKS_WARNING=1
if "%~1"=="" (
  "%PY%" "_arac\yt_ekle.py"
) else (
  "%PY%" "_arac\yt_ekle.py" %*
)
echo.
echo Yaziya dokuluyor (daha once yapilanlar atlanir)...
"%PY%" -u "_arac\transcribe.py"
python "_arac\bekleyen.py"
if exist "_arac\BEKLEYEN.md" start "" notepad "_arac\BEKLEYEN.md"
echo.
echo Not yazdirmak icin BEKLEYEN.md icindeki mesaji Claude Codea yapistir; sonra "Yayinla.bat".
pause
