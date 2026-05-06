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

import type { Proxy } from "./types";

export function ProxiesTable({
  proxies,
  onEdit,
}: {
  proxies: Proxy[];
  onEdit: (proxy: Proxy) => void;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/proxies/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to delete proxy");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proxies"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast({ title: "Proxy deleted" });
    },
    onError: (error: Error) => {
      toast({
        title: "Could not delete proxy",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDelete = (proxy: Proxy) => {
    const inUse = proxy._count?.linkedinAccounts ?? 0;
    const confirmMessage =
      inUse > 0
        ? `This proxy is assigned to ${inUse} account${inUse === 1 ? "" : "s"}. Removing it will unassign those accounts. Continue?`
        : `Delete "${proxy.label}"? This cannot be undone.`;
    if (!confirm(confirmMessage)) return;
    deleteMutation.mutate(proxy.id);
  };

  return (
    <div className="overflow-hidden rounded-lg border bg-background">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Label</th>
            <th className="px-4 py-3 font-medium">Endpoint</th>
            <th className="px-4 py-3 font-medium">Protocol</th>
            <th className="px-4 py-3 font-medium">Auth</th>
            <th className="px-4 py-3 font-medium">In use</th>
            <th className="w-12 px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {proxies.map((proxy) => (
            <tr key={proxy.id} className="hover:bg-muted/30">
              <td className="px-4 py-3 font-medium">{proxy.label}</td>
              <td className="px-4 py-3 font-mono text-xs">
                {proxy.host}:{proxy.port}
              </td>
              <td className="px-4 py-3">
                <Badge variant="outline">{proxy.protocol}</Badge>
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {proxy.username ? proxy.username : "—"}
              </td>
              <td className="px-4 py-3">
                {proxy._count?.linkedinAccounts ? (
                  <Badge variant="secondary">
                    {proxy._count.linkedinAccounts} account
                    {proxy._count.linkedinAccounts === 1 ? "" : "s"}
                  </Badge>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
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
                    <DropdownMenuItem onClick={() => onEdit(proxy)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDelete(proxy)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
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
