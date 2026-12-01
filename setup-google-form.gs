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

  let response = form.createResponse();
  items.forEach((item, i) => {
    response = response.withItemResponse(item.asTextItem().createResponse(SNOWLINE_FIELDS[i][1]));
  });

  Logger.log("Form editor: " + form.getEditUrl());
  Logger.log("PREFILLED LINK: " + response.toPrefilledUrl());
}
