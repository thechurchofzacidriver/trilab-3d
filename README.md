# سه‌آزمایش · TriLab 3D

آزمایشگاه سه‌بعدی و تعاملی ریاضی، فیزیک و شیمی، فارسی و انگلیسی. خروجی یک فایل HTML است که آفلاین اجرا می‌شود.

## اجرا
```bash
npm install
npm run build      # dist/index.html
npm test           # باز کردن همه‌ی آزمایش‌ها در Chromium (اول: npx playwright install chromium)
```

## ساختار
| مسیر | محتوا |
|---|---|
| `src/app.js` | موتور و آزمایش‌های پایه |
| `src/kit.js` | pause/step، نمودار، جست‌وجو، شاخه‌ها، درس |
| `src/experiments/` | آزمایش‌های افزوده |
| `content/<id>.<lang>.md` | متن درس |
| `data/elements.json` | داده‌ی عناصر |

## افزودن یا ویرایش متن درس
فایل `content/<id>.fa.md` را ویرایش کنید. هر `## عنوان` یک بخش است. خط `? پرسش` و خط بعدی `= پاسخ` به پرسش بازشونده تبدیل می‌شود. متن کتاب‌های درسی را کپی نکنید.

## افزودن آزمایش
یک `EXPS.push({...})` در `src/experiments/` بنویسید، شناسه‌اش را در `BRANCHES` (فایل `src/kit.js`) و نام فایل را در `build.py` بیفزایید.

## سپاس
Three.js (MIT) · periodic-table (ISC) · فونت‌های Vazirmatn، Space Grotesk و JetBrains Mono (OFL).

مدل‌ها آموزشی‌اند؛ برچسب «کمی/کیفی» هر آزمایش را ببینید.
