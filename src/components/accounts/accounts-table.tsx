"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";

import type { LinkedInAccount, LinkedInAccountStatus } from "./types";

const STATUS_LABEL: Record<LinkedInAccountStatus, string> = {
  DISCONNECTED: "Disconnected",
  CONNECTING: "Connecting",
  CONNECTED: "Connected",
  NEEDS_VERIFICATION: "Needs verification",
  ERROR: "Error",
};

function StatusBadge({ status }: { status: LinkedInAccountStatus }) {
  const variant: Record<LinkedInAccountStatus, "default" | "secondary" | "destructive" | "warning" | "success"> = {
    DISCONNECTED: "secondary",
    CONNECTING: "default",
    CONNECTED: "success",
    NEEDS_VERIFICATION: "warning",
    ERROR: "destructive",
  };
  return <Badge variant={variant[status]}>{STATUS_LABEL[status]}</Badge>;
}

export function AccountsTable({
  accounts,
  onEdit,
}: {
  accounts: LinkedInAccount[];
  onEdit: (account: LinkedInAccount) => void;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/accounts/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to delete account");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["proxies"] });
      toast({ title: "Account removed" });
    },
    onError: (error: Error) => {
      toast({
        title: "Could not delete account",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDelete = (account: LinkedInAccount) => {
    if (!confirm(`Remove ${account.linkedinEmail}? This cannot be undone.`)) return;
    deleteMutation.mutate(account.id);
  };

  return (
    <div className="overflow-hidden rounded-lg border bg-background">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Account</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Proxy</th>
            <th className="px-4 py-3 font-medium">Daily limits</th>
            <th className="w-12 px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {accounts.map((account) => (
            <tr key={account.id} className="hover:bg-muted/30">
              <td className="px-4 py-3">
                <div className="font-medium">
                  {account.displayName || account.linkedinEmail}
                </div>
                {account.displayName && (
                  <div className="text-xs text-muted-foreground">
                    {account.linkedinEmail}
                  </div>
                )}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={account.status} />
                {account.statusMessage && (
                  <div className="mt-1 text-xs text-muted-foreground">
                    {account.statusMessage}
                  </div>
                )}
              </td>
              <td className="px-4 py-3">
                {account.proxy ? (
                  <div>
                    <div className="font-medium">{account.proxy.label}</div>
                    <div className="font-mono text-xs text-muted-foreground">
                      {account.proxy.protocol.toLowerCase()}://{account.proxy.host}:
                      {account.proxy.port}
                    </div>
                  </div>
                ) : (
                  <span className="text-muted-foreground">No proxy assigned</span>
                )}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                <div>{account.dailySendLimit} connections / day</div>
                <div className="text-xs">{account.dailyMessageLimit} messages / day</div>
              </td>
              <td className="px-4 py-3 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Actions</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(account)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDelete(account)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Remove
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
