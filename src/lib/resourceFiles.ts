// Document formats appropriate for learning resources; executable/web-page uploads are excluded.
const documents: Record<string, string> = {
  doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  odt: "application/vnd.oasis.opendocument.text", ods: "application/vnd.oasis.opendocument.spreadsheet",
  odp: "application/vnd.oasis.opendocument.presentation", rtf: "application/rtf",
  txt: "text/plain", csv: "text/csv", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
  webp: "image/webp", gif: "image/gif", bmp: "image/bmp",
};
export const DOCUMENT_ACCEPT = Object.keys(documents).map((ext) => "." + ext).join(",");
export const fileExtension = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";
export const documentMime = (name: string): string | undefined =>
  Object.hasOwn(documents, fileExtension(name)) ? documents[fileExtension(name)] : undefined;
export const safeImage = (name: string) => /^(png|jpg|jpeg|webp|gif|bmp)$/.test(fileExtension(name));
export const plainTextFile = (name: string) => /^(txt|csv)$/.test(fileExtension(name));
export const fileSizeLabel = (bytes: number) => bytes >= 1024 * 1024
  ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  : `${Math.max(1, Math.ceil(bytes / 1024))} KB`;
