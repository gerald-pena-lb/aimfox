import { NextResponse } from "next/server";

import { ApiError, errorResponse } from "@/lib/api";
import { requireUserId } from "@/lib/auth";
import { encrypt } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { linkedinAccountCreateSchema } from "@/lib/validations";

const ACCOUNT_SELECT = {
  id: true,
  linkedinEmail: true,
  displayName: true,
  linkedinProfileUrl: true,
  status: true,
  statusMessage: true,
  dailySendLimit: true,
  dailyMessageLimit: true,
  lastSyncedAt: true,
  createdAt: true,
  proxyId: true,
  proxy: {
    select: { id: true, label: true, host: true, port: true, protocol: true },
  },
} as const;

export async function GET() {
  try {
    const userId = await requireUserId();
    const accounts = await prisma.linkedInAccount.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: ACCOUNT_SELECT,
    });
    return NextResponse.json(accounts);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    const userId = await requireUserId();
    const body = await req.json();
    const data = linkedinAccountCreateSchema.parse(body);

    const proxyId = data.proxyId ? data.proxyId : null;
    if (proxyId) {
      const proxy = await prisma.proxy.findFirst({
        where: { id: proxyId, userId },
        select: { id: true },
      });
      if (!proxy) throw new ApiError(400, "Selected proxy not found");
    }

    const duplicate = await prisma.linkedInAccount.findUnique({
      where: { userId_linkedinEmail: { userId, linkedinEmail: data.linkedinEmail } },
      select: { id: true },
    });
    if (duplicate) {
      throw new ApiError(409, "This LinkedIn account is already connected");
    }

    const account = await prisma.linkedInAccount.create({
      data: {
        userId,
        linkedinEmail: data.linkedinEmail,
        linkedinPassword: encrypt(data.linkedinPassword),
        displayName: data.displayName || null,
        proxyId,
        dailySendLimit: data.dailySendLimit ?? 50,
        dailyMessageLimit: data.dailyMessageLimit ?? 100,
      },
      select: ACCOUNT_SELECT,
    });

    return NextResponse.json(account, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
