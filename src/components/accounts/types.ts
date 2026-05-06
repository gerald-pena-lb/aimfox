import type { ProxyProtocol } from "@/components/proxies/types";

export type LinkedInAccountStatus =
  | "DISCONNECTED"
  | "CONNECTING"
  | "CONNECTED"
  | "NEEDS_VERIFICATION"
  | "ERROR";

export interface LinkedInAccount {
  id: string;
  linkedinEmail: string;
  displayName: string | null;
  linkedinProfileUrl: string | null;
  status: LinkedInAccountStatus;
  statusMessage: string | null;
  dailySendLimit: number;
  dailyMessageLimit: number;
  lastSyncedAt: string | null;
  createdAt: string;
  proxyId: string | null;
  proxy: {
    id: string;
    label: string;
    host: string;
    port: number;
    protocol: ProxyProtocol;
  } | null;
}
