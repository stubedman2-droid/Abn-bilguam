# surviveZENO Studio — GitHub Pages

## رفع المشروع
1. أنشئ مستودع GitHub باسم `surviveZENO-Studio`.
2. ارفع **محتويات هذا المجلد** إلى جذر المستودع، بما فيها المجلد المخفي `.github`.
3. اعمل Commit إلى فرع `main`.
4. من Settings → Pages اختر Source: **GitHub Actions**.
5. افتح Actions وانتظر نجاح Deploy surviveZENO Studio.
6. رابط الموقع: `https://YOUR-USERNAME.github.io/surviveZENO-Studio/`.

إذا أخفى متصفح الهاتف المجلد `.github` أثناء الرفع، أنشئ الملف `.github/workflows/deploy.yml` من محرر GitHub والصق محتوى الملف الموجود في المشروع.

## التشغيل المحلي
يتطلب Node.js 20+: `npm install` ثم `npm run dev`.

## ملاحظات
- تمت إضافة Vite ليجمع Worker الخاص بـ FFmpeg محليًا مع ملفات الموقع، وهذا يعالج خطأ Cross-Origin Worker الظاهر في النسخة السابقة.
- ملفات الفيديو تتم معالجتها داخل متصفح المستخدم ولا تُرفع إلى خادم المعالجة.
- لا يوجد حد ثابت للحجم أو المدة في الواجهة، لكن الذاكرة المتاحة للمتصفح والجهاز هي الحد العملي. الملفات الضخمة جدًا قد تفشل لأن FFmpeg.wasm يحمل الملف في الذاكرة.
- 4K و120 FPS يحتاجان جهازًا قويًا ووقتًا أطول. لا يمكن ضمان منع ضغط TikTok للفيديو بعد الرفع.
- يلزم اتصال بالإنترنت لتحميل نواة FFmpeg أول مرة.
