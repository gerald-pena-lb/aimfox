import { z } from "zod";

// --- Auth ---

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().toLowerCase().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});
export type LoginInput = z.infer<typeof loginSchema>;

// --- Proxy ---

export const proxyProtocolEnum = z.enum(["HTTP", "HTTPS", "SOCKS5"]);

export const proxyCreateSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(80),
  host: z.string().trim().min(1, "Host is required").max(255),
  port: z.coerce.number().int().min(1).max(65535),
  protocol: proxyProtocolEnum.default("HTTP"),
  username: z.string().trim().max(255).optional().or(z.literal("")),
  password: z.string().max(500).optional().or(z.literal("")),
});
export type ProxyCreateInput = z.infer<typeof proxyCreateSchema>;

// On update, an empty password means "leave unchanged".
export const proxyUpdateSchema = proxyCreateSchema.partial();
export type ProxyUpdateInput = z.infer<typeof proxyUpdateSchema>;

// --- LinkedIn account ---

export const linkedinAccountCreateSchema = z.object({
  linkedinEmail: z.string().trim().toLowerCase().email("Invalid LinkedIn email"),
  linkedinPassword: z.string().min(1, "Password is required").max(500),
  displayName: z.string().trim().max(120).optional().or(z.literal("")),
  proxyId: z.string().cuid().optional().or(z.literal("")).or(z.null()),
  dailySendLimit: z.coerce.number().int().min(0).max(500).optional(),
  dailyMessageLimit: z.coerce.number().int().min(0).max(1000).optional(),
});
export type LinkedInAccountCreateInput = z.infer<typeof linkedinAccountCreateSchema>;

// On update, an empty password means "leave unchanged".
export const linkedinAccountUpdateSchema = linkedinAccountCreateSchema.partial().extend({
  linkedinPassword: z.string().max(500).optional().or(z.literal("")),
});
export type LinkedInAccountUpdateInput = z.infer<typeof linkedinAccountUpdateSchema>;
