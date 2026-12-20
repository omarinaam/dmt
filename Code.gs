/**
 * نظام تسجيل الحضور - ندوة "مستقبل تكنولوجيا الإعلام الرقمي"
 * قسم تكنولوجيا الإعلام الرقمي - كلية علوم الحاسوب والرياضيات - جامعة الموصل
 * designed by OMAR INAAM
 *
 * طريقة التشغيل:
 * 1) افتح Google Sheet جديد ← الإضافات (Extensions) ← Apps Script
 * 2) الصق هذا الكود كاملاً واحفظ
 * 3) شغّل الدالة setup مرة واحدة (تنشئ ورقة "التسجيل" بالعناوين)
 * 4) نشر (Deploy) ← نشر جديد ← تطبيق ويب
 *    - التنفيذ باسم: أنا (Me)
 *    - من يمكنه الوصول: أي شخص (Anyone)
 * 5) انسخ رابط تطبيق الويب وضعه في SCRIPT_URL داخل index.html
 */

const SHEET_NAME = 'التسجيل';
const ID_PREFIX  = 'DMT-';
const HEADERS = ['رقم التسجيل', 'الاسم الثلاثي', 'الدولة', 'المدينة', 'مكان العمل', 'البريد الإلكتروني', 'لغة الواجهة', 'تاريخ ووقت التسجيل'];
const COL_EMAIL = 6; // عمود البريد الإلكتروني

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#002060').setFontColor('#FFFFFF')
    .setHorizontalAlignment('center');
  sh.setFrozenRows(1);
  sh.setRightToLeft(true);
  sh.getRange('A:A').setNumberFormat('@');
  sh.getRange('H:H').setNumberFormat('yyyy/mm/dd hh:mm:ss');
  [120, 220, 120, 120, 260, 240, 90, 170].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  ss.setSpreadsheetTimeZone('Asia/Baghdad');
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { setup(); sh = ss.getSheetByName(SHEET_NAME); }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(v, max) {
  v = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
  if (/^[=+\-@]/.test(v)) v = "'" + v; // منع تنفيذ الصيغ داخل الجدول
  return v.slice(0, max || 200);
}

function doGet() {
  return json_({ ok: true, service: 'seminar-registration', count: Math.max(getSheet_().getLastRow() - 1, 0) });
}

function doPost(e) {
  let data;
  try { data = JSON.parse(e.postData.contents); }
  catch (err) { return json_({ ok: false, code: 'BAD_REQUEST', message: 'Invalid request' }); }

  const name    = clean_(data.name, 120);
  const country = clean_(data.country, 80);
  const city    = clean_(data.city, 80);
  const work    = clean_(data.work, 200);
  const email   = String(data.email || '').trim().toLowerCase().slice(0, 120);
  const lang    = data.lang === 'en' ? 'English' : 'العربية';

  if (name.split(' ').filter(Boolean).length < 3 || !country || !city || !work)
    return json_({ ok: false, code: 'MISSING', message: lang === 'English' ? 'Please fill in all fields.' : 'يرجى ملء جميع الحقول.' });
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email))
    return json_({ ok: false, code: 'BAD_EMAIL', message: lang === 'English' ? 'Invalid email address.' : 'البريد الإلكتروني غير صحيح.' });

  const lock = LockService.getScriptLock();
  try { lock.waitLock(20000); }
  catch (err) { return json_({ ok: false, code: 'BUSY', message: lang === 'English' ? 'Server is busy, try again.' : 'الخادم مشغول، حاول مرة أخرى.' }); }

  try {
    const sh = getSheet_();
    const last = sh.getLastRow();

    let maxNo = 0;
    if (last > 1) {
      const rows = sh.getRange(2, 1, last - 1, COL_EMAIL).getValues();
      for (const r of rows) {
        if (String(r[COL_EMAIL - 1]).trim().toLowerCase() === email)
          return json_({ ok: false, code: 'DUPLICATE', id: r[0] });
        const n = parseInt(String(r[0]).replace(/\D/g, ''), 10);
        if (n > maxNo) maxNo = n;
      }
    }

    const id = ID_PREFIX + String(maxNo + 1).padStart(4, '0'); // DMT-0001, DMT-0002 ...
    sh.appendRow([id, name, country, city, work, email, lang, new Date()]);
    return json_({ ok: true, id: id });
  } finally {
    lock.releaseLock();
  }
}
