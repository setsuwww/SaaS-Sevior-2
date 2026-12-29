import { NextResponse } from "next/server";
import { getPublicAgenciesList } from "@/_lib/mock-backend/v1-auth-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const agencies = getPublicAgenciesList();
  return NextResponse.json({
    success: true,
    message: "Public agencies retrieved",
    data: agencies,
  });
}
