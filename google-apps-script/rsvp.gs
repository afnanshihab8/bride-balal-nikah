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

function doGet(e) {
  const mode = (e && e.parameter && e.parameter.mode) || "";
  if (mode === "wishes") return respond({ ok: true, wishes: getWishes_() });
  return respond({ ok: true, service: "rsvp" });
}

function getWishes_() {
  const sheet = getSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  const wishes = [];
  for (let i = rows.length - 1; i >= 0; i -= 1) {
    const [, name, , attending, , wish] = rows[i];
    const message = String(wish || "").trim();
    if (!message || String(attending || "").toLowerCase().indexOf("accept") === -1) continue;
    const firstName = String(name || "").trim().split(/\s+/)[0];
    wishes.push({ name: firstName, message });
    if (wishes.length >= 30) break;
  }
  return wishes;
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
