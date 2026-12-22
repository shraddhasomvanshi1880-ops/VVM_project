// Use the same persisted language preference as the public website.
// Shared components remain unchanged when rendered outside the student portal.
import { useLocation } from "react-router-dom";
import { useT } from "./i18n";
import { STUDENT_HINDI } from "./studentHindi";

export function useStudentT() {
  const { lang, setLang, t: publicT } = useT();
  const student = useLocation().pathname.startsWith("/student");
  const t = (text: string): string => {
    if (!student || lang !== "hi") return text;
    if (Object.hasOwn(STUDENT_HINDI, text)) return STUDENT_HINDI[text];
    const standard = /^(?:Standard (\d+)|(\d+)(?:st|nd|rd|th) Standard)$/.exec(text);
    if (standard) return `कक्षा ${standard[1] ?? standard[2]}`;
    const days = /^(\d+) days?(?: (overdue|left))?$/.exec(text);
    if (days) return `${days[1]} दिन${days[2] === "overdue" ? " विलंबित" : days[2] === "left" ? " शेष" : ""}`;
    const sizeError = /^(“.*”) is larger than (\d+(?:\.\d+)?) MB\. For big videos paste a video link instead\.$/.exec(text);
    if (sizeError) return `${sizeError[1]} ${sizeError[2]} MB से बड़ी है। बड़े वीडियो के लिए वीडियो लिंक दें।`;
    return publicT(text);
  };
  return { lang, setLang, t };
}
