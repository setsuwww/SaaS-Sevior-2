import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  clearRefreshCookie,
  generateAccessToken,
  generateRefreshToken,
  getAuthUser,
  parseToken,
  setRefreshCookie,
} from "@/_lib/mock-backend/auth";
import {
  getStore,
  getSubscriptionPrice,
  hashPassword,
  serializeUser,
  verifyPassword,
  type MockAgency,
  type MockUser,
  type SubscriptionPlan,
} from "@/_lib/mock-backend/store";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string[] }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const path = slug.join("/");

  if (path === "me") {
    const user = getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ user: serializeUser(user) });
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const path = slug.join("/");
  const store = getStore();

  if (path === "login") {
    const body = (await request.json().catch(() => null)) as {
      email?: string;
      password?: string;
      rememberMe?: boolean;
    } | null;

    if (!body?.email || !body?.password) {
      return NextResponse.json({ error: "email and password are required" }, { status: 400 });
    }

    const user = store.users.find((u) => u.Email.toLowerCase() === body.email!.toLowerCase());
    if (!user || !verifyPassword(body.password, user.PasswordHash)) {
      return NextResponse.json({ error: "invalid email or password" }, { status: 401 });
    }
    if (!user.IsActive) {
      return NextResponse.json({ error: "your account has been suspended" }, { status: 403 });
    }

    user.LastLogin = new Date().toISOString();
    const accessToken = generateAccessToken(user.ID, user.Role);
    const refreshToken = generateRefreshToken(user.ID, user.Role);
    store.refreshTokens.push({
      userId: user.ID,
      token: refreshToken,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    const response = NextResponse.json({ user: serializeUser(user), accessToken });
    setRefreshCookie(response, request, refreshToken, Boolean(body.rememberMe));
    return response;
  }

  if (path === "register/client") {
    const body = (await request.json().catch(() => null)) as {
      full_name?: string;
      email?: string;
      phone?: string;
      password?: string;
    } | null;

    if (!body?.full_name || !body?.email || !body?.password || body.password.length < 6) {
      return NextResponse.json({ error: "full_name, email, and password (min 6 chars) are required" }, { status: 400 });
    }
    if (store.users.some((u) => u.Email.toLowerCase() === body.email!.toLowerCase())) {
      return NextResponse.json({ error: "email already in use" }, { status: 409 });
    }

    const now = new Date().toISOString();
    const user: MockUser = {
      ID: store.nextUserId++,
      AgencyID: null,
      FullName: body.full_name,
      Email: body.email,
      PasswordHash: hashPassword(body.password),
      Role: "CLIENT",
      Phone: body.phone || "",
      ProfileImage: "",
      Biography: "",
      ProfileTheme: "slate-teal",
      IsActive: true,
      LastLogin: now,
      CreatedAt: now,
      UpdatedAt: now,
    };
    store.users.push(user);

    const accessToken = generateAccessToken(user.ID, user.Role);
    const refreshToken = generateRefreshToken(user.ID, user.Role);
    store.refreshTokens.push({
      userId: user.ID,
      token: refreshToken,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    const response = NextResponse.json(
      { user: serializeUser(user), accessToken },
      { status: 201 }
    );
    setRefreshCookie(response, request, refreshToken, true);
    return response;
  }

  if (path === "register/agency") {
    const body = (await request.json().catch(() => null)) as {
      full_name?: string;
      email?: string;
      password?: string;
      agency_name?: string;
      agency_slug?: string;
      agency_description?: string;
      website?: string;
      subscription_plan?: string;
    } | null;

    if (!body?.full_name || !body?.email || !body?.password || body.password.length < 6 || !body?.agency_name) {
      return NextResponse.json({ error: "Invalid agency registration details" }, { status: 400 });
    }
    if (store.users.some((u) => u.Email.toLowerCase() === body.email!.toLowerCase())) {
      return NextResponse.json({ error: "email already in use" }, { status: 409 });
    }

    const planRaw = (body.subscription_plan || "FREE").toUpperCase();
    const price = getSubscriptionPrice(planRaw);
    if (price === null) {
      return NextResponse.json({ error: "invalid subscription plan" }, { status: 400 });
    }
    const plan = planRaw as SubscriptionPlan;
    const now = new Date();
    const isoNow = now.toISOString();
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

    const agency: MockAgency = {
      ID: store.nextAgencyId++,
      AgencyName: body.agency_name,
      AgencySlug: body.agency_slug || body.agency_name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      OwnerName: body.full_name,
      Contact: "",
      Email: body.email,
      Description: body.agency_description || "",
      Website: body.website || "",
      Location: "",
      ProfileImage: "",
      Status: "ACTIVE",
      SubscriptionPlan: plan,
      SubscriptionStatus: "ACTIVE",
      CreatedAt: isoNow,
      UpdatedAt: isoNow,
    };
    store.agencies.push(agency);

    const user: MockUser = {
      ID: store.nextUserId++,
      AgencyID: agency.ID,
      FullName: body.full_name,
      Email: body.email,
      PasswordHash: hashPassword(body.password),
      Role: "ADMIN",
      Phone: "",
      ProfileImage: "",
      Biography: "",
      ProfileTheme: "slate-teal",
      IsActive: true,
      LastLogin: isoNow,
      CreatedAt: isoNow,
      UpdatedAt: isoNow,
    };
    store.users.push(user);

    store.subscriptions.push({
      ID: store.nextSubscriptionId++,
      AgencyID: agency.ID,
      Plan: plan,
      Price: price,
      Status: "ACTIVE",
      StartDate: isoNow,
      EndDate: endDate,
    });

    const accessToken = generateAccessToken(user.ID, user.Role);
    const refreshToken = generateRefreshToken(user.ID, user.Role);
    store.refreshTokens.push({
      userId: user.ID,
      token: refreshToken,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    const response = NextResponse.json(
      {
        user: serializeUser(user),
        accessToken,
        message: "Agency and Admin created successfully",
      },
      { status: 201 }
    );
    setRefreshCookie(response, request, refreshToken, true);
    return response;
  }

  if (path === "refresh") {
    const tokenStr = request.cookies.get("refresh_token")?.value;
    if (!tokenStr) {
      return NextResponse.json({ error: "No refresh token found" }, { status: 401 });
    }
    const claims = parseToken(tokenStr);
    if (!claims || claims.type !== "refresh") {
      const response = NextResponse.json({ error: "Invalid or expired refresh token" }, { status: 401 });
      clearRefreshCookie(response);
      return response;
    }
    const stored = store.refreshTokens.find(
      (t) => t.token === tokenStr && t.userId === claims.user_id && t.expiresAt > Date.now()
    );
    if (!stored) {
      const response = NextResponse.json({ error: "Refresh session is invalid or expired" }, { status: 401 });
      clearRefreshCookie(response);
      return response;
    }
    const user = store.users.find((u) => u.ID === claims.user_id);
    if (!user) {
      const response = NextResponse.json({ error: "User not found" }, { status: 401 });
      clearRefreshCookie(response);
      return response;
    }
    if (!user.IsActive) {
      const response = NextResponse.json({ error: "Your account has been suspended" }, { status: 403 });
      clearRefreshCookie(response);
      return response;
    }
    const accessToken = generateAccessToken(user.ID, user.Role);
    return NextResponse.json({ accessToken });
  }

  if (path === "logout") {
    const tokenStr = request.cookies.get("refresh_token")?.value;
    if (tokenStr) {
      store.refreshTokens = store.refreshTokens.filter((t) => t.token !== tokenStr);
    }
    const response = NextResponse.json({ message: "Logged out successfully" });
    clearRefreshCookie(response);
    return response;
  }

  if (path === "forgot-password") {
    const body = (await request.json().catch(() => null)) as { email?: string } | null;
    if (!body?.email) {
      return NextResponse.json({ error: "email is required" }, { status: 400 });
    }
    const user = store.users.find((u) => u.Email.toLowerCase() === body.email!.toLowerCase());
    if (!user) {
      return NextResponse.json({
        message: "If that email is in our database, we will send a password reset link.",
      });
    }
    const token = crypto.randomUUID();
    store.passwordResetTokens.push({
      userId: user.ID,
      token,
      expiresAt: Date.now() + 30 * 60 * 1000,
    });
    return NextResponse.json({
      message: "If that email is in our database, we will send a password reset link.",
      token,
    });
  }

  if (path === "reset-password") {
    const body = (await request.json().catch(() => null)) as {
      token?: string;
      password?: string;
    } | null;
    if (!body?.token || !body?.password || body.password.length < 6) {
      return NextResponse.json({ error: "token and password (min 6 chars) are required" }, { status: 400 });
    }
    const resetEntry = store.passwordResetTokens.find(
      (t) => t.token === body.token && t.expiresAt > Date.now()
    );
    if (!resetEntry) {
      return NextResponse.json({ error: "invalid or expired reset token" }, { status: 400 });
    }
    const user = store.users.find((u) => u.ID === resetEntry.userId);
    if (!user) {
      return NextResponse.json({ error: "invalid or expired reset token" }, { status: 400 });
    }
    user.PasswordHash = hashPassword(body.password);
    user.UpdatedAt = new Date().toISOString();
    store.passwordResetTokens = store.passwordResetTokens.filter((t) => t.userId !== user.ID);
    store.refreshTokens = store.refreshTokens.filter((t) => t.userId !== user.ID);
    return NextResponse.json({ message: "Password reset successfully. You can now log in." });
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
