import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/_lib/mock-backend/auth";
import {
  getStore,
  hashPassword,
  serializeDeveloper,
  verifyPassword,
  type MockProject,
  type MockUser,
} from "@/_lib/mock-backend/store";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string[] }> };

function buildProfileResponse(user: MockUser) {
  const store = getStore();
  const agency = user.AgencyID ? store.agencies.find((a) => a.ID === user.AgencyID) ?? null : null;
  return {
    user: {
      id: user.ID,
      full_name: user.FullName,
      email: user.Email,
      phone: user.Phone,
      profile_image: user.ProfileImage,
      biography: user.Biography,
      role: user.Role,
      profile_theme: user.ProfileTheme || "slate-teal",
      is_active: user.IsActive,
      last_login: user.LastLogin,
    },
    agency: agency
      ? {
          id: agency.ID,
          agency_name: agency.AgencyName,
          agency_slug: agency.AgencySlug,
          owner_name: agency.OwnerName,
          contact: agency.Contact,
          email: agency.Email,
          description: agency.Description,
          website: agency.Website,
          location: agency.Location,
          profile_image: agency.ProfileImage,
          status: agency.Status,
          subscription_plan: agency.SubscriptionPlan,
          subscription_status: agency.SubscriptionStatus,
        }
      : null,
  };
}

function buildProjectRequestDTO(reqId: number) {
  const store = getStore();
  const pr = store.projectRequests.find((r) => r.id === reqId);
  if (!pr) return null;
  const client = store.users.find((u) => u.ID === pr.clientId);
  return {
    id: pr.id,
    clientId: pr.clientId,
    clientName: client?.FullName || "Unknown Client",
    clientEmail: client?.Email || "",
    clientPhone: client?.Phone || "",
    clientImage: client?.ProfileImage || "",
    title: pr.title,
    description: pr.description,
    category: pr.category,
    budgetMin: pr.budgetMin ?? undefined,
    budgetMax: pr.budgetMax ?? undefined,
    deadline: pr.deadline ?? undefined,
    attachmentUrl: pr.attachmentUrl || undefined,
    status: pr.status,
    createdAt: pr.createdAt,
    updatedAt: pr.updatedAt,
  };
}

function requireAdmin(request: NextRequest) {
  const user = getAuthUser(request);
  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (user.Role !== "ADMIN") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { user };
}

async function fileToDataUrl(formData: FormData, field: string): Promise<string | null> {
  const entry = formData.get(field);
  if (!(entry instanceof File)) return null;
  const buf = Buffer.from(await entry.arrayBuffer());
  const mime = entry.type || "image/png";
  return `data:${mime};base64,${buf.toString("base64")}`;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const auth = requireAdmin(request);
  if (auth.error) return auth.error;
  const user = auth.user;
  const store = getStore();
  const { slug } = await context.params;

  if (slug.length === 1 && slug[0] === "profile") {
    return NextResponse.json(buildProfileResponse(user));
  }

  if (slug.length === 1 && slug[0] === "subscription") {
    if (!user.AgencyID) {
      return NextResponse.json({ error: "User is not associated with an agency" }, { status: 400 });
    }
    const sub = store.subscriptions.find((s) => s.AgencyID === user.AgencyID);
    if (!sub) {
      return NextResponse.json({ message: "Agency does not have an active subscription" }, { status: 404 });
    }
    const daysRemaining = Math.max(
      0,
      Math.ceil((new Date(sub.EndDate).getTime() - Date.now()) / (24 * 60 * 60 * 1000))
    );
    const payments = store.payments
      .filter((p) => p.AgencyID === user.AgencyID)
      .sort((a, b) => (a.CreatedAt < b.CreatedAt ? 1 : -1))
      .map((p) => ({
        id: p.ID,
        amount: p.Amount,
        status: p.Status,
        payment_date: p.PaymentDate,
        created_at: p.CreatedAt,
      }));
    const latestPayment = payments[0] ?? null;

    return NextResponse.json({
      subscription: {
        id: sub.ID,
        plan: sub.Plan,
        price: sub.Price,
        status: sub.Status,
        start_date: sub.StartDate,
        end_date: sub.EndDate,
        days_remaining: daysRemaining,
      },
      billing: latestPayment
        ? {
            amount: latestPayment.amount,
            status: latestPayment.status,
            payment_date: latestPayment.payment_date,
          }
        : null,
      payments,
    });
  }

  if (slug[0] === "developers") {
    if (!user.AgencyID) {
      return NextResponse.json({ error: "Agency not found" }, { status: 400 });
    }
    if (slug.length === 1) {
      const devs = store.users
        .filter((u) => u.AgencyID === user.AgencyID && u.Role === "DEVELOPER")
        .map(serializeDeveloper);
      return NextResponse.json(devs);
    }
    if (slug.length === 2) {
      const id = Number(slug[1]);
      if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json({ error: "Invalid developer ID" }, { status: 400 });
      }
      const dev = store.users.find(
        (u) => u.ID === id && u.AgencyID === user.AgencyID && u.Role === "DEVELOPER"
      );
      if (!dev) {
        return NextResponse.json({ error: "Developer not found" }, { status: 404 });
      }
      return NextResponse.json(serializeDeveloper(dev));
    }
  }

  if (slug[0] === "project-requests") {
    if (!user.AgencyID) {
      return NextResponse.json({ error: "Agency not found" }, { status: 401 });
    }
    if (slug.length === 2 && slug[1] === "count") {
      const count = store.projectRequests.filter(
        (r) => r.agencyId === user.AgencyID && r.status === "PENDING"
      ).length;
      return NextResponse.json({ count });
    }
    if (slug.length === 1) {
      const list = store.projectRequests
        .filter((r) => r.agencyId === user.AgencyID)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .map((r) => buildProjectRequestDTO(r.id))
        .filter(Boolean);
      return NextResponse.json({ data: list });
    }
    if (slug.length === 2) {
      const id = Number(slug[1]);
      if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json({ error: "Invalid project request ID" }, { status: 400 });
      }
      const pr = store.projectRequests.find((r) => r.id === id && r.agencyId === user.AgencyID);
      if (!pr) {
        return NextResponse.json({ error: "Project request not found" }, { status: 404 });
      }
      return NextResponse.json({ data: buildProjectRequestDTO(pr.id) });
    }
  }

  if (slug[0] === "projects") {
    if (!user.AgencyID) {
      return NextResponse.json({ error: "Agency not found" }, { status: 401 });
    }
    if (slug.length === 1) {
      const data = store.projects
        .filter((p) => p.agencyId === user.AgencyID)
        .map((p) => ({
          id: p.id,
          agencyId: p.agencyId,
          projectRequestId: p.projectRequestId,
          clientId: p.clientId,
          title: p.title,
          description: p.description,
          budget: p.budget,
          progress: p.progress,
          currentPhase: p.currentPhase,
          startDate: p.startDate,
          endDate: p.endDate,
          status: p.status,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
        }));
      return NextResponse.json({ data });
    }
    if (slug.length === 2) {
      const id = Number(slug[1]);
      const p = store.projects.find((item) => item.id === id && item.agencyId === user.AgencyID);
      if (!p) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
      }
      return NextResponse.json({
        id: p.id,
        agencyId: p.agencyId,
        projectRequestId: p.projectRequestId,
        clientId: p.clientId,
        title: p.title,
        description: p.description,
        budget: p.budget,
        progress: p.progress,
        currentPhase: p.currentPhase,
        startDate: p.startDate,
        endDate: p.endDate,
        status: p.status,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      });
    }
    if (slug.length === 3 && slug[2] === "developers") {
      const id = Number(slug[1]);
      const p = store.projects.find((item) => item.id === id && item.agencyId === user.AgencyID);
      if (!p) {
        return NextResponse.json({ message: "project not found" }, { status: 404 });
      }
      const developers = p.developerIds
        .map((devId) => store.users.find((u) => u.ID === devId))
        .filter((u): u is MockUser => Boolean(u))
        .map((d) => ({
          id: d.ID,
          fullName: d.FullName,
          email: d.Email,
          phone: d.Phone,
          profileImage: d.ProfileImage,
          biography: d.Biography,
          isActive: d.IsActive,
        }));
      return NextResponse.json({ data: developers });
    }
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const auth = requireAdmin(request);
  if (auth.error) return auth.error;
  const user = auth.user;
  const store = getStore();
  const { slug } = await context.params;

  if (slug.length === 1 && slug[0] === "developers") {
    if (!user.AgencyID) {
      return NextResponse.json({ error: "Agency not found" }, { status: 400 });
    }
    const body = (await request.json().catch(() => null)) as {
      full_name?: string;
      email?: string;
      phone?: string;
      password?: string;
      biography?: string;
    } | null;

    if (!body?.full_name || !body?.email || !body?.phone || !body?.password || body.password.length < 8) {
      return NextResponse.json({ error: "full_name, email, phone, and password (min 8 chars) are required" }, { status: 400 });
    }
    if (store.users.some((u) => u.Email.toLowerCase() === body.email!.toLowerCase())) {
      return NextResponse.json({ error: "email already in use" }, { status: 409 });
    }

    const now = new Date().toISOString();
    const dev: MockUser = {
      ID: store.nextUserId++,
      AgencyID: user.AgencyID,
      FullName: body.full_name,
      Email: body.email,
      PasswordHash: hashPassword(body.password),
      Role: "DEVELOPER",
      Phone: body.phone,
      ProfileImage: "",
      Biography: body.biography || "",
      ProfileTheme: "slate-teal",
      IsActive: true,
      LastLogin: null,
      CreatedAt: now,
      UpdatedAt: now,
    };
    store.users.push(dev);
    return NextResponse.json(serializeDeveloper(dev), { status: 201 });
  }

  if (slug.length === 3 && slug[0] === "projects" && slug[2] === "developers") {
    if (!user.AgencyID) {
      return NextResponse.json({ message: "unauthorized" }, { status: 401 });
    }
    const projectId = Number(slug[1]);
    const project = store.projects.find((p) => p.id === projectId && p.agencyId === user.AgencyID);
    if (!project) {
      return NextResponse.json({ message: "project not found" }, { status: 404 });
    }
    const body = (await request.json().catch(() => null)) as { developerId?: number } | null;
    if (!body?.developerId) {
      return NextResponse.json({ message: "invalid request body" }, { status: 400 });
    }
    const dev = store.users.find(
      (u) => u.ID === body.developerId && u.AgencyID === user.AgencyID && u.Role === "DEVELOPER"
    );
    if (!dev) {
      return NextResponse.json({ message: "developer not found" }, { status: 404 });
    }
    if (project.developerIds.includes(dev.ID)) {
      return NextResponse.json({ message: "developer is already assigned to this project" }, { status: 409 });
    }
    project.developerIds.push(dev.ID);
    project.updatedAt = new Date().toISOString();
    return NextResponse.json({ message: "developer assigned successfully" }, { status: 201 });
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = requireAdmin(request);
  if (auth.error) return auth.error;
  const user = auth.user;
  const store = getStore();
  const { slug } = await context.params;

  if (slug[0] === "profile") {
    if (slug.length === 1) {
      const body = (await request.json().catch(() => null)) as Record<string, string> | null;
      if (!body) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
      if (!body.full_name?.trim()) {
        return NextResponse.json({ error: "full name is required" }, { status: 400 });
      }
      if (!body.email?.trim()) {
        return NextResponse.json({ error: "email is required" }, { status: 400 });
      }
      const emailTaken = store.users.some(
        (u) => u.ID !== user.ID && u.Email.toLowerCase() === body.email.toLowerCase()
      );
      if (emailTaken) {
        return NextResponse.json({ error: "email already in use" }, { status: 409 });
      }
      user.FullName = body.full_name;
      user.Email = body.email;
      user.Phone = body.phone ?? user.Phone;
      user.Biography = body.biography ?? user.Biography;
      user.ProfileTheme = body.profile_theme ?? user.ProfileTheme;
      user.UpdatedAt = new Date().toISOString();

      if (user.AgencyID) {
        const agency = store.agencies.find((a) => a.ID === user.AgencyID);
        if (agency) {
          if (body.agency_slug) {
            const slugTaken = store.agencies.some(
              (a) => a.ID !== agency.ID && a.AgencySlug === body.agency_slug
            );
            if (slugTaken) {
              return NextResponse.json({ error: "agency slug already in use" }, { status: 409 });
            }
          }
          agency.AgencyName = body.agency_name ?? agency.AgencyName;
          agency.AgencySlug = body.agency_slug ?? agency.AgencySlug;
          agency.OwnerName = user.FullName;
          agency.Contact = body.contact ?? agency.Contact;
          agency.Email = body.agency_email ?? agency.Email;
          agency.Description = body.description ?? agency.Description;
          agency.Website = body.website ?? agency.Website;
          agency.Location = body.location ?? agency.Location;
          agency.UpdatedAt = new Date().toISOString();
        }
      }

      return NextResponse.json({
        message: "Profile updated successfully",
        profile: buildProfileResponse(user),
      });
    }

    if (slug.length === 2 && slug[1] === "password") {
      const body = (await request.json().catch(() => null)) as {
        current_password?: string;
        new_password?: string;
        confirm_password?: string;
      } | null;
      if (!body?.current_password || !body?.new_password || !body?.confirm_password) {
        return NextResponse.json({ error: "All password fields are required" }, { status: 400 });
      }
      if (!verifyPassword(body.current_password, user.PasswordHash)) {
        return NextResponse.json({ error: "current password is incorrect" }, { status: 400 });
      }
      if (body.new_password.length < 6) {
        return NextResponse.json({ error: "new password must be at least 6 characters" }, { status: 400 });
      }
      if (body.new_password !== body.confirm_password) {
        return NextResponse.json({ error: "password confirmation does not match" }, { status: 400 });
      }
      user.PasswordHash = hashPassword(body.new_password);
      user.UpdatedAt = new Date().toISOString();
      return NextResponse.json({ message: "Password changed successfully" });
    }

    if (slug.length === 2 && slug[1] === "image") {
      const formData = await request.formData().catch(() => null);
      if (!formData) {
        return NextResponse.json({ error: "profile image is required" }, { status: 400 });
      }
      const dataUrl = await fileToDataUrl(formData, "profile_image");
      if (!dataUrl) {
        return NextResponse.json({ error: "profile image is required" }, { status: 400 });
      }
      user.ProfileImage = dataUrl;
      user.UpdatedAt = new Date().toISOString();
      return NextResponse.json({
        message: "Profile image updated successfully",
        profile_image: dataUrl,
      });
    }

    if (slug.length === 2 && slug[1] === "agency-image") {
      const formData = await request.formData().catch(() => null);
      if (!formData) {
        return NextResponse.json({ error: "agency image is required" }, { status: 400 });
      }
      const dataUrl = await fileToDataUrl(formData, "profile_image");
      if (!dataUrl) {
        return NextResponse.json({ error: "agency image is required" }, { status: 400 });
      }
      const agency = user.AgencyID ? store.agencies.find((a) => a.ID === user.AgencyID) : null;
      if (agency) {
        agency.ProfileImage = dataUrl;
        agency.UpdatedAt = new Date().toISOString();
      }
      return NextResponse.json({
        message: "Agency image updated successfully",
        profile_image: dataUrl,
      });
    }
  }

  if (slug.length === 2 && slug[0] === "developers") {
    if (!user.AgencyID) {
      return NextResponse.json({ error: "Agency not found" }, { status: 400 });
    }
    const id = Number(slug[1]);
    const dev = store.users.find(
      (u) => u.ID === id && u.AgencyID === user.AgencyID && u.Role === "DEVELOPER"
    );
    if (!dev) {
      return NextResponse.json({ error: "developer not found" }, { status: 404 });
    }
    const body = (await request.json().catch(() => null)) as {
      full_name?: string;
      email?: string;
      phone?: string;
      biography?: string;
      is_active?: boolean;
    } | null;
    if (!body?.full_name || !body?.email || !body?.phone) {
      return NextResponse.json({ error: "full_name, email, and phone are required" }, { status: 400 });
    }
    const emailTaken = store.users.some(
      (u) => u.ID !== dev.ID && u.Email.toLowerCase() === body.email!.toLowerCase()
    );
    if (emailTaken) {
      return NextResponse.json({ error: "email already in use" }, { status: 409 });
    }
    dev.FullName = body.full_name;
    dev.Email = body.email;
    dev.Phone = body.phone;
    dev.Biography = body.biography ?? dev.Biography;
    if (typeof body.is_active === "boolean") {
      dev.IsActive = body.is_active;
    }
    dev.UpdatedAt = new Date().toISOString();
    return NextResponse.json(serializeDeveloper(dev));
  }

  if (slug.length === 3 && slug[0] === "project-requests") {
    if (!user.AgencyID) {
      return NextResponse.json({ error: "Agency not found" }, { status: 401 });
    }
    const id = Number(slug[1]);
    const action = slug[2];
    const pr = store.projectRequests.find((r) => r.id === id && r.agencyId === user.AgencyID);
    if (!pr) {
      return NextResponse.json({ error: "project request not found" }, { status: 404 });
    }
    if (pr.status !== "PENDING") {
      return NextResponse.json({ error: "project request already processed" }, { status: 400 });
    }
    const now = new Date().toISOString();
    if (action === "approve") {
      pr.status = "APPROVED";
      pr.updatedAt = now;
      const newProject: MockProject = {
        id: store.nextProjectId++,
        agencyId: pr.agencyId,
        projectRequestId: pr.id,
        clientId: pr.clientId,
        title: pr.title,
        description: pr.description,
        budget: pr.budgetMax ?? pr.budgetMin ?? null,
        progress: 0,
        currentPhase: "Planning",
        startDate: now,
        endDate: pr.deadline,
        status: "IN_PROGRESS",
        developerIds: [],
        createdAt: now,
        updatedAt: now,
      };
      store.projects.push(newProject);
      return NextResponse.json({ message: "Project request approved successfully" });
    }
    if (action === "reject") {
      pr.status = "REJECTED";
      pr.updatedAt = now;
      return NextResponse.json({ message: "Project request rejected successfully" });
    }
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const auth = requireAdmin(request);
  if (auth.error) return auth.error;
  const user = auth.user;
  const store = getStore();
  const { slug } = await context.params;

  if (slug.length === 1 && slug[0] === "profile") {
    store.users = store.users.filter((u) => u.ID !== user.ID);
    store.refreshTokens = store.refreshTokens.filter((t) => t.userId !== user.ID);
    return NextResponse.json({ message: "Account deleted successfully" });
  }

  if (slug.length === 2 && slug[0] === "developers") {
    if (!user.AgencyID) {
      return NextResponse.json({ error: "Agency not found" }, { status: 400 });
    }
    const id = Number(slug[1]);
    const idx = store.users.findIndex(
      (u) => u.ID === id && u.AgencyID === user.AgencyID && u.Role === "DEVELOPER"
    );
    if (idx === -1) {
      return NextResponse.json({ error: "Developer not found" }, { status: 404 });
    }
    store.users.splice(idx, 1);
    store.projects.forEach((p) => {
      p.developerIds = p.developerIds.filter((devId) => devId !== id);
    });
    return NextResponse.json({ message: "Developer deleted successfully" });
  }

  if (slug.length === 4 && slug[0] === "projects" && slug[2] === "developers") {
    if (!user.AgencyID) {
      return NextResponse.json({ message: "unauthorized" }, { status: 401 });
    }
    const projectId = Number(slug[1]);
    const developerId = Number(slug[3]);
    const project = store.projects.find((p) => p.id === projectId && p.agencyId === user.AgencyID);
    if (!project) {
      return NextResponse.json({ message: "project not found" }, { status: 404 });
    }
    project.developerIds = project.developerIds.filter((id) => id !== developerId);
    project.updatedAt = new Date().toISOString();
    return NextResponse.json({ message: "developer removed successfully" });
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
