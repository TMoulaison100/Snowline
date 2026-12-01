/**
 * Snowline — Google Form setup (run once)
 *
 * Creates the "Snowline Scores" Google Form, sends its responses to your
 * "Snowline Scores" spreadsheet, and prints the pre-filled link the game needs.
 *
 * How to run:
 *   1. Go to https://script.google.com and click "New project".
 *   2. Delete the starter code, paste this whole file in, and click Save.
 *   3. Pick "createSnowlineForm" in the function menu at the top, then click Run.
 *      Approve the permission prompt (it needs Forms and Sheets access).
 *   4. Open the Execution log at the bottom. Copy the line that starts with
 *      "PREFILLED LINK:" (everything after the label).
 *   5. Paste that link into index.html, in   const GOOGLE_FORM_LINK = "";
 *      (or send it to Claude to do it for you).
 *
 * Scores land in a new "Form Responses" tab of the Snowline Scores sheet.
 */

// Your "Snowline Scores" spreadsheet. Leave empty to create a new spreadsheet instead.
const SNOWLINE_SHEET_ID = "1m0nDjSspKxS_trKN7mkiA85cdGat0GeEjGOxQPgqbFs";

// Each question's placeholder is how the game finds the right box. Don't change them.
const SNOWLINE_FIELDS = [
  ["Student name", "NAME"],
  ["Class period", "PERIOD"],
  ["Score (correct)", "SCORE"],
  ["Questions", "TOTAL"],
  ["Percent", "PERCENT"],
  ["Increasing and decreasing", "INCDEC"],
  ["End behavior", "ENDS"],
  ["Domain and range", "DR"],
  ["Skills practiced", "SKILLS"],
];

function createSnowlineForm() {
  // Reuse a "Snowline Scores" form left by an earlier run, so running again doesn't make duplicates.
  const existing = findExistingSnowlineForm_();
  if (existing) {
    Logger.log("Reusing the Snowline Scores form you already have.");
    logPrefilledLink_(existing, existing.getItems(FormApp.ItemType.TEXT).map(i => i.asTextItem()));
    return;
  }

  const form = FormApp.create("Snowline Scores");
  form.setDescription("Filled in automatically by the Snowline polynomial game. Students don't open this form.");
  form.setCollectEmail(false);
  form.setShowLinkToRespondAgain(false);
  form.setAllowResponseEdits(false);
  // The game submits from a GitHub page, so the form must not require a sign-in.
  try { form.setRequireLogin(false); } catch (e) { Logger.log("Note: could not turn off 'Restrict to users in your organization': " + e); }

  const items = SNOWLINE_FIELDS.map(([title]) => form.addTextItem().setTitle(title));

  if (SNOWLINE_SHEET_ID) {
    form.setDestination(FormApp.DestinationType.SPREADSHEET, SNOWLINE_SHEET_ID);
  } else {
    const ss = SpreadsheetApp.create("Snowline Scores");
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  }

  logPrefilledLink_(form, items);
}

function logPrefilledLink_(form, items) {
  let response = form.createResponse();
  SNOWLINE_FIELDS.forEach(([title, placeholder]) => {
    const item = items.find(i => i.getTitle() === title);
    if (item) response = response.withItemResponse(item.createResponse(placeholder));
  });
  Logger.log("Form editor: " + form.getEditUrl());
  Logger.log("PREFILLED LINK: " + response.toPrefilledUrl());
}

function findExistingSnowlineForm_() {
  const files = DriveApp.getFilesByName("Snowline Scores");
  while (files.hasNext()) {
    const f = files.next();
    if (f.getMimeType() !== MimeType.GOOGLE_FORMS || f.isTrashed()) continue;
    const form = FormApp.openById(f.getId());
    const titles = form.getItems(FormApp.ItemType.TEXT).map(i => i.getTitle());
    if (SNOWLINE_FIELDS.every(([t]) => titles.includes(t))) return form;
  }
  return null;
}
