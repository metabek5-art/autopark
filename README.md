# AUTO PARKING PRO
Brauzerda ishlaydigan 3D parking o'yini (Three.js r128, CDN). 10 level, Garage (5 avto), Settings, localStorage progress, PC + mobil boshqaruv.
Fizika `physics.js` da yozilgan (velosiped modeli, SAT to'qnashuv, suspension). Tovushlar WebAudio orqali sintez qilinadi — fayl kerak emas.

## Boshqaruv
W/↑ gaz · S/↓ tormoz · A/D yoki ←/→ rul · SPACE qo'l tormozi · R D/R almashtirish · C kamera · H signal · ESC pauza.
Telefonda: virtual rul, gaz/tormoz pedallari, D/R, qo'l tormozi (multi-touch). Kamerani sichqoncha bilan sudrab aylantirish mumkin (3rd person).

## Lokal ishga tushirish
Papkani VS Code'da oching → "Live Server" yoki terminalda: `python -m http.server 8000` → http://localhost:8000 (internet kerak: Three.js CDN).

## GitHub Desktop
1. File → Add Local Repository → AUTO-PARKING-PRO papkasi ("create a repository" bosing).
2. Summary: `first commit` → Commit to main → Publish repository.
3. Keyingi o'zgarishlar: Commit to main → Push origin.

## Vercel
1. vercel.com → Add New → Project → GitHub repo'ni tanlang → Import.
2. Framework: Other. Build Command va Output Directory bo'sh. Deploy.
3. Har bir Push avtomatik yangi versiyani deploy qiladi.
