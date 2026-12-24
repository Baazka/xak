import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { getJwtSecret } from "@/lib/jwt";
import type { JwtPayload } from "@/lib/jwtPayload";
import { HttpError } from "@/lib/httpError";

type RouteContext<TParams> = {
  params: Promise<TParams>;
};

type AuthedHandler<TParams> = (
  req: NextRequest,
  user: JwtPayload,
  context: RouteContext<TParams>
) => Promise<Response>;

export function withAuth<TParams>(handler: AuthedHandler<TParams>) {
  return async function routeHandler(
    req: NextRequest,
    context: RouteContext<TParams>
  ): Promise<Response> {
    const token = req.cookies.get("access_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let user: JwtPayload;
    try {
      const { payload } = await jwtVerify(token, getJwtSecret());
      user = payload as unknown as JwtPayload;
    } catch {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
      // await хийснээр handler дотор шидсэн алдааг энд барина
      return await handler(req, user, context);
    } catch (err) {
      if (err instanceof HttpError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      if (err instanceof Error && err.message === "FORBIDDEN") {
        return NextResponse.json({ error: "Хандах эрхгүй байна" }, { status: 403 });
      }
      console.error("Route error:", err);
      return NextResponse.json({ error: "Серверийн алдаа" }, { status: 500 });
    }
  };
}
