import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/_lib/mock-backend/auth";
import { getStore, type MockProjectRequest } from "@/_lib/mock-backend/store";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string[] }> };

function requireClient(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (user.Role !== "CLIENT") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { user };
}

export async function GET(request: NextRequest, context: RouteContext) {
  const auth = requireClient(request);
  if (auth.error) return auth.error;
  const user = auth.user;
  const store = getStore();
  const { slug } = await context.params;

  if (slug.length === 1 && slug[0] === "agencies") {
    const page = Math.max(1, Number(request.nextUrl.searchParams.get("page") || "1") || 1);
    const limit = Math.min(50, Math.max(1, Number(request.nextUrl.searchParams.get("limit") || "6") || 6));
    const activeAgencies = store.agencies.filter((a) => a.Status === "ACTIVE");
    const total = activeAgencies.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const slice = activeAgencies.slice((page - 1) * limit, page * limit);

    return NextResponse.json({
      agencies: slice,
      data: slice.map((a) => ({
        id: a.ID,
        agencyName: a.AgencyName,
        agencySlug: a.AgencySlug,
        description: a.Description,
        location: a.Location,
        profileImage: a.ProfileImage,
        subscriptionPlan: a.SubscriptionPlan,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
      },
    });
  }

  if (slug.length === 1 && slug[0] === "project-requests") {
    const view = request.nextUrl.searchParams.get("view") || "pending";
    if (view !== "pending" && view !== "history") {
      return NextResponse.json({ error: "invalid project request view" }, { status: 400 });
    }
    const list = store.projectRequests
      .filter((r) => {
        if (r.clientId !== user.ID) return false;
        return view === "pending" ? r.status === "PENDING" : r.status !== "PENDING";
      })
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .map((r) => ({
        id: r.id,
        agencyId: r.agencyId,
        clientId: r.clientId,
        title: r.title,
        description: r.description,
        category: r.category,
        budgetMin: r.budgetMin ?? undefined,
        budgetMax: r.budgetMax ?? undefined,
        deadline: r.deadline,
        attachmentUrl: r.attachmentUrl || undefined,
        status: r.status,
        createdAt: r.createdAt,
      }));
    return NextResponse.json({ data: list });
  }

  if (slug.length === 1 && slug[0] === "projects") {
    const list = store.projects
      .filter((p) => p.clientId === user.ID)
      .map((p) => ({
        id: p.id,
        projectRequestId: p.projectRequestId ?? undefined,
        agencyId: p.agencyId,
        clientId: p.clientId ?? 0,
        title: p.title,
        description: p.description,
        budget: p.budget ?? undefined,
        progress: p.progress ?? undefined,
        currentPhase: p.currentPhase,
        startDate: p.startDate ? p.startDate.slice(0, 10) : undefined,
        endDate: p.endDate ? p.endDate.slice(0, 10) : undefined,
        status: p.status,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      }));
    return NextResponse.json({ data: list });
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const auth = requireClient(request);
  if (auth.error) return auth.error;
  const user = auth.user;
  const store = getStore();
  const { slug } = await context.params;

  if (slug.length === 1 && slug[0] === "project-requests") {
    const body = (await request.json().catch(() => null)) as {
      agencyId?: number;
      title?: string;
      description?: string;
      category?: string;
      budgetMin?: number;
      budgetMax?: number;
      deadline?: string;
      attachmentUrl?: string;
    } | null;

    if (!body?.agencyId || !body?.title || body.title.length < 3 || !body?.description) {
      return NextResponse.json({ error: "agencyId, title (min 3 chars), and description are required" }, { status: 400 });
    }
    const agency = store.agencies.find((a) => a.ID === body.agencyId);
    if (!agency) {
      return NextResponse.json({ error: "agency not found" }, { status: 404 });
    }
    if (
      typeof body.budgetMin === "number" &&
      typeof body.budgetMax === "number" &&
      body.budgetMin > body.budgetMax
    ) {
      return NextResponse.json(
        { error: "minimum budget cannot be greater than maximum budget" },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const pr: MockProjectRequest = {
      id: store.nextRequestId++,
      agencyId: agency.ID,
      clientId: user.ID,
      title: body.title,
      description: body.description,
      category: body.category || "General",
      budgetMin: typeof body.budgetMin === "number" ? body.budgetMin : null,
      budgetMax: typeof body.budgetMax === "number" ? body.budgetMax : null,
      deadline: body.deadline || null,
      attachmentUrl: body.attachmentUrl || "",
      status: "PENDING",
      createdAt: now,
      updatedAt: now,
    };
    store.projectRequests.push(pr);

    return NextResponse.json(
      {
        message: "Project request created successfully",
        data: {
          id: pr.id,
          agencyId: pr.agencyId,
          clientId: pr.clientId,
          title: pr.title,
          description: pr.description,
          category: pr.category,
          budgetMin: pr.budgetMin ?? undefined,
          budgetMax: pr.budgetMax ?? undefined,
          deadline: pr.deadline,
          attachmentUrl: pr.attachmentUrl || undefined,
          status: pr.status,
          createdAt: pr.createdAt,
        },
      },
      { status: 201 }
    );
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
