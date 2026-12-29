import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isSessionRole, type SessionRole } from "@/_lib/auth/session";
import {
  clearV1SessionCookie,
  extractSessionClaims,
  getV1Store,
  hashPasswordV1,
  isSameOriginMutation,
  makeSlug,
  setV1SessionCookie,
  signSessionJwt,
  toSessionUser,
  verifyPasswordV1,
  type V1AgencyRecord,
  type V1UserRecord,
} from "@/_lib/mock-backend/v1-auth-store";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ action: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const { action } = await context.params;
  if (action !== "me") {
    return NextResponse.json(
      { success: false, message: "Not found", data: null, error_code: "NOT_FOUND" },
      { status: 404 }
    );
  }

  const claims = extractSessionClaims(request);
  if (!claims) {
    return NextResponse.json(
      {
        success: false,
        message: "Missing or invalid authentication token",
        data: null,
        error_code: "UNAUTHORIZED",
      },
      { status: 401 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Session is valid",
    data: {
      user_id: claims.user_id,
      agency_id: claims.agency_id,
      role: claims.role,
      agency_name: claims.agency_name ?? "",
      agency_slug: claims.agency_slug ?? "",
    },
  });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { action } = await context.params;

  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { success: false, message: "Cross-origin request denied", data: null, error_code: "CSRF_FORBIDDEN" },
      { status: 403 }
    );
  }

  const store = getV1Store();

  if (action === "logout") {
    const response = NextResponse.json({
      success: true,
      message: "Logged out successfully",
      data: null,
    });
    clearV1SessionCookie(response, request);
    return response;
  }

  if (action === "register") {
    const body = (await request.json().catch(() => null)) as {
      full_name?: string;
      username?: string;
      email?: string;
      password?: string;
      role?: string;
      agency_id?: string;
      agency_name?: string;
      agency_slug?: string;
    } | null;

    const fullName = body?.full_name?.trim() ?? "";
    const email = body?.email?.trim().toLowerCase() ?? "";
    const password = body?.password ?? "";

    if (fullName.length < 2 || !email.includes("@") || password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "Full name, valid email, and password (min 6 chars) are required",
          data: null,
          error_code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    const requestedRole = (body?.role ?? "agency_owner").trim();
    if (
      !isSessionRole(requestedRole) ||
      requestedRole === "internal_admin"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Selected role cannot be registered publicly",
          data: null,
          error_code: "INVALID_ROLE",
        },
        { status: 403 }
      );
    }
    const role: SessionRole = requestedRole;

    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Email is already registered",
          data: null,
          error_code: "EMAIL_EXISTS",
        },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    let agency: V1AgencyRecord | undefined;

    if (role === "agency_owner") {
      const agencyName = body?.agency_name?.trim() ?? "";
      if (!agencyName) {
        return NextResponse.json(
          {
            success: false,
            message: "Agency name is required for agency owners",
            data: null,
            error_code: "AGENCY_NAME_REQUIRED",
          },
          { status: 400 }
        );
      }
      let slug = makeSlug(body?.agency_slug?.trim() || agencyName);
      if (store.agencies.some((a) => a.slug === slug)) {
        slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
      }
      agency = {
        id: crypto.randomUUID(),
        name: agencyName,
        slug,
        subscription_tier: "free",
        created_at: now,
        updated_at: now,
      };
      store.agencies.push(agency);
    } else {
      const agencyId = body?.agency_id?.trim() ?? "";
      agency = store.agencies.find((a) => a.id === agencyId);
      if (!agency) {
        return NextResponse.json(
          {
            success: false,
            message: "Selected agency was not found",
            data: null,
            error_code: "AGENCY_NOT_FOUND",
          },
          { status: 404 }
        );
      }
    }

    const username =
      body?.username?.trim() ||
      `${makeSlug(email.split("@")[0])}-${crypto.randomBytes(2).toString("hex")}`;

    const user: V1UserRecord = {
      id: crypto.randomUUID(),
      agency_id: agency.id,
      full_name: fullName,
      username,
      email,
      password_hash: hashPasswordV1(password),
      role,
      created_at: now,
      updated_at: now,
    };
    store.users.push(user);

    const token = signSessionJwt({
      user_id: user.id,
      agency_id: agency.id,
      role: user.role,
      agency_name: agency.name,
      agency_slug: agency.slug,
    });

    const response = NextResponse.json(
      {
        success: true,
        message: "Registration successful",
        data: toSessionUser(user, agency),
      },
      { status: 201 }
    );
    setV1SessionCookie(response, request, token);
    return response;
  }

  if (action === "login") {
    const body = (await request.json().catch(() => null)) as {
      email?: string;
      password?: string;
    } | null;

    const email = body?.email?.trim().toLowerCase() ?? "";
    const password = body?.password ?? "";
    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid email and password are required",
          data: null,
          error_code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    const user = store.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyPasswordV1(password, user.password_hash)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
          data: null,
          error_code: "INVALID_CREDENTIALS",
        },
        { status: 401 }
      );
    }

    const agency = user.agency_id
      ? store.agencies.find((a) => a.id === user.agency_id) ?? null
      : null;

    const token = signSessionJwt({
      user_id: user.id,
      agency_id: agency?.id ?? "",
      role: user.role,
      agency_name: agency?.name ?? "",
      agency_slug: agency?.slug ?? "",
    });

    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      data: toSessionUser(user, agency),
    });
    setV1SessionCookie(response, request, token);
    return response;
  }

  return NextResponse.json(
    { success: false, message: "Not found", data: null, error_code: "NOT_FOUND" },
    { status: 404 }
  );
}
