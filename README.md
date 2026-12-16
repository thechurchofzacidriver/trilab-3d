# پدیدار · TriLab 3D

آزمایشگاه سه‌بعدی و تعاملی ریاضی، فیزیک، شیمی و نجوم، فارسی و انگلیسی. خروجی یک فایل HTML است که آفلاین اجرا می‌شود.

**نسخه‌ی آنلاین:** https://thechurchofzacidriver.github.io/trilab-3d/

## مجوز و استفاده‌ی تجاری
- کد: [PolyForm Noncommercial 1.0.0](LICENSE)
- متن درس‌ها: [CC BY-NC 4.0](CONTENT-LICENSE.md)

استفاده‌ی شخصی و غیرتجاری آزاد است و مؤسسه‌های آموزشی هم طبق متن مجوز مجازند. **استفاده‌ی تجاری** به توافق جداگانه نیاز دارد؛ برای آن به roodgoli@gmail.com ایمیل بزنید یا در همین مخزن یک Issue باز کنید. کتابخانه‌ها و داده‌های دیگران مجوز خودشان را دارند.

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

## آزمایشگاه گام‌به‌گام
در `src/lab.js` برای `proj`، `titration`، `riemann` و `moon` گام‌ها، ستون‌های جدول داده، مقایسه‌ی A/B و پرسش چندگزینه‌ای تعریف شده است.

## افزودن آزمایش
یک `EXPS.push({...})` در `src/experiments/` بنویسید، شناسه‌اش را در `BRANCHES` (فایل `src/kit.js`) و نام فایل را در `build.py` بیفزایید.

## سپاس
Three.js (MIT) · periodic-table (ISC؛ انرژی یونش از NIST ASD و جرم اتمی از CIAAW) · فونت‌های Vazirmatn، Space Grotesk و JetBrains Mono (OFL).

مدل‌ها آموزشی‌اند؛ برچسب «کمی/کیفی» هر آزمایش را ببینید.
