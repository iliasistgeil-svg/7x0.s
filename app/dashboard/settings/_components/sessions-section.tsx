"use client";

import { useEffect, useState } from "react";
import { Monitor, Smartphone, Globe, MapPin } from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Session = {
  id: string;
  token: string;
  createdAt: Date | string;
  expiresAt: Date | string;
  userId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
};

type Props = { currentToken: string };

function parseUA(ua: string | null | undefined) {
  if (!ua)
    return {
      deviceType: "Unknown",
      deviceIcon: "globe" as const,
      os: "Unknown",
      browser: "Unknown",
    };

  const lower = ua.toLowerCase();
  const isMobile =
    lower.includes("mobile") ||
    lower.includes("android") ||
    lower.includes("iphone");
  const deviceType = isMobile ? "Mobile" : "Desktop";
  const deviceIcon = isMobile ? ("mobile" as const) : ("desktop" as const);

  let os = "Unknown";
  if (lower.includes("windows nt 10") || lower.includes("windows 10"))
    os = "Windows 10";
  else if (lower.includes("windows nt 6.3")) os = "Windows 8.1";
  else if (lower.includes("windows nt 6.1")) os = "Windows 7";
  else if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("mac os x") || lower.includes("macos")) os = "macOS";
  else if (lower.includes("linux")) os = "Linux";
  else if (lower.includes("android")) os = "Android";
  else if (lower.includes("iphone os") || lower.includes("ios")) os = "iOS";

  let browser = "Unknown";
  const edgeMatch = ua.match(/Edg\/(\d+)/);
  const operaMatch = ua.match(/OPR\/(\d+)/);
  const chromeMatch = ua.match(/Chrome\/(\d+)/);
  const firefoxMatch = ua.match(/Firefox\/(\d+)/);
  const safariMatch = ua.match(/Version\/(\d+).*Safari/);
  if (edgeMatch) browser = `Edge ${edgeMatch[1]}`;
  else if (operaMatch) browser = `Opera ${operaMatch[1]}`;
  else if (chromeMatch) browser = `Chrome ${chromeMatch[1]}`;
  else if (firefoxMatch) browser = `Firefox ${firefoxMatch[1]}`;
  else if (safariMatch) browser = `Safari ${safariMatch[1]}`;

  return { deviceType, deviceIcon, os, browser };
}

function formatLocation(ip: string | null | undefined) {
  if (!ip) return "Unknown";
  if (ip === "::1" || ip === "127.0.0.1") return "Localhost";
  if (/^[0:]+$/.test(ip.replace(/:/g, ""))) return "Unknown";
  return ip;
}

function relativeTime(date: Date | string) {
  const diff = Date.now() - new Date(date).getTime();
  const s = Math.floor(diff / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (s < 60) return "just now";
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `about ${h}h ago`;
  return `${d}d ago`;
}

function futureRelativeTime(date: Date | string) {
  const diff = new Date(date).getTime() - Date.now();
  const s = Math.floor(diff / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (s < 0) return "Expired";
  if (m < 60) return `in ${m}m`;
  if (h < 24) return `in ${h}h`;
  return `in ${d}d`;
}

function DeviceIcon({ type }: { type: "mobile" | "desktop" | "globe" }) {
  if (type === "mobile")
    return <Smartphone className="h-4 w-4 text-blue-400" aria-hidden="true" />;
  if (type === "desktop")
    return <Monitor className="h-4 w-4 text-blue-400" aria-hidden="true" />;
  return <Globe className="h-4 w-4 text-white/40" aria-hidden="true" />;
}

function SessionRow({
  session,
  isOther,
  revoking,
  onRevoke,
}: {
  session: Session;
  isOther?: boolean;
  revoking: string | null;
  onRevoke: (token: string) => void;
}) {
  const { deviceType, deviceIcon, os, browser } = parseUA(session.userAgent);
  const location = formatLocation(session.ipAddress);

  return (
    <tr className="border-b border-white/[0.06] transition-colors hover:bg-white/[0.03]">
      <td className="overflow-hidden px-4 py-4 align-top">
        <div className="flex flex-col gap-1.5">
          <div className="flex min-w-0 items-center gap-2 font-medium text-white/90">
            <DeviceIcon type={deviceIcon} />
            <span className="truncate">{deviceType}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2 text-xs text-white/40">
            <Monitor className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{os}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2 text-xs text-white/40">
            <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{browser}</span>
          </div>
        </div>
      </td>
      <td className="overflow-hidden px-4 py-4 align-top">
        <div className="flex flex-col gap-1">
          <span className="truncate text-xs text-white/30">
            ID: {session.id.slice(0, 8)}…
          </span>
          <span
            suppressHydrationWarning
            className="truncate text-xs text-white/60"
          >
            Created: {relativeTime(session.createdAt)}
          </span>
          <span
            suppressHydrationWarning
            className="truncate text-xs text-white/60"
          >
            Expires: {futureRelativeTime(session.expiresAt)}
          </span>
        </div>
      </td>
      <td className="overflow-hidden px-4 py-4 align-top">
        <div className="flex min-w-0 items-center gap-2">
          <MapPin
            className="h-3.5 w-3.5 shrink-0 text-white/30"
            aria-hidden="true"
          />
          <span className="truncate text-xs text-white/60">{location}</span>
        </div>
      </td>
      {isOther ? (
        <td className="overflow-hidden px-4 py-4 align-top">
          <button
            onClick={() => onRevoke(session.token)}
            disabled={revoking === session.token}
            className="whitespace-nowrap text-xs text-red-400 transition-colors hover:text-red-300 disabled:opacity-50"
          >
            {revoking === session.token ? "Signing out…" : "Sign out"}
          </button>
        </td>
      ) : (
        <td className="overflow-hidden px-4 py-4 align-top">
          <div className="flex flex-col gap-2">
            <span className="inline-flex items-center justify-center rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-medium text-green-400">
              Active
            </span>
            <span className="inline-flex items-center justify-center rounded-full bg-blue-500/15 px-2 py-0.5 text-xs font-medium text-blue-400">
              Current
            </span>
          </div>
        </td>
      )}
    </tr>
  );
}

const thClass =
  "h-10 px-4 text-left align-middle text-[10px] font-semibold uppercase tracking-widest text-white/30 overflow-hidden";

export default function SessionsSection({ currentToken }: Props) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [revokingAll, setRevokingAll] = useState(false);

  useEffect(() => {
    authClient.listSessions().then(({ data }) => {
      if (data) setSessions(data as Session[]);
      setLoading(false);
    });
  }, []);

  async function revoke(token: string) {
    setRevoking(token);
    await authClient.revokeSession({ token });
    setSessions((s) => s.filter((session) => session.token !== token));
    setRevoking(null);
  }

  async function revokeOthers() {
    setRevokingAll(true);
    await authClient.revokeOtherSessions();
    setSessions((s) => s.filter((session) => session.token === currentToken));
    setRevokingAll(false);
  }

  const currentSession = sessions.find((s) => s.token === currentToken);
  const otherSessions = sessions.filter((s) => s.token !== currentToken);

  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
      <div className="space-y-8">
        {/* Current Session */}
        <div>
          <h2 className="mb-4 font-semibold text-white">Current Session</h2>
          <div className="overflow-hidden rounded-lg border border-white/10">
            <table className="w-full table-fixed text-sm">
              <colgroup>
                <col className="w-[34%]" />
                <col className="w-[28%]" />
                <col className="w-[24%]" />
                <col className="w-[14%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02]">
                  <th className={thClass}>Device Info</th>
                  <th className={thClass}>Session Details</th>
                  <th className={thClass}>Location</th>
                  <th className={thClass}>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-sm text-white/30"
                    >
                      Loading…
                    </td>
                  </tr>
                ) : currentSession ? (
                  <SessionRow
                    session={currentSession}
                    revoking={revoking}
                    onRevoke={revoke}
                  />
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-sm text-white/30"
                    >
                      No current session found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Other Sessions */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-white">Other Sessions</h2>
            {otherSessions.length > 0 && (
              <button
                onClick={revokeOthers}
                disabled={revokingAll}
                className="text-xs text-red-400 transition-colors hover:text-red-300 disabled:opacity-50"
              >
                {revokingAll ? "Signing out…" : "Sign out all"}
              </button>
            )}
          </div>
          <div className="overflow-hidden rounded-lg border border-white/10">
            <table className="w-full table-fixed text-sm">
              <colgroup>
                <col className="w-[34%]" />
                <col className="w-[28%]" />
                <col className="w-[24%]" />
                <col className="w-[14%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02]">
                  <th className={thClass}>Device Info</th>
                  <th className={thClass}>Session Details</th>
                  <th className={thClass}>Location</th>
                  <th className={thClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-sm text-white/30"
                    >
                      Loading…
                    </td>
                  </tr>
                ) : otherSessions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-sm text-white/30"
                    >
                      No other sessions
                    </td>
                  </tr>
                ) : (
                  otherSessions.map((session) => (
                    <SessionRow
                      key={session.id}
                      session={session}
                      isOther
                      revoking={revoking}
                      onRevoke={revoke}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
