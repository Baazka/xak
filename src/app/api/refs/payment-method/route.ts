// src/app/api/refs/invoice-status/route.ts
import { NextResponse } from "next/server";
import db from "@/lib/db";
import { withAuth } from "@/lib/withAuth";

export const GET = withAuth(async () => {
  try {
    const res = await db.query(
      `
      SELECT
        id,
        code,
        name
      FROM ref_payment_method_old
      WHERE is_active = true
      ORDER BY id
      `
    );

    return NextResponse.json({
      data: res.rows,
    });
  } catch (err: any) {
    console.error("❌ GET ref_payment_method error:", err);
    return NextResponse.json(
      { message: "Failed to load payment methods", detail: err.message },
      { status: 500 }
    );
  }
});
