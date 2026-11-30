# Word_Helper
 https://evandevon.github.io/Word_Helper/

Word Helper uses the same class QR codes and links as PagePal; work goes to the teacher's Classroom Inbox (its own Word Helper spreadsheet). Teachers make class QR codes at https://evandevon.github.io/classroom_inbox/.

**Shared iPads:** a device can keep several classes (Settings › Classes on this device: Add, or Remove). With more than one, students choose *their class* before sending; New session clears the choice for the next student. The list is shared with PagePal and the Classroom Inbox join page in the same browser (`pagepal.settings` → `classes`, and `teacher` = the class used last).

**Security:** all of the page's code is in `wh.js` (the page has no inline scripts or handlers), and a Content Security Policy in `index.html` lets only that file run and only lets the page connect to Datamuse, the Free Dictionary API and the teacher's inbox. Online word lookups send single words only and can be switched off in Settings. Each send carries a random browser ID (`deviceId` in `pagepal.settings`, shared with PagePal) for the inbox's sends-per-iPad limit. IT admins: see the [Security overview for IT admins](https://github.com/evandevon/classroom_inbox#security-overview-for-it-admins), which covers Word Helper, PagePal and the inbox together.
