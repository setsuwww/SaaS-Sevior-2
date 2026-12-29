import crypto from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { getStore, type MockRole, type MockUser } from "./store";

declare global {
  var __seviorJwtSecret: string | undefined;
}

function getSecret(): string {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0) {
    return process.env.JWT_SECRET;
  }
  if (!globalThis.__seviorJwtSecret) {
    globalThis.__seviorJwtSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalThis.__seviorJwtSecret;
}

export interface TokenClaims {
  user_id: number;
  role: MockRole;
  type: "access" | "refresh";
  exp: number;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64").toString("utf8");
}

function signToken(claims: TokenClaims): string {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(JSON.stringify(claims));
  const signature = base64UrlEncode(
    crypto.createHmac("sha256", getSecret()).update(`${header}.${payload}`).digest()
  );
  return `${header}.${payload}.${signature}`;
}

export function generateAccessToken(userId: number, role: MockRole): string {
  return signToken({
    user_id: userId,
    role,
    type: "access",
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 2, // 2 hours
  });
}

export function generateRefreshToken(userId: number, role: MockRole): string {
  return signToken({
    user_id: userId,
    role,
    type: "refresh",
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7 days
  });
}

export function parseToken(token: string): TokenClaims | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  const expected = base64UrlEncode(
    crypto.createHmac("sha256", getSecret()).update(`${header}.${payload}`).digest()
  );
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const claims = JSON.parse(base64UrlDecode(payload)) as TokenClaims;
    if (!claims.exp || claims.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

export function setRefreshCookie(
  response: NextResponse,
  request: NextRequest,
  token: string,
  persistent: boolean
) {
  const proto = request.headers.get("x-forwarded-proto") || "";
  const isSecure = proto === "https" || request.url.startsWith("https://");
  response.cookies.set("refresh_token", token, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: isSecure,
    ...(persistent ? { maxAge: 60 * 60 * 24 * 7 } : {}),
  });
}

export function clearRefreshCookie(response: NextResponse) {
  response.cookies.set("refresh_token", "", {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    maxAge: 0,
  });
}

export function getAuthUser(request: NextRequest): MockUser | null {
  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) return null;
  const claims = parseToken(token);
  if (!claims || claims.type !== "access") return null;
  const store = getStore();
  const user = store.users.find((u) => u.ID === claims.user_id);
  if (!user || !user.IsActive) return null;
  return user;
}
