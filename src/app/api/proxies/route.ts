import { NextResponse } from "next/server";

import { errorResponse } from "@/lib/api";
import { requireUserId } from "@/lib/auth";
import { encrypt } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { proxyCreateSchema } from "@/lib/validations";

export async function GET() {
  try {
    const userId = await requireUserId();
    const proxies = await prisma.proxy.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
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
        _count: { select: { linkedinAccounts: true } },
      },
    });
    return NextResponse.json(proxies);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    const userId = await requireUserId();
    const body = await req.json();
    const data = proxyCreateSchema.parse(body);

    const proxy = await prisma.proxy.create({
      data: {
        userId,
        label: data.label,
        host: data.host,
        port: data.port,
        protocol: data.protocol,
        username: data.username || null,
        password: data.password ? encrypt(data.password) : null,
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

    return NextResponse.json(proxy, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
