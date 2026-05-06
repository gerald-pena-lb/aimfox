"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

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
import { proxyCreateSchema, type ProxyCreateInput } from "@/lib/validations";

import type { Proxy } from "./types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  proxy: Proxy | null;
}

export function ProxyDialog({ open, onOpenChange, proxy }: Props) {
  const isEdit = !!proxy;
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ProxyCreateInput>({
    resolver: zodResolver(proxyCreateSchema),
    defaultValues: {
      label: "",
      host: "",
      port: 8080,
      protocol: "HTTP",
      username: "",
      password: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        label: proxy?.label ?? "",
        host: proxy?.host ?? "",
        port: proxy?.port ?? 8080,
        protocol: proxy?.protocol ?? "HTTP",
        username: proxy?.username ?? "",
        password: "",
      });
    }
  }, [open, proxy, reset]);

  const mutation = useMutation({
    mutationFn: async (values: ProxyCreateInput) => {
      const url = isEdit ? `/api/proxies/${proxy!.id}` : "/api/proxies";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to save proxy");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proxies"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast({ title: isEdit ? "Proxy updated" : "Proxy added" });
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
          <DialogTitle>{isEdit ? "Edit proxy" : "Add proxy"}</DialogTitle>
          <DialogDescription>
            Configure a proxy server or static IP. You&apos;ll assign it to a LinkedIn
            account from the Accounts page.
          </DialogDescription>
        </DialogHeader>

        <form
          id="proxy-form"
          onSubmit={handleSubmit((v) => mutation.mutate(v))}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="label">Label</Label>
            <Input
              id="label"
              placeholder="e.g. Manila residential"
              {...register("label")}
            />
            {errors.label && (
              <p className="text-xs text-destructive">{errors.label.message}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="host">Host</Label>
              <Input id="host" placeholder="proxy.example.com" {...register("host")} />
              {errors.host && (
                <p className="text-xs text-destructive">{errors.host.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="port">Port</Label>
              <Input
                id="port"
                type="number"
                {...register("port", { valueAsNumber: true })}
              />
              {errors.port && (
                <p className="text-xs text-destructive">{errors.port.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Protocol</Label>
            <Controller
              control={control}
              name="protocol"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="HTTP">HTTP</SelectItem>
                    <SelectItem value="HTTPS">HTTPS</SelectItem>
                    <SelectItem value="SOCKS5">SOCKS5</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="username">Username (optional)</Label>
              <Input id="username" {...register("username")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">
                Password {isEdit && <span className="text-muted-foreground">(leave blank to keep)</span>}
              </Label>
              <Input id="password" type="password" {...register("password")} />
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
          <Button type="submit" form="proxy-form" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving..." : isEdit ? "Save changes" : "Add proxy"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
