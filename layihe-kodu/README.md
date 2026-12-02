# LUMIO — Learn. Play. Explore.

5–12 yaşlı Azərbaycan dilli uşaqlar üçün interaktiv alman dili (A1) öyrənmə platforması.
Personajlar: **Leo** almanca danışır, **Mia** Azərbaycan dilində izah edir.

Texnologiya: React 19 + Vite + Tailwind CSS v4 (+ 21st.dev / shadcn komponentləri, `motion`).

---

## 1. İşə salmaq

1. [Node.js](https://nodejs.org) quraşdırın (LTS versiya).
2. Bu qovluqda terminal açın:

```bash
npm install
npm run dev
```

3. Terminalda çıxan ünvanı açın (adətən http://localhost:5173).

## 2. İnternetə çıxarmaq (Vercel)

1. Layihəni GitHub-a yükləyin (`.env` faylı yüklənmir, `.gitignore`-da var).
2. vercel.com → **Add New → Project** → reponu seçin → **Deploy**.
3. Leo AI üçün: Project → Settings → Environment Variables → `ANTHROPIC_API_KEY`.
4. Dost çağırışı linkləri yalnız sayt internetdə olanda başqa telefonlarda açılır.

---

## 3. Saytın axını (uşaq nə görür)

1. **Daxil ol / Qeydiyyat:** valideynin e-poçtu (Gmail) və parolu
2. **5 addımlı qeydiyyat:** Profil (ad + Leo/Mia) → Səviyyə → Məqsədlər → Gündəlik vaxt → Təsdiq → "Hər şey hazırdır!" (konfetti, 20 hədiyyə ulduz)
3. **Ana səhifə** → Dərslər, Sözlər, Oyunlar, Yarış, Qarderob, Leo AI, Səhifəm

---

## 4. Bütün istəklər — sifariş ardıcıllığı ilə

| # | İstək | Harada | Fayllar |
|---|---|---|---|
| 1 | **Ana səhifə** real platforma kimi, referans üslubunda, LUMIO rəngləri ilə | `#/` | `src/pages/Home.jsx`, `src/components/home/Hero.jsx`, `src/index.css` |
| 2 | **Valideyn girişi:** e-poçt + parol, qeydiyyat | açılış ekranı | `src/pages/Auth.jsx`, `src/lib/store.jsx` |
| 3 | **Avatar seçimi** (Leo və ya Mia) | qeydiyyatın 1-ci addımı, `#/avatar` | `src/pages/Onboarding.jsx`, `src/pages/ChooseAvatar.jsx` |
| 4 | Ana səhifədən **valideyn bölməsi çıxarıldı** | — | `src/pages/Home.jsx` |
| 5 | **Oyunlardan ulduz → qarderob:** papaq, eynək, şərf, heyvan dostu, fon, çərçivə | `#/oyunlar`, `#/qarderob` | `src/pages/Games.jsx`, `src/pages/Wardrobe.jsx`, `src/data/shop.js`, `src/components/Avatar.jsx` |
| 6 | **AI köməkçi** — alman dili sualları | `#/soru` (Leo AI) | `src/pages/AskAI.jsx`, `api/ask.js` |
| 7 | **Dostlarla yarış:** vaxta qarşı "Sürətli sözlər" və "Yaddaş kartları", çağırış linki, eyni kartlarla yarış | `#/yaris` | `src/pages/Arena.jsx`, `src/components/arena/*`, `src/lib/challenge.js` |
| 8 | **Liderlik cədvəli** (21st `leaderboard-card`) — yarışdan sonra | yarış nəticəsi, `#/yaris` | `src/components/ui/leaderboard-*.tsx` |
| 9 | **Gündəlik hədəf** (15 / 25 / 30+ dəq → 5 / 8 / 12 söz), **ardıcıl günlər** 🔥, öyrənilən sözlər, səhvlər, **xatırlatma** | `#/kabinet` (Səhifəm) | `src/pages/Dashboard.jsx` |
| 10 | **Konfetti** (21st `motion-confetti`) — real uğurlarda | hədəf, qeydiyyat, dialoq, kartlar | `src/components/ui/motion-confetti.tsx`, `src/components/Celebration.jsx` |
| 11 | **Canlı söz sayğacı** — söz bazasından real say | `#/sozler`, `#/admin` | `src/components/WordCounter.jsx`, `src/lib/vocab.js` |
| 12 | **3D söz kartları:** artikl, səs, nümunə cümlə, Bilirəm / Hələ bilmirəm, Yeni / Öyrənilib / Təkrarlamalı | `#/sozler` | `src/components/Flashcard.jsx`, `src/pages/Vocabulary.jsx` |
| 13 | **Dialoq:** tərcümə aç/bağla, səs, cavab seçimi və ya yazmaq, tələffüz məşqi 🎤 | dərs səhifəsi | `src/components/Dialogue.jsx`, `src/data/dialogues.js` |
| 14 | **Bildirişlər:** uğur, xəta, xəbərdarlıq, məlumat, nailiyyət | bütün sayt | `src/components/toast/ToastProvider.jsx` |
| 15 | **5 addımlı qeydiyyat sehrbazı** (yarımçıq qalanda davam edir) | açılış | `src/pages/Onboarding.jsx` |
| 16 | **Mobil alt menyu:** Ana səhifə, Dərslər, Sözlər, Oyunlar, Profil | telefon / planşet | `src/components/BottomNav.jsx` |
| 17 | **Təbii Azərbaycan dili** — bütün mətnlər yenidən yazıldı | bütün sayt | — |
| 18 | **YouTube video dərsi:** "Leo & Mia — Alman–Azərbaycan 3D Dialoq #1" | `#/dersler?t=a1-1` | `src/data/lessons.js` |

---

## 4a. Səslər, video, personajlar (7-ci mərhələ)

- **Leo və Mia-nın öz səsləri:** 1-ci videodan kəsilmiş 18 cümlə `public/audio/l1-01.mp3 … l1-18.mp3`. Mətnlər və vaxtlar `src/data/videoLesson1.js` faylındadır.
- **Səs zənciri** (`src/lib/speech.js`): əvvəlcə real səs faylı, yoxdursa Claude səsi (yalnız claude.ai səhifəsində), o da yoxdursa brauzerin səsi.
- **Tələffüz məşqi** (`src/lib/listen.js`): claude.ai-da diktə, Chrome/Edge-də Web Speech, o da yoxdursa səsi yazıb geri dinlətmə.
- **Video sayt içində:** `public/videos/lesson-1.mp4`. Video oynadıqca danışılan cümlə yanda işıqlanır, cümləyə basanda video ora keçir.
- **Tam boy personajlar:** `public/characters/{leo,mia}-{front,side,back,side2}.webp` (fırlanma animasiyası), avatar başları `leo.webp` və `mia.webp`, emosiyalar `*-happy/sad/surprised/angry.jpg`.
- **Oyunlar:** Sözü tap, Yaddaş kartları, Dinlə və seç, Cümləni tamamla, Sözləri birləşdir. Yarışda isə Sürətli sözlər, Yaddaş kartları və Söz cütləri (5 alman ↔ 5 Azərbaycan, 3 lövhə).

## 5. Məzmunu dəyişmək

| Nə | Fayl |
|---|---|
| Sözlər (artikl, tərcümə, tələffüz, nümunə cümlə) | `src/data/vocabulary.js` və ya saytda **Müəllim paneli** (`#/admin`) |
| Dərslər və videolar (YouTube ID və ya `public/videos/*.mp4`) | `src/data/lessons.js` |
| Dialoqlar | `src/data/dialogues.js` |
| Mövzular (hansının açıq olduğu: `ready: true`) | `src/data/topics.js` |
| Qarderob əşyaları və paltarlar | `src/data/shop.js` |
| Leo və Mia şəkilləri | `public/characters/leo.jpg`, `mia.jpg` |
| Rənglər və şriftlər | `src/index.css` |

**Yeni 21st.dev komponenti:** faylı `src/components/ui/` qovluğuna qoyun. shadcn rəngləri (`bg-card`, `text-muted-foreground` və s.) artıq LUMIO palitrasına bağlanıb.

---

## 6. Leo AI

1. console.anthropic.com saytında API açarı yaradın.
2. Lokal: `.env.example` faylının adını `.env` edin və açarı yazın.
3. Vercel: `ANTHROPIC_API_KEY` mühit dəyişəni.

Açar olmasa da səhifə işləyir: Leo söz bazasından cavab verir.

---

## 7. Hazırkı məhdudiyyətlər (növbəti mərhələ)

- **Hesablar brauzerin yaddaşında saxlanılır** (parol heş kimi). Hər cihazda açılan hesablar, bütün uşaqlarla ümumi reytinq, canlı yarış, "Google ilə daxil ol" və parol bərpası üçün **Supabase** lazımdır. Bütün məlumat `src/lib/store.jsx` və `src/lib/vocab.js` faylları vasitəsilə keçir, ona görə Supabase-ə keçəndə yalnız bu iki fayl dəyişəcək.
- Tələffüz məşqi (🎤) Chrome və Edge brauzerlərində işləyir.
- Paltar dəyişmək üçün Leo/Mia-nın eyni pozada fərqli geyimli şəkilləri lazımdır (`src/data/shop.js`-də nümunə var).
- Kilidli oyunlar ("Dinlə və seç" və s.) və 2-ci mövzudan sonrakı dərslər hələ hazırlanır.

## 8. claude.ai səhifəsi (bulud yaddaşı)

Sayt claude.ai-da səhifə kimi açılanda `src/lib/cloud.js` və `src/components/CloudSync.jsx` səhifənin verilənlər bazasını işə salır:
- `data/users/<id>/lumio`: baxanın hesabları, ulduzları və irəliləyişi (gizli, yalnız özü görür). Başqa cihazda açanda bərpa olunur.
- `players/<id>`: ümumi liderlik cədvəli (ad, avatar, rekordlar).
- `results/<id>`: qəbul edilmiş dəvətlərin nəticələri. Dəvət edənə avtomatik qayıdır.

Dəvət linkinin formatı: `…#c-<hex>`. Adi saytda (Vercel) bulud yoxdur, hər şey brauzer yaddaşında qalır.

## 9. Təhlükəsizlik

Reklam yoxdur · yad insanlarla yazışma yoxdur · çağırış linkində yalnız ad, avatar və xal olur · AI açarı yalnız serverdə saxlanılır · videolar avtomatik başlamır.

## Yeniliklər (dekabr 2026)
- **Giriş:** Drezden şəkli, "LUMIO — Almaniyaya gedən yol / Der Weg nach Deutschland"; lent boyunca axan qızıl işıq, quşlar, su parıltısı, buludlar.
- **Arxa planlar** (`src/data/backgrounds.js`, `/fon`): Animasiya, Təbiət, Almaniya, Pastel; hamısı hərəkətli (Ken Burns + qar, yarpaq, ləçək, ulduz və s.), saytın rəngi fona uyğun dəyişir, "Hərəkət" açarı.
- **Yaddaş düzəlişi:** boş yerli yaddaş artıq buluddakı hesabın üstündən yazmır; hesablar birləşdirilir; profil menyusunda yaddaş vəziyyəti görünür.
- **Dostlar** (`/dostlar`): dostluq linki (`#f-…`), istək göndər / qəbul et / rədd et, dostların fəaliyyəti ("Murad bu gün 5 söz öyrəndi"), bildiriş zəngi. Bulud yolu: `social/<uid>`.
- **Səslər:** iki peşəkar səs (alman və Azərbaycan); videodan kəsilmiş səs faylları silindi.
- **Qarderob → Geyimlər:** kofta, köynək, don, yubka, şalvar, saç rəngi, bant, ayaqqabı rəngi və saat; tam boy personajda görünür (`OutfitFigure`, maskalar `public/characters/*-mask.png`).
- **Oyunlar:** "Dinlə və seç"də söz də yazılır; "Emoji uyğunlaşdırma"; yarışda yeni "Düz de!" tələffüz oyunu.
- **Ana ekran:** menyuda "Ana ekran", "Sehrli macəra" silindi, günün motivasiya cümləsi (DE + AZ), ulduz bələdçi və qızıl yol.
