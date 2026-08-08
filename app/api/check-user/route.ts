import { NextRequest, NextResponse } from "next/server";

const BASE = "https://api.expose-bots.de";
const TIMEOUT_MS = 8_000;

interface ApiResult {
  data: unknown;
  status: number;
  error?: string;
}

export interface DiscordUser {
  id: string;
  username: string;
  global_name: string | null;
  discriminator: string;
  avatar: string | null;
  banner: string | null;
  accent_color: number | null;
  public_flags: number;
  bot?: boolean;
}

function log(
  level: "info" | "warn" | "error",
  msg: string,
  meta?: Record<string, unknown>,
) {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    msg,
    ...meta,
  });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

async function timedFetch(url: string, opts: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...opts, signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (e) {
    clearTimeout(timer);
    throw e;
  }
}

async function exposeGet(path: string, label: string): Promise<ApiResult> {
  const key = process.env.EXPOSE_API_KEY ?? "";
  if (!key) {
    log("error", "EXPOSE_API_KEY not configured", { label });
    return { data: null, status: 0, error: "EXPOSE_API_KEY not configured" };
  }

  const t0 = Date.now();
  try {
    const res = await timedFetch(`${BASE}${path}`, {
      headers: {
        Authorization: `Bearer ${key}`,
        "User-Agent": "Discordbot/2.0",
      },
      cache: "no-store",
    });
    const ms = Date.now() - t0;
    const text = await res.text();

    if (!res.ok) {
      let errorMsg = `HTTP ${res.status}`;
      try {
        const json = JSON.parse(text);
        errorMsg = json?.error || json?.message || json?.detail || errorMsg;
      } catch {}
      log("error", "upstream error", {
        label,
        status: res.status,
        error: errorMsg,
        ms,
      });
      return { data: null, status: res.status, error: errorMsg };
    }

    log("info", "upstream ok", { label, status: res.status, ms });
    if (!text.trim()) return { data: null, status: res.status };
    return { data: JSON.parse(text), status: res.status };
  } catch (e) {
    const ms = Date.now() - t0;
    const isTimeout = e instanceof Error && e.name === "AbortError";
    const error = isTimeout ? `Timeout after ${TIMEOUT_MS}ms` : String(e);
    log("error", "fetch exception", { label, error, ms });
    return { data: null, status: isTimeout ? 504 : 0, error };
  }
}

async function fetchDiscordUser(userId: string): Promise<DiscordUser | null> {
  const token = process.env.DISCORD_BOT_TOKEN ?? "";
  if (!token) {
    log("warn", "DISCORD_BOT_TOKEN not set — skipping user lookup");
    return null;
  }

  const t0 = Date.now();
  try {
    const res = await timedFetch(
      `https://discord.com/api/v10/users/${userId}`,
      {
        headers: { Authorization: `Bot ${token}` },
        cache: "no-store",
      },
    );
    const ms = Date.now() - t0;

    if (!res.ok) {
      log("warn", "discord user lookup failed", {
        userId,
        status: res.status,
        ms,
      });
      return null;
    }

    log("info", "discord user fetched", { userId, ms });
    return res.json() as Promise<DiscordUser>;
  } catch (e) {
    const ms = Date.now() - t0;
    const isTimeout = e instanceof Error && e.name === "AbortError";
    log("warn", "discord user fetch error", {
      userId,
      error: String(e),
      isTimeout,
      ms,
    });
    return null;
  }
}

function extractExposes(raw: unknown, discordId: string) {
  if (!raw || typeof raw !== "object") return [];
  const data = raw as Record<string, unknown>;
  const byId = data[discordId];
  if (!Array.isArray(byId) || byId.length === 0) return [];
  const first = byId[0];
  if (first && typeof first === "object") {
    const inner = first as Record<string, unknown>;
    if (Array.isArray(inner.exposes)) return inner.exposes;
  }
  if (typeof byId[0] === "object" && byId[0] !== null && "timestamp" in byId[0])
    return byId;
  return [];
}

function extractCustomers(raw: unknown, discordId: string): string[] {
  if (!raw || typeof raw !== "object") return [];
  const data = raw as Record<string, unknown>;
  const byId = data[discordId];
  if (!Array.isArray(byId) || byId.length === 0) return [];
  const first = byId[0];
  if (first && typeof first === "object") {
    const inner = first as Record<string, unknown>;
    if (Array.isArray(inner.customers)) return inner.customers as string[];
  }
  return [];
}

export async function GET(req: NextRequest) {
  const discordId = req.nextUrl.searchParams.get("discordId")?.trim();

  if (!discordId)
    return NextResponse.json({ error: "discordId required" }, { status: 400 });

  if (!/^\d{17,20}$/.test(discordId))
    return NextResponse.json(
      { error: "Invalid Discord ID format" },
      { status: 400 },
    );

  log("info", "check-user request", { discordId });

  const [exposesResult, customersResult, discordUser] = await Promise.all([
    exposeGet(`/v1/exposes?discordId=${discordId}`, "exposes"),
    exposeGet(`/v1/customers?discordId=${discordId}`, "customers"),
    fetchDiscordUser(discordId),
  ]);

  const s = exposesResult.status;
  // 403s with a user-specific message are not auth errors — the key is valid
  // but the API is hiding data for that user (RTBF, bypassed, etc.)
  const userSpecific403 =
    s === 403 && !!exposesResult.error?.toLowerCase().startsWith("this user");

  if (s === 429) {
    log("warn", "rate limited", { discordId });
    return NextResponse.json(
      {
        apiError: true,
        status: 429,
        message: "Rate limit reached. Please wait a moment.",
        discordUser,
      },
      { status: 200 },
    );
  }

  if (
    !userSpecific403 &&
    (s === 0 || s === 401 || s === 403 || (s >= 500 && s <= 599))
  ) {
    const message =
      s >= 500
        ? `EXPOSE API unavailable (${s}). Try again later.`
        : s === 401 || s === 403
          ? "API key is invalid or expired."
          : (exposesResult.error ?? `API error ${s}`);
    log("error", "terminal api error", { discordId, status: s, message });
    return NextResponse.json(
      { apiError: true, status: s, message, discordUser },
      { status: 200 },
    );
  }

  if (userSpecific403) {
    log("info", "exposes hidden (user-specific)", {
      discordId,
      reason: exposesResult.error,
    });
  }

  if (customersResult.status >= 400) {
    log("warn", "customers api degraded", {
      discordId,
      status: customersResult.status,
      error: customersResult.error,
    });
  }

  const exposes = userSpecific403
    ? []
    : extractExposes(exposesResult.data, discordId);
  const customers = extractCustomers(customersResult.data, discordId);

  log("info", "check-user result", {
    discordId,
    exposes: exposes.length,
    customers: customers.length,
    hasDiscordUser: !!discordUser,
  });

  return NextResponse.json({
    discordId,
    exposes,
    customers,
    discordUser,
    exposesNote: userSpecific403 ? (exposesResult.error ?? null) : null,
  });
}
