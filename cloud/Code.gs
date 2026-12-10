/**
 * Облако Google для «30 дней чтения книг вслух»
 *
 * Установка (один раз, ~3 минуты):
 * 1. Откройте https://script.google.com
 * 2. «Новый проект»
 * 3. Удалите код по умолчанию и вставьте ВЕСЬ этот файл
 * 4. Deploy → New deployment → тип Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Deploy → скопируйте URL (.../exec)
 * 6. Пришлите URL в чат или вставьте в Настройки на сайте
 */

function doGet(e) {
  const raw = PropertiesService.getScriptProperties().getProperty('STATE');
  return ContentService
    .createTextOutput(raw || '{}')
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const text = (e && e.postData && e.postData.contents) || '{}';
    const body = JSON.parse(text);
    const payload = body.state || body;
    if (!payload || !Array.isArray(payload.participants)) {
      return json_({ ok: false, error: 'Некорректные данные' });
    }
    PropertiesService.getScriptProperties().setProperty('STATE', JSON.stringify(payload));
    return json_({ ok: true, updatedAt: new Date().toISOString() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
