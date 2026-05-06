export type ProxyProtocol = "HTTP" | "HTTPS" | "SOCKS5";

export interface Proxy {
  id: string;
  label: string;
  host: string;
  port: number;
  protocol: ProxyProtocol;
  username: string | null;
  isHealthy: boolean;
  lastCheckedAt: string | null;
  createdAt: string;
  _count?: { linkedinAccounts: number };
}
