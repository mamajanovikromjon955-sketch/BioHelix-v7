# BioHelix 3D (v8.0.0)

BioHelix v8.0 — 8 ta biologiya boʻlimi, 9 ta interaktiv 3D oʻyin, **BioChess 3D** multik organlar shaxmati, genetika kalkulyatori va 3 tillik (UZ / EN / RU) oflayn taʼlim ilovasi.

## Oʻrnatish va yigʻish (Build)
1. `libs/three.min.js` faylini `libs/` papkasiga joylashtiring.
2. GitHub Secrets boʻlimiga `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` va `KEY_PASSWORD` qiymatlarini kiriting.
3. `main` branchga push qilinganda GitHub Actions avtomatik ravishda `BioHelix-v8.0.0-debug.apk` va `BioHelix-v8.0.0-SIGNED.aab` fayllarini yigʻadi.
