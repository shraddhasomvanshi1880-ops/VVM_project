import { useStudentT } from "../../lib/useStudentT";
// Dedicated pages for one lecture (video player) and one set of notes (document reader).
// Students only reach resources that their mentor published for their standard.
import { ArrowLeft, Clock3 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { NotesDocument, VideoPlayer } from "../../components/ResourceView";
import { type Lecture } from "../../lib/classroom";
import { useStudentWork } from "../../lib/studentWork";

function useLecture(kind: Lecture["type"]) {
  const { id } = useParams();
  const { lectures } = useStudentWork();
  return lectures.find((x) => String(x.id) === id && x.type === kind);
}
const Back = () => { const { t } = useStudentT(); return (<Link to="/student/lectures" className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"><ArrowLeft size={17} />{t("Back to Lectures & Resources")}</Link>); };
const Missing = ({ what }: { what: string }) => { const { t } = useStudentT(); return (<div className="space-y-5"><Back /><div className="rounded-2xl border border-[#D8E8F7] bg-white p-8 text-[#46627F]">{t("This")} {t(what)} {t("is not available. It may have been removed or is not published for your class.")}</div></div>); };

export function LectureViewer() {
  const { t } = useStudentT();
  const lec = useLecture("video");
  if (!lec) return <Missing what="lecture" />;
  return (
    <div className="space-y-6">
      <Back />
      <div className="overflow-hidden rounded-2xl border border-[#D8E8F7] bg-white shadow-sm">
        <VideoPlayer lec={lec} />
        <div className="p-6">
          <h1 className="text-2xl font-bold text-[#23405F]">{lec.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#6B7F95]">
            <span>{lec.subject}</span>
            {lec.duration && <span className="flex items-center gap-1.5"><Clock3 size={15} className="text-[#4A90E2]" />{t("Duration:")} {lec.duration}</span>}
          </p>
        </div>
      </div>
      <div className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-[#23405F]">{t("About this lecture")}</h2>
        <p className="mt-3 whitespace-pre-line leading-7 text-[#46627F]">{lec.description}</p>
      </div>
    </div>
  );
}

export function NotesViewer() {
  const { t } = useStudentT();
  const doc = useLecture("notes");
  if (!doc) return <Missing what="document" />;
  return (
    <div className="space-y-6">
      <Back />
      <article className="mx-auto max-w-4xl rounded-2xl border border-[#D8E8F7] bg-white px-8 py-10 shadow-sm md:px-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#4A90E2]">{doc.subject}</p>
        <h1 className="mt-2 text-3xl font-bold text-[#23405F]">{doc.title}</h1>
        <p className="mt-2 text-sm text-[#6B7F95]">{t("Study material")}{doc.duration ? ` • ${doc.duration}` : ""}</p>
        <p className="mt-4 whitespace-pre-line leading-7 text-[#46627F]">{doc.description}</p>
        <hr className="my-6 border-[#EAF1F8]" />
        <NotesDocument doc={doc} />
      </article>
    </div>
  );
}
