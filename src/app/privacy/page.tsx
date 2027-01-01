import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Footer } from "@/components/layout/footer";
import { siteConfig } from "@/config/site";

export const metadata = {
  title: `Privacy Policy · ${siteConfig.name}`,
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            Back to {siteConfig.name}
          </Link>
        </div>

        <PageHeader
          eyebrow="Legal"
          title="Privacy Policy"
          subtitle="How your account data, reading progress, notes, and AI keys are handled."
        />

        <div className="space-y-6 font-serif text-base leading-relaxed text-foreground/85">
          <section className="space-y-2">
            <h2 className="font-display text-2xl text-foreground">
              1. Information Stored
            </h2>
            <p>
              {siteConfig.name} stores the information required to run your
              personal library: your profile details (name, email, avatar),
              reading positions, bookmarks, saved dictionary searches, private
              annotations, AI chat history, and playlists.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl text-foreground">
              2. Security &amp; Encryption
            </h2>
            <p>
              Passwords are stored as salted cryptographic hashes. Two-factor
              authentication secrets and configured AI provider API keys are
              encrypted at rest using the server&apos;s{" "}
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-sm">
                TOTP_ENCRYPTION_KEY
              </code>{" "}
              and are never sent back to your browser.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl text-foreground">
              3. Third-Party AI &amp; Speech Services
            </h2>
            <p>
              When you use Ask AI, Fill with AI, dictation, or text-to-speech,
              only the prompt, relevant passages, or verse text required for the
              request are sent to the AI or speech provider configured in your
              Settings or by your administrator.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl text-foreground">
              4. Browser Storage
            </h2>
            <p>
              Local browser storage is used to keep your reading theme, script
              and display preferences, and current audio queue across visits.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl text-foreground">
              5. Contact &amp; Data Requests
            </h2>
            <p>
              To export or remove your account data, contact your instance
              administrator or reach out at{" "}
              <a
                href={`mailto:${siteConfig.links.email}`}
                className="text-primary underline underline-offset-4"
              >
                {siteConfig.links.email}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
