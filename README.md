# Qualimor · أدوات الجودة وسلامة الغذاء

موقع ثابت (HTML / CSS / JavaScript) بدون خادم، يعمل على GitHub Pages، والحسابات والسجلات على Firebase.

## الملفات
- `index.html` الصفحة الرئيسية، `records.html` سجلاتي، `tools/` صفحات الأدوات الـ12
- `assets/css/site.css` التصميم كله
- `assets/js/core.js` قائمة الأدوات والنصوص المشتركة
- `assets/js/tools/*.js` كل أداة في ملف مستقل
- `assets/js/firebase-config.js` إعدادات مشروع Firebase
- `firestore.rules` قواعد الحماية (تُلصق في Firestore > Rules)

## النشر على GitHub Pages
1. أنشئ مستودعًا عامًا باسم `qualimor.github.io`
2. ارفع كل محتويات هذا المجلد (وليس المجلد نفسه)
3. Settings > Pages > Deploy from a branch > main / root > Save
4. الموقع: https://qualimor.github.io

## Firebase
- Authentication: تفعيل Email/Password و Google، وإضافة `qualimor.github.io` في Authorized domains
- Firestore: لصق محتوى `firestore.rules` في تبويب Rules ثم Publish

## إضافة أداة جديدة
1. أضف تعريفها في مصفوفة `TOOLS` داخل `assets/js/core.js`
2. أنشئ `assets/js/tools/<id>.js` يصدّر `blank()` و`sample()` و`render(el, ctx)`
3. انسخ أي صفحة من `tools/` وغيّر `data-tool` والعنوان
