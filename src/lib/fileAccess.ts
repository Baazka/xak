// src/lib/fileAccess.ts
import type { JwtPayload } from "@/lib/jwtPayload";
import { assertAuditAccess } from "@/lib/auditAccess";

// Аудитад холбогдоогүй файлуудын хавтас (FileUpload-ийн auditId):
// 8888888 = байгууллагын гэрээ, 9999999 = аудит үүсгэх / байгууллагын карт.
// TODO: эдгээрийг тусдаа хүснэгтээр холбож, эрхийг нь нарийвчлан шалгах.
export const NON_AUDIT_FOLDERS = new Set([8888888, 9999999]);

export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILES_PER_UPLOAD = 20;
export const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".webp",
  ".txt",
  ".zip",
]);

/** Хавтасны дугаар (uploads/<id>) дээр хандах эрхийг шалгана. */
export async function assertFolderAccess(user: JwtPayload, folderId: number) {
  if (NON_AUDIT_FOLDERS.has(folderId)) return;
  await assertAuditAccess(user, folderId);
}

/** reg_file.file_path ("/uploads/<id>")-аас хавтасны дугаарыг гаргана. */
export function folderIdFromPath(filePath: unknown): number | null {
  const m = /^\/?uploads\/(\d+)\/?$/.exec(String(filePath ?? ""));
  return m ? Number(m[1]) : null;
}
