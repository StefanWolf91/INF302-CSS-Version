FLOODREADY YERONGA - GOOGLE SHEETS COMMUNITY UPDATES
====================================================

FILES
-----
community-updates.html : page residents open
community-updates.css  : page styling
community-updates.js   : browser code / Apps Script connection
Code.gs                : Google Apps Script backend
README-SETUP.txt       : these instructions

1. CREATE THE GOOGLE SHEET
--------------------------
- Sign in and open https://sheets.google.com
- Create a blank spreadsheet named "FloodReady Yeronga Community Reports".
- Copy the spreadsheet ID from its URL. It is the text between /d/ and /edit.

2. SET UP APPS SCRIPT
---------------------
- In the spreadsheet choose Extensions > Apps Script.
- Replace the sample Code.gs with the supplied Code.gs content.
- In Code.gs replace PASTE_YOUR_GOOGLE_SHEET_ID_HERE with your ID.
- Save the project.
- Select setupSheet from the function dropdown and click Run.
- Approve the permissions. A CommunityReports tab should appear in the sheet.

3. DEPLOY AS A WEB APP
----------------------
- Click Deploy > New deployment.
- Select Web app as the deployment type.
- Description: FloodReady community reports.
- Execute as: Me.
- Who has access: Anyone.
- Click Deploy, complete authorisation and copy the URL ending /exec.
- If Anyone is unavailable, your school/work Google administrator may block
  public deployment. Use an account permitted by your course or ask the admin.

4. CONNECT YOUR WEBSITE
-----------------------
- Open community-updates.js in VS Code.
- Replace PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE with the copied URL,
  keeping the quotation marks. URL format:
  https://script.google.com/macros/s/DEPLOYMENT_ID/exec

5. ADD THE PAGE TO FLOODREADY
-----------------------------
- Copy community-updates.html, community-updates.css and
  community-updates.js into the same folder as your other HTML pages.
- Add this link to the navigation menu in your existing pages:
  <a href="community-updates.html">Community Updates</a>
- If your homepage is not index.html, change the Home link in the new HTML.
- Run with VS Code Live Server or another web server. Do not open as file://.

6. TEST
-------
- Open community-updates.html using Live Server.
- Submit a test report, then click Refresh reports.
- Check the CommunityReports tab in Google Sheets.
- Open the page in another browser/device and refresh to see the same report.
- Delete test entries before your demonstration if appropriate.

TROUBLESHOOTING
---------------
- "Setup required": Apps Script URL has not been pasted into community-updates.js.
- Feed not loading: check the /exec URL and deployment access = Anyone.
- Posts not saving: check Apps Script > Executions, the Sheet ID and that
  setupSheet() ran successfully.
- After editing Code.gs, go to Deploy > Manage deployments > Edit, select
  a new version and deploy it again.

SAFETY / PRIVACY / COST
-----------------------
This is a student-project prototype, not an emergency service. The web app
is public: anyone with the endpoint may submit reports and page visitors can
read them. Basic input checks and a honeypot do not prevent all spam or abuse.
Before public use, add moderation, rate limiting/abuse controls, privacy
information, retention rules and administrator review. Do not collect names,
phone numbers, exact home addresses, medical details or other sensitive data.
Do not post another person's information without consent.

Community posts are unverified and must never replace official warnings.
For life-threatening emergencies call 000. Check BOM and Brisbane City Council.

Google Sheets and Apps Script can support a small prototype without a separate
paid database, subject to Google's current quotas, account policies and
availability. This is not unlimited free hosting or an emergency-grade system.
