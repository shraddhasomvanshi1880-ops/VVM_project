import { decodeResourceAttachment, type AdminResource, type ResourceType } from "./adminResources";
import type { Lecture } from "./classroom";
import { findBySid, fullName } from "./store";

export type ResourcePreview = AdminResource & {
  mentor?: { name: string; sid: string; standard: number };
  description?: string;
  content?: string;
};

export function mentorResourceType(lecture: Lecture): ResourceType {
  if (lecture.type === "video") return "Video";
  if (lecture.file && (lecture.file.type === "application/pdf" || /\.pdf$/i.test(lecture.file.name))) return "PDF";
  return "Document";
}

/** Review the original classroom upload, not a copy of its file-type metadata. */
export function mentorResourcePreview(lecture: Lecture): ResourcePreview {
  const mentor = findBySid(lecture.mentorSid);
  return {
    id: `MENTOR-${lecture.id}`, title: lecture.title, type: mentorResourceType(lecture),
    subject: lecture.subject, uploadedOn: lecture.updatedAt, createdAt: Date.parse(lecture.updatedAt) || 0,
    status: lecture.status, url: lecture.videoUrl, fileName: lecture.file?.name,
    file: decodeResourceAttachment(lecture.file?.data, lecture.file?.type),
    description: lecture.description, content: lecture.content,
    mentor: { name: mentor ? fullName(mentor) : lecture.mentorSid, sid: lecture.mentorSid, standard: lecture.standard },
  };
}
