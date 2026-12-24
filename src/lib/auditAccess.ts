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

const present = (v: unknown) => v !== undefined && v !== null && v !== "";

/**
 * formId байвал формоор аудитыг олж шалгана; audId мөн ирсэн бол таарч байгааг шалгана.
 * formId байхгүй бол audId-аар шалгана. Аудитын id-г буцаана.
 */
export async function assertAuditForm(
  user: JwtPayload,
  audId: unknown,
  formId?: unknown
): Promise<number> {
  if (!present(formId)) return assertAuditAccess(user, audId);
  const id = await assertFormAccess(user, formId);
  if (present(audId) && toId(audId) !== id) throw new HttpError(403, "Хандах эрхгүй байна");
  return id;
}

// Хүүхэд бичлэг -> аудит/форм холбоос. Хүснэгт, баганын нэр нь тогтмол (SQL injection-гүй).
const RECORD_LINKS = {
  comment: { table: "audit_form_comments", key: "comment_id", form: "comment_form_id" },
  orgDetail: { table: "audit_org_detail", key: "det_id", aud: "det_aud_id" },
  orgOperation: { table: "audit_org_operation", key: "op_id", aud: "op_aud_id" },
  meeting: { table: "audit_meetings", key: "meeting_id", aud: "meeting_aud_id" },
  plan: { table: "audit_plan", key: "plan_id", form: "plan_form_id" },
  risk: { table: "audit_risks", key: "risk_id", aud: "risk_aud_id" },
} as const;

export type AuditRecordKind = keyof typeof RECORD_LINKS;

/** Хүүхэд бичлэгийн id-аар түүний аудитыг олж, хандах эрхийг шалгана. */
export async function assertRecordAccess(
  user: JwtPayload,
  kind: AuditRecordKind,
  recordId: unknown
): Promise<number> {
  const id = toId(recordId);
  const link: { table: string; key: string; aud?: string; form?: string } = RECORD_LINKS[kind];
  const col = link.aud ?? link.form;
  const { rows } = await db.query(
    `SELECT ${col} AS parent_id FROM ${link.table} WHERE ${link.key} = $1`,
    [id]
  );
  if (rows.length === 0) throw new HttpError(404, "Бичлэг олдсонгүй");
  return link.aud
    ? assertAuditAccess(user, rows[0].parent_id)
    : assertFormAccess(user, rows[0].parent_id);
}
