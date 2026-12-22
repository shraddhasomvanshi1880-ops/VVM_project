# Vigyan Bharti – Student / Mentor / Admin portal

Run it:

    npm install
    npm run dev

## Pages
| Who | Address | Notes |
|---|---|---|
| Everyone | `/`, `/login`, `/register`, `/forgot` | Website + sign-in |
| Student | `/student/...` | Dashboard, assignments, lectures, doubts, results, **My Profile** (photo + details), settings |
| Mentor | `/mentor` | Sees the students the admin assigned to them |
| Admin | `/admin/...` | Separate panel. Students / Mentors (view, edit, add, deactivate, delete, reset password), Mentor Allocation, and the rest |

Logging in sends each person to their own area automatically (admin -> `/admin`).

## Demo accounts (password `demo1234`)
- Admin: `admin@school.edu`
- Mentor: `mentor@school.edu`
- Student: `demo@school.edu`

## Notes
- Accounts and classroom data are saved in browser localStorage; uploaded admin resources use IndexedDB (`src/lib/adminResources.ts`). Published admin resources are shared across logged-in roles within the same browser and origin. Replace these storage layers with authenticated APIs and server-side file storage when the backend is ready.
- Font: one font stack for all pages, set in `src/index.css`.
- Admin accounts cannot be created from the public Register page.

## Mentor ↔ student classroom flow
Assignments, submissions, quizzes and notifications are shared by the mentor and student portals through
`src/lib/classroom.ts` (browser storage for now). See `docs/BACKEND_HANDOFF.md` for the entities and the endpoints the
backend should provide.

## Student section notes
See `docs/STUDENT_CHANGES.md` for what changed, test results, open questions and limitations. Accounts and data are saved in the browser's localStorage only: this is a demo, not production-secure.

## Final fixes and testing
See `TASK_8_9_CHANGES.md` and `FINAL_TEST_REPORT.md` for the final resource-sharing implementation and browser test results.

## Upload and review resources
- **Admin upload:** Resources → Add Resource → choose the type → Choose File (or enter a URL) → Add Resource. To attach a missing file to a previous record, use View → Attach file or link, or Edit.
- **Mentor review:** Admin → Resources → Mentor uploads → Review. The original PDF, image, video or downloadable document is displayed with subject, class, mentor and status.
- **Student access:** Lectures & Resources → Resources from Admin, or the assigned mentor's published material. The PDF viewer renders real pages in the browser; downloadable files are preserved.
- Run `npm install` or `npm ci` in the newly extracted folder because the built-in PDF viewer adds PDF.js. Stop any dev server running an older project folder first.

## Mentor notifications and student assignment review
- **Mentor notifications:** Open the header bell or Notifications tab. New student submissions, queries, allocated students and targeted admin announcements appear here. Unread notifications alone show the blue dot. Open the linked submission or query to act on it.
- **Student submissions:** Student → Assignments → choose assignment → Choose Files → Submit Assignment. Mentor → Review work → View file / Download file → enter marks and feedback → Save marks. PDF pages, images, text and supported videos preview; other documents can be downloaded.
- The existing browser-local storage means all demo account flows must use the same browser profile and local app origin. A backend is necessary to use different devices, secure data, and provide production notification delivery.
