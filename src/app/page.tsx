import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-8 text-center">
      <div className="space-y-4">
        <h1 className="text-5xl font-bold tracking-tight">Aimfox</h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          LinkedIn outreach automation for teams. Connect multiple accounts, assign
          dedicated proxies, and run automated message sequences from a single dashboard.
        </p>
      </div>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/login">Sign in</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/register">Create account</Link>
        </Button>
      </div>
    </main>
  );
}
