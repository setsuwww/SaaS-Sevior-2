import { NextRequest, NextResponse } from "next/server";
import {
  extractSessionClaims,
  getV1Store,
} from "@/_lib/mock-backend/v1-auth-store";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string[] }> };

export async function GET(request: NextRequest, context: RouteContext) {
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

  if (claims.role !== "agency_owner") {
    return NextResponse.json(
      {
        success: false,
        message: "You do not have permission to access this resource",
        data: null,
        error_code: "FORBIDDEN",
      },
      { status: 403 }
    );
  }

  if (!claims.agency_id) {
    return NextResponse.json(
      {
        success: false,
        message: "Tenant agency context is required",
        data: null,
        error_code: "TENANT_REQUIRED",
      },
      { status: 403 }
    );
  }

  const queryAgencyId = request.nextUrl.searchParams.get("agency_id")?.trim();
  if (queryAgencyId && queryAgencyId !== claims.agency_id) {
    return NextResponse.json(
      {
        success: false,
        message: "Cross-tenant access is forbidden",
        data: null,
        error_code: "TENANT_ISOLATION_VIOLATION",
      },
      { status: 403 }
    );
  }

  const { slug } = await context.params;
  const store = getV1Store();

  if (slug.length === 1 && slug[0] === "projects") {
    const projects = store.projects.filter((p) => p.agency_id === claims.agency_id);
    return NextResponse.json({
      success: true,
      message: "Agency projects retrieved",
      data: projects,
    });
  }

  if (slug.length === 2 && slug[0] === "projects") {
    const project = store.projects.find((p) => p.id === slug[1]);
    if (!project) {
      return NextResponse.json(
        {
          success: false,
          message: "Project not found",
          data: null,
          error_code: "NOT_FOUND",
        },
        { status: 404 }
      );
    }
    if (project.agency_id !== claims.agency_id) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot access resources belonging to another agency",
          data: null,
          error_code: "TENANT_ISOLATION_VIOLATION",
        },
        { status: 403 }
      );
    }
    return NextResponse.json({
      success: true,
      message: "Project retrieved",
      data: project,
    });
  }

  return NextResponse.json(
    { success: false, message: "Not found", data: null, error_code: "NOT_FOUND" },
    { status: 404 }
  );
}
