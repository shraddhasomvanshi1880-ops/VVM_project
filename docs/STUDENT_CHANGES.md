# Student section – final version: what changed, tests, open questions, limitations

Scope: Student Registration, Login, Profile, Dashboard, My Doubts, Scholarships and the student leaderboard / progress display.
No Admin or Mentor page file was edited. Shared files changed: `src/lib/store.ts`, `src/lib/regions.ts` (see below) – both re-tested.

## 1. How the two versions were combined
The base is the **Main** project (`VVM_project_v3_student_final`). The **Reference** project (`VVM_project_student_update`) was used only where it was better.

| Feature | Taken from | Why |
|---|---|---|
| Password hashing (`password.ts`) | Main | PBKDF2-HMAC-SHA256 with a stored iteration count is a standard method; the Reference used an ad-hoc repeated SHA-256. Accounts hashed the Reference way are still accepted and upgraded to PBKDF2 at their next login. |
| Per-student storage keys (`vvm_queries:STU-0001`) | Main | Simple and safe separation. The Reference's safe parsing, storage-error messages and unique IDs were added on top. |
| `student.ts` validation, `studentCategory` field name, subject filters on Assignments/Lectures, Forgot-password notice | Main | Kept. |
| Optional Student ID that is generated automatically, optional State/Prant, email lower-casing, separate "duplicate email" / "duplicate ID" messages | Reference | Main made ID, State and Prant mandatory; mandatory status was never confirmed, and the Prant rule stopped existing students saving unrelated profile edits. |
| Role check before login (`login(id, pw, role)`) | Reference | Main logged the user in first and logged out afterwards. |
| Dashboard: Grades & Progress, subject-wise grades, recent marks with mentor feedback, subjects | Reference | Main only had a small "My Details" card (which was kept). |
| Complete State list (28 states + 8 union territories) | Reference | The old list had 21 states. |
| Legacy data migration | New | Needed because three different data formats exist in browsers (original, Main, Reference). |

## 2. Changed files (compared with your Main ZIP)
| File | Change |
|---|---|
| `src/lib/store.ts` | `login(id, pw, role?)` refuses a wrong-role account before any session exists; clear messages (missing fields, wrong credentials, inactive, wrong role); accounts hashed by the Reference build are accepted and upgraded; separate duplicate email / ID messages; email lower-cased on registration; one-time student-record migration with a backup. |
| `src/lib/password.ts` | Added verification of the Reference build's older hash format. PBKDF2 code unchanged. |
| `src/lib/regions.ts` | State list completed. Shared with the Mentor profile drop-down (it only gained options). No Prant values were invented. |
| `src/lib/student.ts` | State/Prant optional; Student ID optional; `nextStudentId()`; `validatePhone()`. |
| `src/lib/studentData.ts` | Safe reading of stored data; storage-full errors returned to the page; unique query IDs; scholarship applications with date and status; sample doubts moved here (one copy); migration that sends each old record to its real owner. |
| `Register.tsx`, `Login.tsx` | Optional/auto Student ID with the ID shown after sign-up; labels; role-aware login; clearer messages. |
| `Profile.tsx` | State moved next to Prant (not cleared when changed); phone validation; "self-reported, unverified" wording. |
| `Dashboard.tsx` | Added Grades & Progress, subject-wise grades, recent marks and mentor feedback, subject cards, empty states; queries now come from the student's own list. "View Top 10" button renamed "View Leaderboard" (the student leaderboard has always shown Top 5). |
| `Doubts.tsx`, `QueryDetails.tsx`, `RaiseQuery.tsx` | Use the safe per-student data; empty state; "not found" for anything that is not the student's own; save errors shown instead of a false success; duplicate sample arrays removed. |
| `Scholarship.tsx` | Per-student status that updates immediately; save errors shown; clear "demo placeholders" notice. |
| `Forgot.tsx` | Prominent "Demo only – not secure password recovery" notice (behaviour unchanged). |
| `docs/STUDENT_CHANGES.md`, `docs/BACKEND_HANDOFF.md`, `README.md` | Documentation. The stray root `STUDENT_SECTION_CHANGES.md` and the nested ZIP in Main were removed. |

## 3. Data migration (automatic, once, never deletes)
* Plain-text or Reference-format passwords → PBKDF2 (same password keeps working). A copy of the old accounts **without passwords** is saved first in `sm_users_backup_before_v4`.
* Students whose `region` held a state name (e.g. "Maharashtra", as in all demo students) → moved to `state`; `region` means Prant. The Reference build's `category` field → `studentCategory`.
* Doubts / scholarship data: old shared keys stay untouched. Ownerless old records go to the demo student (STU-0001, as Main did); records tagged by the Reference build go to their own student; nothing is duplicated.

## 4. Requirements checklist (each item was verified by the tests in section 4b)
- [x] Registration: name, email, class (6th–11th), section, school, State, Prant, Front Region, category, password; auto Student ID; validation; duplicate prevention; success message shows the ID
- [x] Login by email or Student ID; empty / wrong / inactive / wrong-role handled; students cannot enter Admin/Mentor areas
- [x] Passwords hashed; old accounts migrated without losing records
- [x] Forgot password labelled demo-only
- [x] Profile view/edit for school, class, section, State, Prant, Front Region, category; reflected on dashboard and sidebar; email/ID read-only
- [x] Category labelled self-reported / unverified everywhere
- [x] Dashboard: profile summary, grades and progress, subject-wise marks, assignments and status, lectures/subjects, recent marks and mentor feedback, leaderboard rank; proper empty states; no sample data for new students
- [x] My Doubts and scholarship applications separated per student; storage errors and damaged data handled
- [x] Leaderboard ranking unchanged and consistent with the dashboard rank

## 4b. Tests that were actually run (Playwright in a real browser, 2+ student accounts)
| Suite | Checks | Result |
|---|---|---|
| Registration, duplicate handling, login (email / ID / invalid / inactive / wrong role), profile editing, dashboard empty states | 56 | all passed |
| Queries and scholarships for 3 students, storage-full and damaged-data cases, populated dashboard, assignment/progress separation, leaderboard vs raw points | 39 | all passed |
| Migration from three real data formats (original project, Main build, Reference build) | 29 | all passed |
| Admin (12 routes, add / reset password / deactivate student) and Mentor (all tabs, marking, registration) | 37 | all passed |
| Student assignment submission to Mentor review | 7 | all passed |
`npm install`, `npm run build` (succeeds) and `npm run lint` (0 errors, 3 warnings) were run on a fresh unzip of this project.
Not tested: other browsers (Chrome only), mobile layout, very large data sets, and any real backend.

## 5. Findings by feature
**Already implemented and working (not changed):** assignment list/submit/status (tested end-to-end), mentor marks and feedback reaching the student, progress calculation, subject-wise Results, leaderboard ranking, lectures/resources, notifications.
**Implemented but needed fixes (fixed):** shared doubts and scholarship data; plain-text passwords; role check after login; State/Prant meaning; sample doubts shown as real; no storage-error handling; Student ID mandatory.
**Missing but confirmed required:** none remaining.
**Needs teacher clarification:** see section 7. Nothing in this list was built or guessed.

## 6. Limitations and remaining issues
* **Not production-secure.** All accounts, hashes, sessions and student data are in this browser's localStorage. Anyone using the browser can read or change them through the developer tools. Roles and data separation are enforced only by the interface. A real server is required before real students use it.
* **Forgot password** lets anyone set a new password for any email (including Admin/Mentor). It cannot be fixed without a server and email verification.
* **"Try demo account"** logs in without a password (demo only; remove before launch).
* There is **no mentor/admin screen to answer doubts**, so a new doubt stays "Pending" forever; only the three sample doubts (demo student only) show "Answered".
* There is **no review/approval step for scholarships**; "Applied" only records that Apply was pressed. The scholarship names, amounts and eligibility text are the original placeholders and are labelled as such.
* A student without an assigned mentor sees no assignments, lectures or quizzes (existing design – the admin assigns mentors).
* A student with no points is still listed at the bottom of the leaderboard with 0 points (existing ranking rule, unchanged).
* If an admin changes a student's ID, that student's doubts and applications (stored under the old ID) are no longer shown.
* Raise-a-query subject list (Data Structures, DBMS, Operating Systems, Java Programming) looks like college subjects; left unchanged.
* Acknowledgements page still shows fixed sample entries to everyone (not reviewed).
* New labels are English only. Lint shows 3 warnings in files not touched by this work (`Mentor/parts.tsx` ×2, `components/ui/donut-chart.tsx`). The production bundle is larger than 500 kB (Vite notice only).

## 7. Questions for your teacher
1. **Front Region** – what does it mean and what are the allowed values? (currently free text)
2. **Student category / "credentials"** – who sets it: the student or an admin? Should an admin verify it? Should winners receive a certificate or credential page? (currently self-reported, unverified, not used anywhere else)
3. **Leaderboard size** – Top 5 (current student view) or Top 10, and for which roles?
4. **Class 12** – should it be supported? (classes 6th–11th only, because the whole project uses that range)
5. **Mandatory fields** – must State and Prant be required at registration? Any other registration fields?
6. **Scholarships / credits** – real scholarship names, amounts, eligibility rules, credit criteria, and whether applications need approval.
7. **Doubts** – who answers a doubt (mentor? admin?) and how should the status change?
8. **Student ID format** – is `STU-0000` the required format?
9. **Students with no points** – should they appear on the leaderboard?
