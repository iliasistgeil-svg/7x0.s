import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-black">
      {/* Links section */}
      <div className="relative z-10 mx-auto max-w-screen-xl px-8 py-16">
        <div className="flex flex-col gap-12 md:flex-row md:justify-between">

          {/* Brand */}
          <div className="flex flex-col gap-3">
            <Link href="/">
              <span className="text-2xl font-black italic bg-[linear-gradient(90deg,#ffffff_0%,#93c5fd_40%,#3b82f6_100%)] bg-clip-text text-transparent pr-1">
                7x0
              </span>
            </Link>
            <p className="text-sm text-white/30">
              © 7x0 2026. All rights reserved.
            </p>
          </div>

          {/* Columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">

            <div>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/60">
                Pages
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/" className="text-sm text-white/35 transition-colors hover:text-white/70">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="text-sm text-white/35 transition-colors hover:text-white/70">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/how-to" className="text-sm text-white/35 transition-colors hover:text-white/70">
                    How To
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/60">
                Socials
              </h3>
              <ul className="space-y-3">
                <li>
                  <a
                    href="https://discord.gg/jsEB4BVa4"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-white/35 transition-colors hover:text-white/70"
                  >
                    Discord
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/60">
                Legal
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/privacy" className="text-sm text-white/35 transition-colors hover:text-white/70">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/tos" className="text-sm text-white/35 transition-colors hover:text-white/70">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </div>

      {/* Large watermark */}
      <div className="relative z-0 flex justify-center overflow-hidden pb-0">
        <span
          className="select-none whitespace-nowrap text-[clamp(4rem,18vw,14rem)] font-black italic leading-none text-white/[0.03]"
          aria-hidden="true"
        >
          7x0
        </span>
      </div>
    </footer>
  );
}
