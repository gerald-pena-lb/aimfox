"use client";

import { useQuery } from "@tanstack/react-query";
import { Globe, Plus } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";

import { ProxiesTable } from "./proxies-table";
import { ProxyDialog } from "./proxy-dialog";
import type { Proxy } from "./types";

export function ProxiesView() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Proxy | null>(null);

  const { data, isLoading } = useQuery<Proxy[]>({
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

  const openEdit = (proxy: Proxy) => {
    setEditing(proxy);
    setOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="Proxies"
        description="Add proxy servers or static IPs that you'll assign to your LinkedIn accounts."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add proxy
          </Button>
        }
      />

      {isLoading ? (
        <div className="rounded-lg border bg-background p-12 text-center text-sm text-muted-foreground">
          Loading proxies...
        </div>
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="No proxies yet"
          description="Add your first proxy to start assigning it to LinkedIn accounts."
          action={
            <Button onClick={openCreate} className="mt-2">
              <Plus className="h-4 w-4" />
              Add proxy
            </Button>
          }
        />
      ) : (
        <ProxiesTable proxies={data} onEdit={openEdit} />
      )}

      <ProxyDialog open={open} onOpenChange={setOpen} proxy={editing} />
    </div>
  );
}
