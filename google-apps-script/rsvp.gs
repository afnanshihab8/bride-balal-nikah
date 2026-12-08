/**
 * RSVP receiver for the Misna & Bilal invitation site.
 * Paste into Extensions → Apps Script of the RSVP Google Sheet, then deploy as a web app.
 */
const SHEET_NAME = "RSVPs";
const HEADERS = ["Submitted at", "Name", "Phone", "Attending", "Guests", "Wish"];
const MAX_LEN = 500;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    const clean = (v) => String(v || "").replace(/^[=+\-@]/, "'$&").slice(0, MAX_LEN);
    if (!clean(p.name).trim()) return respond({ ok: false, error: "name required" });

    const sheet = getSheet_();
    sheet.appendRow([
      new Date(),
      clean(p.name),
      clean(p.phone),
      clean(p.attending),
      clean(p.guests),
      clean(p.message)
    ]);
    return respond({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return respond({ ok: true, service: "rsvp" });
}

function getSheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function respond(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
