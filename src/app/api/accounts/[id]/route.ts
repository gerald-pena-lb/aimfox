import { NextResponse } from "next/server";

import { ApiError, errorResponse } from "@/lib/api";
import { requireUserId } from "@/lib/auth";
import { encrypt } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { linkedinAccountUpdateSchema } from "@/lib/validations";

type Ctx = { params: { id: string } };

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

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const body = await req.json();
    const data = linkedinAccountUpdateSchema.parse(body);

    const existing = await prisma.linkedInAccount.findFirst({
      where: { id: params.id, userId },
      select: { id: true },
    });
    if (!existing) throw new ApiError(404, "Account not found");

    let proxyId: string | null | undefined = undefined;
    if (data.proxyId !== undefined) {
      proxyId = data.proxyId ? data.proxyId : null;
      if (proxyId) {
        const proxy = await prisma.proxy.findFirst({
          where: { id: proxyId, userId },
          select: { id: true },
        });
        if (!proxy) throw new ApiError(400, "Selected proxy not found");
      }
    }

    const account = await prisma.linkedInAccount.update({
      where: { id: params.id },
      data: {
        linkedinEmail: data.linkedinEmail,
        linkedinPassword:
          data.linkedinPassword === undefined || data.linkedinPassword === ""
            ? undefined
            : encrypt(data.linkedinPassword),
        displayName:
          data.displayName !== undefined ? data.displayName || null : undefined,
        proxyId,
        dailySendLimit: data.dailySendLimit,
        dailyMessageLimit: data.dailyMessageLimit,
      },
      select: ACCOUNT_SELECT,
    });

    return NextResponse.json(account);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const existing = await prisma.linkedInAccount.findFirst({
      where: { id: params.id, userId },
      select: { id: true },
    });
    if (!existing) throw new ApiError(404, "Account not found");

    await prisma.linkedInAccount.delete({ where: { id: params.id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return errorResponse(error);
  }
}
