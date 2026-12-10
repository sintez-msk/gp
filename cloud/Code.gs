/**
 * Облако для «30 дней чтения книг вслух».
 *
 * Как включить (один раз):
 * 1. https://script.google.com → Новый проект
 * 2. Удалите код по умолчанию, вставьте этот файл целиком
 * 3. Слева ⚙ Настройки проекта → поставьте галочку
 *    «Показывать файл манифеста appsscript.json» при необходимости
 * 4. Deploy → New deployment → Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Скопируйте URL вида
 *    https://script.google.com/macros/s/XXXX/exec
 * 6. Вставьте URL в Настройки на сайте → Сохранить
 */

function doGet() {
  const raw = PropertiesService.getScriptProperties().getProperty('STATE');
  const out = ContentService.createTextOutput(raw || '{}');
  out.setMimeType(ContentService.MimeType.JSON);
  return out;
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!body || typeof body !== 'object' || !body.state) {
      return json_({ ok: false, error: 'Нет state' });
    }
    if (!body.state.participants || !Array.isArray(body.state.participants)) {
      return json_({ ok: false, error: 'Некорректный state' });
    }
    PropertiesService.getScriptProperties().setProperty(
      'STATE',
      JSON.stringify(body.state)
    );
    return json_({ ok: true, updatedAt: new Date().toISOString() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function json_(obj) {
  const out = ContentService.createTextOutput(JSON.stringify(obj));
  out.setMimeType(ContentService.MimeType.JSON);
  return out;
}
