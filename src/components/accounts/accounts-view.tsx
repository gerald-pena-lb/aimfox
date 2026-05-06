"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus, UserSquare2 } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import type { Proxy } from "@/components/proxies/types";
import { Button } from "@/components/ui/button";

import { AccountDialog } from "./account-dialog";
import { AccountsTable } from "./accounts-table";
import type { LinkedInAccount } from "./types";

export function AccountsView() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<LinkedInAccount | null>(null);

  const accountsQuery = useQuery<LinkedInAccount[]>({
    queryKey: ["accounts"],
    queryFn: async () => {
      const res = await fetch("/api/accounts");
      if (!res.ok) throw new Error("Failed to load accounts");
      return res.json();
    },
  });

  const proxiesQuery = useQuery<Proxy[]>({
    queryKey: ["proxies"],
    queryFn: async () => {
      const res = await fetch("/api/proxies");
      if (!res.ok) throw new Error("Failed to load proxies");
      return res.json();
    },
  });

  const openCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (account: LinkedInAccount) => {
    setEditing(account);
    setOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="LinkedIn accounts"
        description="Connect LinkedIn accounts and assign each one a dedicated proxy. Browser automation arrives in Phase 2."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add account
          </Button>
        }
      />

      {accountsQuery.isLoading ? (
        <div className="rounded-lg border bg-background p-12 text-center text-sm text-muted-foreground">
          Loading accounts...
        </div>
      ) : !accountsQuery.data || accountsQuery.data.length === 0 ? (
        <EmptyState
          icon={UserSquare2}
          title="No LinkedIn accounts yet"
          description="Add a LinkedIn account so you can assign a proxy and start outreach."
          action={
            <Button onClick={openCreate} className="mt-2">
              <Plus className="h-4 w-4" />
              Add account
            </Button>
          }
        />
      ) : (
        <AccountsTable accounts={accountsQuery.data} onEdit={openEdit} />
      )}

      <AccountDialog
        open={open}
        onOpenChange={setOpen}
        account={editing}
        proxies={proxiesQuery.data ?? []}
      />
    </div>
  );
}
