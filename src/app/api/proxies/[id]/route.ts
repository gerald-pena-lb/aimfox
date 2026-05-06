import { NextResponse } from "next/server";

import { ApiError, errorResponse } from "@/lib/api";
import { requireUserId } from "@/lib/auth";
import { encrypt } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { proxyUpdateSchema } from "@/lib/validations";

type Ctx = { params: { id: string } };

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const body = await req.json();
    const data = proxyUpdateSchema.parse(body);

    const existing = await prisma.proxy.findFirst({
      where: { id: params.id, userId },
      select: { id: true },
    });
    if (!existing) throw new ApiError(404, "Proxy not found");

    const proxy = await prisma.proxy.update({
      where: { id: params.id },
      data: {
        label: data.label,
        host: data.host,
        port: data.port,
        protocol: data.protocol,
        username: data.username !== undefined ? data.username || null : undefined,
        // Empty string means "leave unchanged"; non-empty replaces; explicit null clears.
        password:
          data.password === undefined
            ? undefined
            : data.password === ""
              ? undefined
              : encrypt(data.password),
      },
      select: {
        id: true,
        label: true,
        host: true,
        port: true,
        protocol: true,
        username: true,
        isHealthy: true,
        lastCheckedAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json(proxy);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const userId = await requireUserId();
    const existing = await prisma.proxy.findFirst({
      where: { id: params.id, userId },
      select: { id: true },
    });
    if (!existing) throw new ApiError(404, "Proxy not found");

    await prisma.proxy.delete({ where: { id: params.id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return errorResponse(error);
  }
}
