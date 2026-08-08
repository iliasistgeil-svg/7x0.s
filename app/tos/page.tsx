import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Read the Terms of Service for 7x0.",
};

export default function TermsOfService() {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-24 pt-28">
        <h1 className="mb-2 text-4xl font-black italic bg-[linear-gradient(90deg,#ffffff_0%,#93c5fd_40%,#3b82f6_100%)] bg-clip-text text-transparent pr-px">
          Terms of Service
        </h1>
        <p className="mb-12 text-sm text-gray-500">
          Last updated: May 12, 2026
        </p>

        <Section title="1. Acceptance of Terms">
          By accessing or using 7x0 (the &ldquo;Site&rdquo;), you agree to be
          bound by these Terms of Service. If you do not agree, please do not
          use the Site. Your continued use constitutes acceptance of any future
          updates to these Terms.
        </Section>

        <Section title="2. Educational Purpose">
          7x0 is an educational platform designed to help FiveM server
          administrators and staff understand how cheat detection works. The
          Site provides informational guides on tools such as HX, Susano,
          Ambani, KaZo, Keyser, TZ/TZX, Seryx, color bots, trigger bots, and
          general bypass techniques. All content is provided strictly for
          educational and informational purposes. We do not endorse, support, or
          facilitate cheating, exploiting, or any activity that violates the
          terms of service of FiveM, Cfx.re, or any other platform.
        </Section>

        <Section title="3. Access & Account Requirements">
          Access to the Site&rsquo;s dashboard and protected content requires:
          <ul className="mt-3 list-disc space-y-1 pl-6 text-gray-400">
            <li>Signing in with a valid Discord account via OAuth.</li>
          </ul>
          We reserve the right to revoke access at any time, for any reason,
          including but not limited to violation of these Terms.
        </Section>

        <Section title="4. Permitted Use">
          You may use this Site solely for lawful, personal, and non-commercial
          educational purposes. You agree not to:
          <ul className="mt-3 list-disc space-y-1 pl-6 text-gray-400">
            <li>
              Use any content from the Site to develop, improve, distribute, or
              assist cheating software of any kind.
            </li>
            <li>
              Reverse-engineer, scrape, or reproduce any content without express
              written permission.
            </li>
            <li>
              Attempt to gain unauthorized access to any part of the Site,
              including accounts, APIs, or the dashboard of other users.
            </li>
            <li>
              Share, redistribute, or publish dashboard content to unauthorized
              parties.
            </li>
            <li>
              Use the Site in any way that violates applicable local, national,
              or international law or regulation.
            </li>
          </ul>
        </Section>

        <Section title="5. Intellectual Property">
          All content on this Site — including text, guides, graphics, logos,
          and code — is the property of 7x0 and is protected by applicable
          intellectual property laws. You may not reproduce, distribute, or
          create derivative works from any content without our express written
          permission.
        </Section>

        <Section title="6. Disclaimer of Warranties">
          The Site and all content are provided &ldquo;as is&rdquo; and
          &ldquo;as available&rdquo; without warranties of any kind, either
          express or implied. Detection techniques described on this Site
          reflect information available at the time of writing and may become
          outdated. We make no representations about the accuracy, completeness,
          or effectiveness of any described technique.
        </Section>

        <Section title="7. Limitation of Liability">
          To the fullest extent permitted by law, 7x0 and its operators shall
          not be liable for any indirect, incidental, special, consequential, or
          punitive damages arising out of your use of, or inability to use, the
          Site or its content. Your sole remedy for dissatisfaction with the
          Site is to stop using it.
        </Section>

        <Section title="8. Third-Party Services">
          The Site relies on third-party services including Discord (OAuth
          authentication), Turso (database), Upstash Redis (session storage),
          and Vercel (hosting and analytics). Use of the Site is also subject to
          the respective terms of these providers. We are not responsible for
          the availability or conduct of any third-party service.
        </Section>

        <Section title="9. Changes to Terms">
          We reserve the right to modify these Terms at any time. Changes take
          effect immediately upon posting to the Site. Your continued use of the
          Site after any change constitutes acceptance of the updated Terms.
        </Section>

        <Section title="10. Governing Law">
          These Terms shall be governed by and construed in accordance with
          applicable law. Any disputes arising in connection with these Terms
          shall be subject to the exclusive jurisdiction of the competent
          courts.
        </Section>

        <Section title="11. Contact">
          If you have any questions about these Terms of Service, please contact
          us via the Discord server linked in the footer.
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
