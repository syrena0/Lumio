# LUMIO — Almaniyaya gedən yol 🇩🇪

5–12 yaşlı Azərbaycan dilli uşaqlar üçün interaktiv alman dili (A1) platforması. Leo almanca, Mia Azərbaycanca danışır.

- Kök qovluq: Vercel üçün hazır (qurulmuş) sayt.
- `layihe-kodu/`: React + Vite mənbə kodu.

## Vercel üçün hazır versiya

Bu qovluq artıq qurulmuş saytdır: `npm install` və ya build lazım deyil.

## Vercel-ə yükləmə
1. vercel.com → Add New → Project → `lumio` reposunu seç → Framework: **Other** → Deploy.

## Leo AI (istəyə görə)
Vercel → Project → Settings → Environment Variables:
`ANTHROPIC_API_KEY = sk-ant-...` (console.anthropic.com-dan). Sonra Redeploy.

## Qeyd
- Hesablar bu saytda brauzerin yaddaşında saxlanılır (eyni cihaz və brauzerdə qalır).
- Dostlar bölməsi və bulud yaddaşı yalnız claude.ai versiyasında işləyir.
- Səslər brauzerin öz səsləri ilə oxunur (Chrome və Edge-də ən təbii səslənir).
