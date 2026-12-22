# VVM Portal – Final fixes (Tasks 8 and 9)

This revision retains the existing Vidyarthi Vigyan Manthan frontend and previously completed Tasks 1–7 and 10.

## Task 8 – Profile dropdown and logout

- Reusable account dropdown in Student, Mentor and Admin headers; profile navigation and logout work on desktop and phone-sized screens.
- Logout clears the shared application session and returns to login. Protected routes continue to require the correct role.
- Student profile and notification dropdown controls now respect the existing Hindi language setting.
- The student Notifications page and bell share a live read state.

## Task 9 – Admin resources

- Admin → Resources → Add Resource supports PDFs, uploaded videos, video URLs and external links.
- PDF files have separate Open PDF and Download PDF actions. Blob URLs preserve the original file bytes and name on download.
- Uploaded videos play in the resource details viewer; video links support YouTube/Vimeo embeds, direct video links and an external fallback.
- Files up to 4 MiB (4,194,304 bytes) are stored as binary Blobs in IndexedDB rather than base64 in localStorage. Multiple uploads may coexist without consuming the former localStorage file quota.
- Invalid URLs, invalid PDFs, empty files, wrong file types and files above the limit are rejected with clear messages.
- Existing admin resources stored by the previous version are migrated into IndexedDB before the obsolete localStorage data is removed.
- Published resources with an attached file or valid URL appear in Student → Lectures & Resources and Mentor → Resources under Resources from Admin. Drafts and placeholder entries without content are not shared.
- Student search, subject/type filters and resource counts include the shared content. PDF/video/link viewers are available to each permitted portal.

## Run and verify

1. Extract the ZIP and open the `VVM_project` folder.
2. Run `npm install`.
3. Run `npm run dev` and open the local URL printed in the terminal.
4. Use existing demo accounts or sign in (see README.md).
5. Upload a PDF or video as Admin, then sign out and sign in as Student to see it in Lectures & Resources.

`npm run build` and lint completed successfully; see FINAL_TEST_REPORT.md.

## Scope

This is still a frontend-only prototype. IndexedDB and localStorage are tied to the browser profile and site origin; separate devices or browsers do not share data. A real backend and server-side authorization/file storage are required for production, cross-device use and secure access control. External links depend on their providers; the browser's native PDF viewer may open or download a PDF depending on configuration. For large videos use external video URLs.

## Resource upload and mentor review refinement

- Admin → Resources → Add Resource now shows a prominent **Choose File** button, selected filename, size and remove action. PDF, common educational documents/worksheets/images, video files, video URLs and external links are supported. For file-based resources a real file is required; selecting just the resource type does not create a published file.
- Admin → Resources → Mentor uploads lists real classroom resources (including drafts for admin review), mentor name/ID, class, status and attachment filename. **Review** opens the original uploaded data rather than merely displaying the file type.
- Actual PDFs render page by page inside the portal using PDF.js, with Open PDF and Download PDF alternatives. Images and videos are shown inline; Word/Excel/PowerPoint and other document formats download for their appropriate application. Student access to assigned mentor PDFs also uses the inline viewer.
- Older admin rows without uploaded files are labelled as having no attachment. Open **View → Attach file or link** or **Edit** and select the actual original file. The file cannot be recreated from metadata alone. Published admin uploads are shared with students and mentors; drafts stay in the admin list. Mentor drafts remain visible to their author and admin reviewers but not to students.
- Mentor uploads retain their existing 2 MB per-file limit and localStorage storage model. Admin uploads use IndexedDB and retain the 4 MiB per-file limit. The frontend review is inspection/download, not a new approval workflow.
- PDF.js is a new bundled dependency. Run `npm install` (or `npm ci`) from the newly extracted project folder before starting it.

## Issue 5 — Mentor notification bell, inbox and delivery

- Mentor header has the same working bell and unread-only blue dot as Student/Admin. Mentor has a dedicated inbox, individual notification detail, mark all read, and read state that persists after refresh.
- New or genuinely updated assignment submissions notify the owning mentor. A new query notifies the student's active allocated mentors. An unchanged re-submission does not create a duplicate notice.
- Admin announcements target Mentors, All Students, or All Users (active students and mentors; admin retains its announcement list). New mentor allocations produce an allocation notification. Mentors see only notices addressed to their staff ID. This does not retroactively reconstruct old notifications.
- Submission and query notices link to the exact record. Query review is scoped to assigned students. A mentor response and saved marks notify the student.
- All of this works in the existing browser-local prototype, not across independent devices or browsers.

## Issue 7 — Mentor review of actual student-submitted files

- Student assignment file chooser continues to support multiple attachments. Submit stays disabled while files are being read.
- Mentor → Review work lists actual attachments with filename and size, **View file**, and **Download file**. PDFs render page by page; images, browser-supported videos and text preview inline. Office and other document formats download for compatible applications.
- Marking and feedback remain available after inspection. Previous placeholders that lack real file bytes explicitly require re-upload instead of linking to an empty file.
- Real PDF, image, and Word submissions were tested end-to-end with original-byte downloads, marks, feedback, persistence and notification navigation. See FINAL_TEST_REPORT.md.
