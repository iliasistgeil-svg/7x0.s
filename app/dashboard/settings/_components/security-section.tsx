"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldCheck, ShieldOff, Copy, Check } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import QRCode from "qrcode";

type Props = { twoFactorEnabled: boolean };
type Stage = "idle" | "setup" | "enabled";

export default function SecuritySection({ twoFactorEnabled }: Props) {
  const [stage, setStage] = useState<Stage>(
    twoFactorEnabled ? "enabled" : "idle",
  );
  const [totpUri, setTotpUri] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!totpUri || !canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, totpUri, {
      width: 176,
      margin: 1,
      color: { dark: "#000000", light: "#ffffff" },
    });
  }, [totpUri]);

  async function handleEnable() {
    setLoading(true);
    setError("");
    const { data, error } = await (authClient as any).twoFactor.enable({
      issuer: "7x0",
    });
    setLoading(false);
    if (error || !data) {
      setError(error?.message ?? "Failed to enable 2FA.");
      return;
    }
    setTotpUri(data.totpURI);
    setBackupCodes(data.backupCodes ?? []);
    setStage("setup");
  }

  async function handleDisable() {
    setLoading(true);
    setError("");
    const { data, error } = await (authClient as any).twoFactor.disable({});
    setLoading(false);
    if (error || !data?.status) {
      setError(error?.message ?? "Failed to disable 2FA.");
      return;
    }
    setStage("idle");
    setTotpUri("");
    setBackupCodes([]);
  }

  function handleDone() {
    setStage("enabled");
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1500);
  }

  function extractSecret(uri: string) {
    try {
      return new URL(uri).searchParams.get("secret") ?? "";
    } catch {
      return "";
    }
  }

  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
      <div className="mb-5 flex items-center gap-2">
        <h2 className="font-semibold text-white">Two-Factor Authentication</h2>
        {stage === "enabled" && (
          <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-400">
            <ShieldCheck className="h-3 w-3" />
            Enabled
          </span>
        )}
        {stage === "idle" && (
          <span className="flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-xs font-medium text-white/40">
            <ShieldOff className="h-3 w-3" />
            Disabled
          </span>
        )}
      </div>

      {stage === "idle" && (
        <div className="space-y-4">
          <p className="text-sm text-white/50">
            Add an extra layer of security to your account. After signing in
            with Discord, you&apos;ll be asked for a code from your
            authenticator app.
          </p>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            onClick={handleEnable}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-50"
          >
            {loading ? "Setting up…" : "Set up authenticator app"}
          </button>
        </div>
      )}

      {stage === "setup" && (
        <div className="space-y-6">
          <p className="text-sm text-white/50">
            Scan the QR code with your authenticator app (Google Authenticator,
            Authy, etc.), then save your backup codes.
          </p>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white p-1">
              <canvas ref={canvasRef} className="block" />
            </div>

            <div className="flex-1 space-y-3">
              <div className="space-y-1">
                <p className="text-xs font-medium text-white/50">
                  Manual entry secret
                </p>
                <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                  <code className="flex-1 break-all font-mono text-xs text-white/70">
                    {extractSecret(totpUri)}
                  </code>
                  <button
                    onClick={() => copyCode(extractSecret(totpUri))}
                    className="shrink-0 text-white/40 transition-colors hover:text-white"
                  >
                    {copiedCode === extractSecret(totpUri) ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {backupCodes.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-white/50">
                    Backup codes{" "}
                    <span className="text-white/25">
                      — save these somewhere safe
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {backupCodes.map((code) => (
                      <button
                        key={code}
                        onClick={() => copyCode(code)}
                        className="flex items-center justify-between rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 font-mono text-xs text-white/60 transition-colors hover:bg-white/10"
                      >
                        {code}
                        {copiedCode === code ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-40" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            onClick={handleDone}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500"
          >
            I&apos;ve saved my backup codes — done
          </button>
        </div>
      )}

      {stage === "enabled" && (
        <div className="space-y-4">
          <p className="text-sm text-white/50">
            Two-factor authentication is active. You&apos;ll be asked for a code
            from your authenticator app each time you sign in.
          </p>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            onClick={handleDisable}
            disabled={loading}
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50"
          >
            {loading ? "Removing…" : "Remove 2FA"}
          </button>
        </div>
      )}
    </section>
  );
}
