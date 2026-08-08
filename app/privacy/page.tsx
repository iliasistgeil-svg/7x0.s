import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Read the Privacy Policy for 7x0.",
};

export default function PrivacyPolicy() {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-24 pt-28">
        <h1 className="mb-2 text-4xl font-black italic bg-[linear-gradient(90deg,#ffffff_0%,#93c5fd_40%,#3b82f6_100%)] bg-clip-text text-transparent pr-px">
          Privacy Policy
        </h1>
        <p className="mb-12 text-sm text-gray-500">
          Last updated: May 12, 2026
        </p>

        <Section title="1. Introduction">
          7x0 (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) is
          committed to protecting your privacy. This Privacy Policy explains
          what information we collect, how we use it, and how it is stored when
          you use our website at 7x0.site. By using the Site you agree to the
          practices described in this policy.
        </Section>

        <Section title="2. Information We Collect">
          <p className="mb-3">
            We collect the following information to operate the Site:
          </p>
          <ul className="list-disc space-y-2 pl-6 text-gray-400">
            <li>
              <span className="text-white/80">Discord account data:</span> When
              you sign in via Discord OAuth, we receive and store your Discord
              user ID, username, and avatar URL. We do not receive your Discord
              password, email address, or direct messages.
            </li>
            <li>
              <span className="text-white/80">Session data:</span> An
              authenticated session token is created upon login and stored in
              our database and session cache to keep you signed in.
            </li>
            <li>
              <span className="text-white/80">Usage data:</span> Pages visited,
              time on page, referring URLs, and browser/device type — collected
              automatically via Vercel Analytics and Vercel Speed Insights.
            </li>
            <li>
              <span className="text-white/80">Cookies:</span> A signed session
              cookie is placed on your device to maintain your authenticated
              session. We do not use advertising or tracking cookies.
            </li>
          </ul>
          <p className="mt-3">
            We do not collect passwords, financial information, or any sensitive
            personal data beyond what Discord provides during OAuth sign-in.
          </p>
        </Section>

        <Section title="3. How We Use Your Information">
          We use the information we collect to:
          <ul className="mt-3 list-disc space-y-1 pl-6 text-gray-400">
            <li>Authenticate you and maintain your session.</li>
            <li>Grant access to the dashboard after Discord OAuth sign-in.</li>
            <li>Operate, maintain, and improve the Site.</li>
            <li>Analyze usage patterns to enhance user experience.</li>
            <li>Detect, prevent, and address technical issues or abuse.</li>
            <li>Comply with legal obligations.</li>
          </ul>
          We do not sell your personal information to third parties.
        </Section>

        <Section title="4. Cookies & Session Storage">
          Upon sign-in, a signed HTTP-only session cookie is set on your device.
          This cookie is required for the Site to function and cannot be opted
          out of while remaining signed in. It contains only a session
          identifier — no personal data is stored inside the cookie itself. We
          do not use cookies for advertising or cross-site tracking.
        </Section>

        <Section title="5. Third-Party Services">
          The Site uses the following third-party services that may process your
          data under their own privacy policies:
          <ul className="mt-3 list-disc space-y-2 pl-6 text-gray-400">
            <li>
              <span className="text-white/80">Discord</span> — OAuth
              authentication provider. Subject to the{" "}
              <a
                href="https://discord.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 underline underline-offset-2"
              >
                Discord Privacy Policy
              </a>
              .
            </li>
            <li>
              <span className="text-white/80">Turso (libSQL)</span> — Stores
              user accounts, sessions, and verification records in a remote
              SQLite-compatible database.
            </li>
            <li>
              <span className="text-white/80">Upstash Redis</span> — Caches
              session data to reduce database load and improve response times.
            </li>
            <li>
              <span className="text-white/80">Vercel</span> — Hosts the Site and
              provides Analytics and Speed Insights, which collect aggregated,
              anonymized usage data. Subject to the{" "}
              <a
                href="https://vercel.com/legal/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 underline underline-offset-2"
              >
                Vercel Privacy Policy
              </a>
              .
            </li>
          </ul>
        </Section>

        <Section title="6. Data Retention">
          Your account and session data is retained while your account remains
          active. If you request deletion of your data, we will remove your
          account and associated records from our database within a reasonable timeframe.
          Aggregated, anonymized analytics data may be retained indefinitely.
        </Section>

        <Section title="7. Data Security">
          We take reasonable technical and organizational measures to protect
          your information, including encrypted connections (HTTPS), signed
          session cookies, and access-controlled databases. However, no method
          of transmission over the internet is 100% secure, and we cannot
          guarantee absolute security.
        </Section>

        <Section title="8. Children's Privacy">
          The Site is not directed at children under the age of 13. We do not
          knowingly collect personal information from children under 13. If you
          believe we have inadvertently collected such information, please
          contact us immediately so we can delete it.
        </Section>

        <Section title="9. Your Rights">
          Depending on your jurisdiction, you may have the right to access,
          correct, or delete personal data we hold about you. To exercise any of
          these rights, please reach out via the Discord server linked in the
          footer. We will respond within a reasonable timeframe.
        </Section>

        <Section title="10. Changes to This Policy">
          We may update this Privacy Policy from time to time. Changes will be
          posted on this page with an updated &ldquo;Last updated&rdquo; date.
          Your continued use of the Site after any changes constitutes your
          acceptance of the updated policy.
        </Section>

        <Section title="11. Contact">
          If you have any questions or concerns about this Privacy Policy,
          please contact us via the Discord server linked in the footer.
        </Section>
      </main>
      <Footer />
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-lg font-semibold text-white">{title}</h2>
      <div className="text-sm leading-7 text-gray-400">{children}</div>
    </section>
  );
}
