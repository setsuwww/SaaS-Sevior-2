import crypto from "node:crypto";

export type MockRole = "SUPER_ADMIN" | "ADMIN" | "DEVELOPER" | "CLIENT";
export type SubscriptionPlan = "FREE" | "PRO" | "EXECUTIVE";

export interface MockAgency {
  ID: number;
  AgencyName: string;
  AgencySlug: string;
  OwnerName: string;
  Contact: string;
  Email: string;
  Description: string;
  Website: string;
  Location: string;
  ProfileImage: string;
  Status: string;
  SubscriptionPlan: SubscriptionPlan;
  SubscriptionStatus: string;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface MockUser {
  ID: number;
  AgencyID: number | null;
  FullName: string;
  Email: string;
  PasswordHash: string;
  Role: MockRole;
  Phone: string;
  ProfileImage: string;
  Biography: string;
  ProfileTheme: string;
  IsActive: boolean;
  LastLogin: string | null;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface MockSubscription {
  ID: number;
  AgencyID: number;
  Plan: SubscriptionPlan;
  Price: number;
  Status: string;
  StartDate: string;
  EndDate: string;
}

export interface MockPayment {
  ID: number;
  AgencyID: number;
  SubscriptionID: number;
  Amount: number;
  Status: string;
  PaymentDate: string | null;
  CreatedAt: string;
}

export interface MockProjectRequest {
  id: number;
  agencyId: number;
  clientId: number;
  title: string;
  description: string;
  category: string;
  budgetMin: number | null;
  budgetMax: number | null;
  deadline: string | null;
  attachmentUrl: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  updatedAt: string;
}

export interface MockProject {
  id: number;
  agencyId: number;
  projectRequestId: number | null;
  clientId: number | null;
  title: string;
  description: string;
  budget: number | null;
  progress: number | null;
  currentPhase: string;
  startDate: string | null;
  endDate: string | null;
  status: string;
  developerIds: number[];
  createdAt: string;
  updatedAt: string;
}

export interface MockRefreshToken {
  userId: number;
  token: string;
  expiresAt: number;
}

export interface MockPasswordResetToken {
  userId: number;
  token: string;
  expiresAt: number;
}

export interface MockStore {
  nextUserId: number;
  nextAgencyId: number;
  nextSubscriptionId: number;
  nextPaymentId: number;
  nextRequestId: number;
  nextProjectId: number;
  users: MockUser[];
  agencies: MockAgency[];
  subscriptions: MockSubscription[];
  payments: MockPayment[];
  projectRequests: MockProjectRequest[];
  projects: MockProject[];
  refreshTokens: MockRefreshToken[];
  passwordResetTokens: MockPasswordResetToken[];
}

declare global {
  var __seviorMockStore: MockStore | undefined;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export function getSubscriptionPrice(plan: string): number | null {
  switch (plan) {
    case "FREE":
      return 0;
    case "PRO":
      return 49;
    case "EXECUTIVE":
      return 199;
    default:
      return null;
  }
}

export function serializeUser(user: MockUser) {
  return {
    ID: user.ID,
    AgencyID: user.AgencyID ?? undefined,
    FullName: user.FullName,
    Email: user.Email,
    Role: user.Role,
    Phone: user.Phone,
    ProfileImage: user.ProfileImage,
    Biography: user.Biography,
    ProfileTheme: user.ProfileTheme,
    IsActive: user.IsActive,
    LastLogin: user.LastLogin ?? undefined,
    CreatedAt: user.CreatedAt,
    UpdatedAt: user.UpdatedAt,
  };
}

export function serializeDeveloper(user: MockUser) {
  return {
    ID: user.ID,
    AgencyID: user.AgencyID,
    FullName: user.FullName,
    Email: user.Email,
    Phone: user.Phone,
    ProfileImage: user.ProfileImage,
    Biography: user.Biography,
    ProfileTheme: user.ProfileTheme,
    Role: "DEVELOPER" as const,
    IsActive: user.IsActive,
    LastLogin: user.LastLogin,
    CreatedAt: user.CreatedAt,
    UpdatedAt: user.UpdatedAt,
  };
}

function createInitialStore(): MockStore {
  const now = new Date();
  const isoNow = now.toISOString();
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const nextMonth = new Date(now.getTime() + 24 * 24 * 60 * 60 * 1000).toISOString();
  const twoMonthsAhead = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString();
  const seededHash = hashPassword("password123");

  const agencies: MockAgency[] = [
    {
      ID: 1,
      AgencyName: "Sevior Digital Agency",
      AgencySlug: "sevior-digital",
      OwnerName: "Admin",
      Contact: "+6281234567890",
      Email: "admin@example.com",
      Description:
        "Full-cycle software delivery studio specializing in scalable SaaS platforms, modern web apps, and cloud architecture.",
      Website: "https://sevior.example.com",
      Location: "Jakarta, Indonesia",
      ProfileImage: "/uploads/agencies/agency_11_657b6b0b-f88d-48df-a2e2-fae56e56b528.png",
      Status: "ACTIVE",
      SubscriptionPlan: "PRO",
      SubscriptionStatus: "ACTIVE",
      CreatedAt: monthAgo,
      UpdatedAt: isoNow,
    },
    {
      ID: 2,
      AgencyName: "Northstar Product Labs",
      AgencySlug: "northstar-labs",
      OwnerName: "Maya Lin",
      Contact: "+6281987654321",
      Email: "hello@northstar.example.com",
      Description:
        "Design-led engineering agency helping startups ship fintech, mobile, and analytics products quickly.",
      Website: "https://northstar.example.com",
      Location: "Singapore",
      ProfileImage: "",
      Status: "ACTIVE",
      SubscriptionPlan: "EXECUTIVE",
      SubscriptionStatus: "ACTIVE",
      CreatedAt: monthAgo,
      UpdatedAt: isoNow,
    },
  ];

  const users: MockUser[] = [
    {
      ID: 1,
      AgencyID: null,
      FullName: "Super Admin",
      Email: "superadmin@example.com",
      PasswordHash: seededHash,
      Role: "SUPER_ADMIN",
      Phone: "+6280000000",
      ProfileImage: "",
      Biography: "Platform administrator.",
      ProfileTheme: "slate-teal",
      IsActive: true,
      LastLogin: isoNow,
      CreatedAt: monthAgo,
      UpdatedAt: isoNow,
    },
    {
      ID: 2,
      AgencyID: 1,
      FullName: "Admin",
      Email: "admin@example.com",
      PasswordHash: seededHash,
      Role: "ADMIN",
      Phone: "+6281234567890",
      ProfileImage: "/uploads/users/user_29_7913d210-48c6-4421-81b3-b62ca766705b.jpg",
      Biography: "Managing delivery pipelines and engineering squads at Sevior Digital Agency.",
      ProfileTheme: "slate-teal",
      IsActive: true,
      LastLogin: isoNow,
      CreatedAt: monthAgo,
      UpdatedAt: isoNow,
    },
    {
      ID: 3,
      AgencyID: 1,
      FullName: "Developer",
      Email: "developer@example.com",
      PasswordHash: seededHash,
      Role: "DEVELOPER",
      Phone: "+6280000001",
      ProfileImage: "/uploads/users/user_29_b8c702dc-b057-48c9-aae7-4ac22c4662d5.png",
      Biography: "Full-stack TypeScript and Go engineer focused on reliability and clean APIs.",
      ProfileTheme: "slate-teal",
      IsActive: true,
      LastLogin: tenDaysAgo,
      CreatedAt: monthAgo,
      UpdatedAt: isoNow,
    },
    {
      ID: 4,
      AgencyID: null,
      FullName: "Client",
      Email: "client@example.com",
      PasswordHash: seededHash,
      Role: "CLIENT",
      Phone: "+6280000002",
      ProfileImage: "/uploads/users/user_32_c1575588-53a5-4177-8826-35c02cbc9123.png",
      Biography: "Product owner collaborating with partner agencies.",
      ProfileTheme: "slate-teal",
      IsActive: true,
      LastLogin: isoNow,
      CreatedAt: monthAgo,
      UpdatedAt: isoNow,
    },
    {
      ID: 5,
      AgencyID: 1,
      FullName: "Raka Pratama",
      Email: "raka.dev@example.com",
      PasswordHash: seededHash,
      Role: "DEVELOPER",
      Phone: "+6281122334455",
      ProfileImage: "/uploads/users/user_29_d3d069d8-6380-4ae7-8810-cd310772b272.jpg",
      Biography: "Frontend specialist experienced in React, Next.js, and design systems.",
      ProfileTheme: "slate-blue",
      IsActive: true,
      LastLogin: tenDaysAgo,
      CreatedAt: monthAgo,
      UpdatedAt: isoNow,
    },
  ];

  const subscriptions: MockSubscription[] = [
    {
      ID: 1,
      AgencyID: 1,
      Plan: "PRO",
      Price: 49,
      Status: "ACTIVE",
      StartDate: monthAgo,
      EndDate: nextMonth,
    },
    {
      ID: 2,
      AgencyID: 2,
      Plan: "EXECUTIVE",
      Price: 199,
      Status: "ACTIVE",
      StartDate: monthAgo,
      EndDate: nextMonth,
    },
  ];

  const payments: MockPayment[] = [
    {
      ID: 1,
      AgencyID: 1,
      SubscriptionID: 1,
      Amount: 49,
      Status: "PAID",
      PaymentDate: tenDaysAgo,
      CreatedAt: tenDaysAgo,
    },
    {
      ID: 2,
      AgencyID: 1,
      SubscriptionID: 1,
      Amount: 49,
      Status: "PAID",
      PaymentDate: monthAgo,
      CreatedAt: monthAgo,
    },
  ];

  const projectRequests: MockProjectRequest[] = [
    {
      id: 1,
      agencyId: 1,
      clientId: 4,
      title: "Customer Analytics Dashboard",
      description: "Build a real-time executive analytics portal with cohort retention charts and CSV export.",
      category: "Web Application",
      budgetMin: 8000,
      budgetMax: 15000,
      deadline: twoMonthsAhead,
      attachmentUrl: "",
      status: "PENDING",
      createdAt: tenDaysAgo,
      updatedAt: isoNow,
    },
    {
      id: 2,
      agencyId: 1,
      clientId: 4,
      title: "B2B Billing Portal Redesign",
      description: "Modernize invoice tracking, automated reminders, and subscription self-service flows.",
      category: "SaaS Platform",
      budgetMin: 12000,
      budgetMax: 20000,
      deadline: twoMonthsAhead,
      attachmentUrl: "",
      status: "APPROVED",
      createdAt: monthAgo,
      updatedAt: tenDaysAgo,
    },
  ];

  const projects: MockProject[] = [
    {
      id: 1,
      agencyId: 1,
      projectRequestId: 2,
      clientId: 4,
      title: "B2B Billing Portal Redesign",
      description: "Modernize invoice tracking, automated reminders, and subscription self-service flows.",
      budget: 16500,
      progress: 65,
      currentPhase: "Development",
      startDate: monthAgo,
      endDate: twoMonthsAhead,
      status: "IN_PROGRESS",
      developerIds: [3, 5],
      createdAt: monthAgo,
      updatedAt: isoNow,
    },
  ];

  return {
    nextUserId: 6,
    nextAgencyId: 3,
    nextSubscriptionId: 3,
    nextPaymentId: 3,
    nextRequestId: 3,
    nextProjectId: 2,
    users,
    agencies,
    subscriptions,
    payments,
    projectRequests,
    projects,
    refreshTokens: [],
    passwordResetTokens: [],
  };
}

export function getStore(): MockStore {
  if (!globalThis.__seviorMockStore) {
    globalThis.__seviorMockStore = createInitialStore();
  }
  return globalThis.__seviorMockStore;
}
