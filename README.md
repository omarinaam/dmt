# موقع تسجيل الحضور - ندوة مستقبل تكنولوجيا الإعلام الرقمي

## الملفات
- `index.html` : صفحة التسجيل (عربي / إنجليزي)
- `assets/` : الشعارات وصورة الكلية والخطوط
- `Code.gs` : كود Google Apps Script (لا يُرفع على GitHub، يُلصق في Google Sheet)

## خطوات التشغيل
1. أنشئ Google Sheet جديد ← Extensions ← Apps Script.
2. الصق محتوى `Code.gs` واحفظ، ثم شغّل الدالة `setup` مرة واحدة ووافق على الصلاحيات.
3. Deploy ← New deployment ← Web app:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. انسخ رابط Web app (ينتهي بـ `/exec`).
5. افتح `index.html` وضع الرابط في السطر:
   `const SCRIPT_URL = "";`
6. ارفع المجلد (index.html + assets) على GitHub واربطه بـ Vercel.

## ملاحظات
- إذا عدّلت كود Apps Script لاحقاً: Deploy ← Manage deployments ← Edit ← Version: New version (حتى يبقى الرابط نفسه).
- يُمنع تكرار التسجيل بنفس البريد، ويظهر للشخص رقم تسجيله السابق.
- designed by OMAR INAAM
