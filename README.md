# פלנט טורס ✈️🌍 — כל העולם במרחק גלילה

**פרויקט פורטפוליו:** דף נחיתה בעברית (RTL) לחברת נסיעות בדיונית, שבמרכזו **גלובוס מאויר חי** —
כדור ארץ שכבתי עם בתים, עצים, אנשים, מטוס ועננים — שקם לחיים בגלילה (**scroll-scrub**).

הגלילה היא המנוע של הדף: היא ממריאה את המטוס מהגלובוס, מסובבת את העולם בין יוון, תאילנד
וניו־יורק, מקפיצה מוני נתונים מסונכרנים — ומנחיתה את המבקרים היישר אל טופס הליד.

## מה יש בדף

- **Hero** — גלובוס SVG מאויר עם אנימציות idle עדינות (עננים נעים, מטוס מרחף, דמויות צועדות) עוד לפני כל גלילה.
- **סצנת "המסע"** — סקשן pinned של ‎~500vh: הגלובוס מסתובב, המטוס טס על מסלול מעגלי (MotionPath) ומשאיר שובל מקווקו, וכרטיסי יעדים ומוני מספרים (‎+120 יעדים, ‎50,000+ נוסעים, 15 שנות ניסיון, דירוג 4.9★) קופצים בסנכרון מלא ל־progress של הגלילה.
- **יעדים חמים** — 6 כרטיסי יעד עם תמונות, מחירי "החל מ־" וכניסת stagger.
- **למה אנחנו** — אייקונים שמציירים את עצמם (draw-on) עם לולאות עדינות.
- **ממליצים** — קרוסלה מתקדמת־אוטומטית (נעצרת ב־hover/focus, נתמכת ב־swipe).
- **טופס ליד** — ולידציה בעברית כולל טלפון נייד ישראלי, מצב הצלחה עם המשך לוואטסאפ + כפתור וואטסאפ צף.
- **נגישות** — קישור דילוג, תמיכה מלאה ב־`prefers-reduced-motion` (בלי pin ובלי scrub — גריד נתונים סטטי במקום), טקסטים חלופיים בעברית, ניווט מקלדת.

## סטאק

| רכיב | בחירה |
|------|--------|
| Framework | Vite 8 + React 19 + TypeScript |
| אנימציה | GSAP (ScrollTrigger + MotionPathPlugin) + Lenis smooth-scroll |
| עיצוב | Tailwind CSS v4 (RTL, טוקנים ב־`@theme`) |
| פונטים | Heebo / Rubik (Google Fonts) |
| לינט | Oxlint |

## הרצה

```bash
npm install
npm run dev      # שרת פיתוח (Vite)
npm run build    # בדיקת טיפוסים + build לפרודקשן (dist/)
npm run preview  # תצוגה מקדימה של ה-build
npm run lint     # Oxlint
```

## הערה

> **"פלנט טורס" היא חברה בדיונית.** זהו פרויקט פורטפוליו להדגמת אנימציית scroll-scrub,
> איור SVG שכבתי ובניית דף נחיתה ברמת פרודקשן. כל הפרטים — מחירים, המלצות, טלפון,
> אימייל ומספר הוואטסאפ — בדיוניים, ושליחת הטופס מדומה (לא נשלח מידע לשום מקום).

---

*English TL;DR: a Hebrew RTL portfolio landing page for a fictional travel agency. A hand-crafted layered SVG globe comes alive on scroll — GSAP ScrollTrigger scrubs a pinned ~500vh journey (globe rotation, plane on a motion path, synced counters), with Lenis smooth scrolling, Tailwind v4, Vite 8 + React 19. Fully supports `prefers-reduced-motion`.*
