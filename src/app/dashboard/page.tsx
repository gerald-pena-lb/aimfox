import { Globe, UserSquare2 } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/dashboard/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function OverviewPage() {
  const userId = await requireUserId();
  const [accountCount, proxyCount] = await Promise.all([
    prisma.linkedInAccount.count({ where: { userId } }),
    prisma.proxy.count({ where: { userId } }),
  ]);

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Welcome to Aimfox. Connect a LinkedIn account and assign a proxy to get started."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/dashboard/accounts">
          <Card className="transition hover:border-primary">
            <CardHeader className="flex flex-row items-center gap-3">
              <div className="rounded-md bg-muted p-2">
                <UserSquare2 className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-base">LinkedIn accounts</CardTitle>
                <CardDescription>{accountCount} connected</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Manage the LinkedIn accounts your team uses for outreach.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/proxies">
          <Card className="transition hover:border-primary">
            <CardHeader className="flex flex-row items-center gap-3">
              <div className="rounded-md bg-muted p-2">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-base">Proxies</CardTitle>
                <CardDescription>{proxyCount} configured</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Add HTTP, HTTPS, or SOCKS5 proxies and assign them to accounts.
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="mt-8 rounded-lg border bg-background p-6">
        <h3 className="text-base font-semibold">What&apos;s next</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Phase 1 ships LinkedIn account and proxy management. Browser automation,
          prospects, campaigns, and the unified inbox arrive in upcoming phases.
        </p>
      </div>
    </div>
  );
}
