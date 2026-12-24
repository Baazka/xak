// src/lib/auditAccess.ts
// Байгууллагын хэрэглэгч (user_level_id > 2) зөвхөн өөрийн байгууллагын аудитад хандана.
// Админ талын хэрэглэгч (user_level_id <= 2) бүх аудитад хандана.
import db from "@/lib/db";
import type { JwtPayload } from "@/lib/jwtPayload";
import { HttpError } from "@/lib/httpError";

function isAdminSide(user: JwtPayload) {
  return Number(user.user_level_id) <= 2;
}

function toId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, "Буруу id");
  }
  return id;
}

/** Аудитад хандах эрхгүй бол 403 (байхгүй бол 404) алдаа шидэнэ. */
export async function assertAuditAccess(user: JwtPayload, audId: unknown): Promise<number> {
  const id = toId(audId);
  const { rows } = await db.query("SELECT aud_org_id FROM audit_data WHERE aud_id = $1", [id]);
  if (rows.length === 0) throw new HttpError(404, "Аудит олдсонгүй");
  if (!isAdminSide(user) && Number(rows[0].aud_org_id) !== Number(user.org_id)) {
    throw new HttpError(403, "Хандах эрхгүй байна");
  }
  return id;
}

/** audit_forms.form_id-аар аудитыг олж, хандах эрхийг шалгана. Аудитын id-г буцаана. */
export async function assertFormAccess(user: JwtPayload, formId: unknown): Promise<number> {
  const id = toId(formId);
  const { rows } = await db.query("SELECT form_aud_id FROM audit_forms WHERE form_id = $1", [id]);
  if (rows.length === 0) throw new HttpError(404, "Форм олдсонгүй");
  return assertAuditAccess(user, rows[0].form_aud_id);
}
