"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

import type { Proxy } from "@/components/proxies/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import {
  linkedinAccountCreateSchema,
  type LinkedInAccountCreateInput,
} from "@/lib/validations";

import type { LinkedInAccount } from "./types";

const NO_PROXY_VALUE = "__none__";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  account: LinkedInAccount | null;
  proxies: Proxy[];
}

export function AccountDialog({ open, onOpenChange, account, proxies }: Props) {
  const isEdit = !!account;
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<LinkedInAccountCreateInput>({
    resolver: zodResolver(linkedinAccountCreateSchema),
    defaultValues: {
      linkedinEmail: "",
      linkedinPassword: "",
      displayName: "",
      proxyId: "",
      dailySendLimit: 50,
      dailyMessageLimit: 100,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        linkedinEmail: account?.linkedinEmail ?? "",
        linkedinPassword: "",
        displayName: account?.displayName ?? "",
        proxyId: account?.proxyId ?? "",
        dailySendLimit: account?.dailySendLimit ?? 50,
        dailyMessageLimit: account?.dailyMessageLimit ?? 100,
      });
    }
  }, [open, account, reset]);

  const mutation = useMutation({
    mutationFn: async (values: LinkedInAccountCreateInput) => {
      const payload = {
        ...values,
        proxyId: values.proxyId === NO_PROXY_VALUE ? "" : values.proxyId,
      };
      const url = isEdit ? `/api/accounts/${account!.id}` : "/api/accounts";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to save account");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["proxies"] });
      toast({ title: isEdit ? "Account updated" : "Account added" });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Save failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit LinkedIn account" : "Connect LinkedIn account"}
          </DialogTitle>
          <DialogDescription>
            Credentials are encrypted at rest. Browser automation will use these to log in
            once Phase 2 is complete.
          </DialogDescription>
        </DialogHeader>

        <form
          id="account-form"
          onSubmit={handleSubmit((v) => mutation.mutate(v))}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="linkedinEmail">LinkedIn email</Label>
            <Input
              id="linkedinEmail"
              type="email"
              {...register("linkedinEmail")}
              autoComplete="off"
            />
            {errors.linkedinEmail && (
              <p className="text-xs text-destructive">{errors.linkedinEmail.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="linkedinPassword">
              LinkedIn password{" "}
              {isEdit && <span className="text-muted-foreground">(leave blank to keep)</span>}
            </Label>
            <Input
              id="linkedinPassword"
              type="password"
              {...register("linkedinPassword")}
              autoComplete="new-password"
            />
            {errors.linkedinPassword && (
              <p className="text-xs text-destructive">
                {errors.linkedinPassword.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="displayName">Display name (optional)</Label>
            <Input
              id="displayName"
              placeholder="e.g. Sales — Manila"
              {...register("displayName")}
            />
          </div>

          <div className="space-y-2">
            <Label>Proxy</Label>
            <Controller
              control={control}
              name="proxyId"
              render={({ field }) => (
                <Select
                  value={field.value || NO_PROXY_VALUE}
                  onValueChange={(v) => field.onChange(v === NO_PROXY_VALUE ? "" : v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a proxy" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_PROXY_VALUE}>No proxy</SelectItem>
                    {proxies.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.label} — {p.host}:{p.port}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {proxies.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No proxies configured yet. Add one from the Proxies page first.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="dailySendLimit">Daily connection limit</Label>
              <Input
                id="dailySendLimit"
                type="number"
                {...register("dailySendLimit", { valueAsNumber: true })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dailyMessageLimit">Daily message limit</Label>
              <Input
                id="dailyMessageLimit"
                type="number"
                {...register("dailyMessageLimit", { valueAsNumber: true })}
              />
            </div>
          </div>
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" form="account-form" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving..." : isEdit ? "Save changes" : "Add account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
