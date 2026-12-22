// One hook that gives every mentor page the logged-in mentor, their students, assignments, quizzes and submissions.
import { fullName, getCurrentUser, useStore, type User } from "../../lib/store";
import { isUpcoming, progressOf, sessionStart, studentsOfMentor, useMentorData, type Assignment, type Lecture, type Quiz, type Session, type Submission } from "../../lib/classroom";

export function useMentor() {
  useStore();
  const data = useMentorData();
  const me = getCurrentUser() as User;
  const sid = me?.sid ?? "";
  const students = studentsOfMentor(sid);
  const assignments: Assignment[] = data.a.filter((a) => a.mentorSid === sid);
  const quizzes: Quiz[] = data.q.filter((q) => q.mentorSid === sid);
  const submissions: Submission[] = data.s.filter((s) => assignments.some((a) => a.id === s.assignmentId));
  const resources: Lecture[] = data.l.filter((x) => x.mentorSid === sid);
  const sessions: Session[] = data.m.filter((x) => x.mentorSid === sid).sort((a, b) => sessionStart(a).getTime() - sessionStart(b).getTime());
  const upcomingSessions = sessions.filter(isUpcoming);
  const nameOf = (studentSid: string) => { const u = students.find((x) => x.sid === studentSid); return u ? fullName(u) : studentSid; };
  const progress = (s: User) => progressOf(s, data);
  return { me, sid, students, assignments, quizzes, submissions, resources, sessions, upcomingSessions, nameOf, progress };
}
