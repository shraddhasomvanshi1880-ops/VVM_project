# Backend handoff – classroom module (assignments, submissions, quizzes, notifications)

The front end is complete and works on its own: data is kept in the browser's `localStorage`.
**All reads and writes for this module live in one file: `src/lib/classroom.ts`.** Pages never touch
`localStorage` for these entities, so the backend team only has to replace the function bodies below with API calls
(and make `useMentorData()` load from the API). No page or component has to change.

Student-side screens read through `src/lib/studentWork.ts` (derived views), mentor-side screens through
`src/pages/Mentor/hooks.ts`. Both sit on top of `classroom.ts`.

## 1. Entities

```ts
Attachment  { name: string; size: number; type: string; data: string }   // data = data URL today → use a file URL
Assignment  { id; mentorSid; title; subject; standard (6-11); due (YYYY-MM-DD or ""); marks (max);
              desc; status: "Active" | "Closed"; files: Attachment[] }
Submission  { id; assignmentId; studentSid; date; answer; files: Attachment[];
              marks?; feedback?; gradedAt? }             // marks undefined = not marked yet
Quiz        { id; mentorSid; title; subject; standard; due; status: "Active" | "Closed";
              questions: { text; options: string[4]; correct: 0-3; marks }[];
              scores:   { [studentSid]: number };        // total marks scored
              attempts: { [studentSid]: { answers: number[]; at: string } } }
Lecture     { id; mentorSid; title; subject; standard (6-11); description; type: "video" | "notes"; duration; status: "Draft" | "Published"; updatedAt; videoUrl?; file?: {name,type,size,data}; content? }
            // videoUrl / content are empty until uploaded → the student viewer shows "Content will be available soon"
Session     { id; mentorSid; title; date (YYYY-MM-DD); time (HH:MM); audience (standard 6-11, or 0 = all the mentor's students);
              link (https URL or ""); agenda }
Note        { id; to?: studentSid; title; message; time; type; read; link }   // notification
```

`studentSid` / `mentorSid` are the `sid` of the user (e.g. `STU-1004`, `MEN-0001`). A student belongs to a mentor
through `User.mentorSid` and to a standard through `User.cls`. A student only sees assignments/quizzes where
`mentorSid == student.mentorSid` **and** `standard == student.cls`.

## 2. Functions to replace → suggested endpoints

| Function in `classroom.ts` | Who | Suggested endpoint | Rules the server must enforce |
|---|---|---|---|
| `useMentorData()` (read) | both | `GET /assignments`, `/submissions`, `/quizzes` (scoped to the logged-in user) | mentor: own items; student: own standard + mentor, own submissions/attempts only. **Never send `correct` answers or other students' attempts to a student before they have attempted** |
| `addAssignment` | mentor | `POST /assignments` | role = mentor; marks > 0; standard 6-11; creates notifications for the class |
| `updateAssignment` / `deleteAssignment` | mentor | `PATCH` / `DELETE /assignments/:id` | owner only; delete also removes submissions |
| `submitWork(assignmentId, sid, answer, files)` | student | `PUT /assignments/:id/submission` | role = student in that class; assignment Active; answer or file required; **replace allowed only while `marks` is empty**; max file size (UI uses 1.5 MB) |
| `gradeSubmission(id, marks, feedback)` | mentor | `PUT /submissions/:id/grade` | 0 ≤ marks ≤ assignment.marks; mentor owns the assignment; notifies student |
| `clearGrade(id)` | mentor | `DELETE /submissions/:id/grade` | owner only |
| `addQuiz` / `updateQuiz` / `deleteQuiz` | mentor | `POST/PATCH/DELETE /quizzes` | at least 1 question, 4 options each, marks > 0 |
| `attemptQuiz(quizId, sid, answers)` | student | `POST /quizzes/:id/attempt` | **one attempt per student**; quiz Active; all questions answered; **score is computed on the server** from the answer key (the UI computes it only because there is no server) |
| `setQuizScore(id, sid, marks)` | mentor | `PUT /quizzes/:id/scores/:studentSid` | 0 ≤ marks ≤ quiz total; `null` clears |
| `addSession` / `deleteSession` | mentor | `POST /sessions`, `DELETE /sessions/:id` | role = mentor; title, date and time required; must be in the future; link must be http(s); notifies the audience |
| lectures (`useMentorData().l`; mentor writes via `addLecture`, `updateLecture`, `setLectureStatus`, `deleteLecture`) | mentor + student | mentor: `POST /lectures`, `PATCH /lectures/:id`, `POST /lectures/:id/publish` and `/unpublish`, `DELETE /lectures/:id`, `GET /lectures?mine=1`; student: `GET /lectures` returning only Published items where `mentorSid` = student's mentor and `standard` = student's class | Upload files (PDF notes, video files) to object storage and return a URL instead of the base64 `file.data` kept in localStorage (2 MB cap there); prefer `videoUrl` (YouTube/Vimeo/mp4) or streaming for long videos. Publishing should notify the class (see `announceLecture`). |
| `notify`, `notesFor`, `saveNotesFor` | system | `GET /notifications`, `PATCH /notifications/:id` (read) | server creates notes on: new assignment, new quiz, submission marked |

Because every write function already returns `string | null` (an error message, or `null` on success), the
replacement can keep that signature: return the server's error text, or `null`.

## 3. Files

Today files are stored as data URLs inside localStorage (hence the 1.5 MB limit and the "storage is full" message).
In production upload with `multipart/form-data` (or a pre-signed URL), store `{name,size,type,url}` and change
`readFile()` in `classroom.ts` to upload and return the URL in `Attachment.data`. `FileLinks` already renders `data`
as a download link, so nothing else changes.

## 4. Progress (compute on the server, or keep this formula on the client)

`progressOf()` in `classroom.ts`:

```
marksPct = (assignment marks scored + quiz marks scored) / (maximum of everything already marked or attempted) × 100
overall  = marksPct == none ? completion : round((completion + marksPct) / 2)
```
`completion` is the existing admin-managed `User.progress`. Shown on the mentor Students/Progress/Home pages and on
the student Dashboard. Results page groups the same marks by subject (`subjectResults()` in `studentWork.ts`).

## 5. Other things that still use localStorage (not part of this module)

`sm_users` / `sm_session` (accounts, login – **passwords are plain text and roles are only checked in the browser;
needs real auth**), `vvm_queries` (doubts), `vvm_scholarships`, `vvm_admin_*`, leaderboard points (`User.pts`).

## 6. Storage keys (for clearing demo data)

`sm_m_assignments_v3`, `sm_m_submissions_v3`, `sm_m_quizzes_v3`, `sm_lectures_v2`, `sm_sessions_v1`, `vvm_notifications`. Demo data is seeded from
`classroom.ts` when these are empty and belongs to mentor `MEN-0001` (mentor@school.edu) / student `STU-0001`
(demo@school.edu).


## Student registration fields, passwords and per-student data (student-section update)
- A student carries `state`, `region` (= Prant), `frontRegion` and `studentCategory` (self-reported, **unverified**); `cls` is `"6"`–`"11"`.
  Front Region has no confirmed meaning or value list yet (free text). State and Prant are optional.
- Passwords are stored as `pwHash` / `pwSalt` / `pwIter` (PBKDF2-HMAC-SHA256) instead of plain text. Accounts hashed by an earlier build
  (no `pwIter`) are accepted once and upgraded on their next successful login. A real backend must hash on the server, issue sessions,
  check roles on the server, and never accept a password reset by email alone (the Forgot-password page is demo-only).
- Doubts (`vvm_queries:<STUDENT-ID>`) and scholarship applications (`vvm_scholarships:<STUDENT-ID>`) are stored per student ID.
  The old shared keys are never deleted; one-time migration flags: `vb_student_migrated_v4`, `vb_student_data_migrated_v4`.
  Backup of old accounts (without passwords): `sm_users_backup_before_v4`.
- Mentors answer doubts in the Mentor portal > Student Queries tab. There is no review step for scholarship applications yet.

## Mentors and marks (admin / mentor update)
- A student can have several mentors: `mentorSids: string[]` on the student (the older single `mentorSid` is still read and is converted when the student is next edited). Assignments, quizzes, lectures and sessions of every linked mentor reach the student.
- Every assignment is marked out of 10 (older assignments with another maximum are rescaled once). Student progress = average of all marked scores, shown as a percentage. The old admin-typed `progress` / `completion` value is no longer used.
- Admins only monitor assignments; mentors create and mark them.
