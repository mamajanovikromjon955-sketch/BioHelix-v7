# BioHelix 3D (v8.8.0)

BioHelix v8.8 — 8 ta biologiya boʻlimi, 9 ta interaktiv 3D oʻyin, **BioChess 3D** multik organlar shaxmati, genetika kalkulyatori va 3 tillik (UZ / EN / RU) oflayn taʼlim ilovasi.

## Oʻrnatish va yigʻish (Build)
1. Repoda eski `android/` papkasi bo‘lsa, o‘chiring (build uni o‘zi yaratadi).
2. GitHub Secrets boʻlimiga `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` va `KEY_PASSWORD` qiymatlarini kiriting.
3. `main` branchga push qilinganda GitHub Actions avtomatik ravishda `BioHelix-debug.apk` va `BioHelix-v8.8.0-SIGNED.aab` fayllarini yigʻadi.

## Talablar (Google Play, API 36)
Loyiha Capacitor 8 (Android target SDK 36) da yigʻiladi. GitHub Actions: Node 22, Java 21, Gradle 8.14.3.
