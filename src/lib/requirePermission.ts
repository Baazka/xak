// src/lib/requirePermission.ts
import { HttpError } from "@/lib/httpError";

/**
 * Эрх байхгүй бол HttpError(403) шидэнэ; withAuth үүнийг 403 хариу болгоно.
 * Route-ийн өөрийн try/catch алдааг 500 болгож залгихгүйн тулд try-аас ӨМНӨ дуудна.
 */
export function requirePermission(userPermissions: string[] = [], required: string[]) {
  // ⭐ SuperAdmin wildcard
  if (userPermissions.includes("*")) return;

  const ok = required.some((p) => userPermissions.includes(p));
  if (!ok) {
    throw new HttpError(403, "Хандах эрхгүй байна");
  }
}
