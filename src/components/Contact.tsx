import { SectionHeading } from "./SectionHeading";
import { ClayLink } from "./ui/ClayButton";

const env = import.meta.env as Record<string, string | undefined>;
const EMAIL = env.VITE_CONTACT_EMAIL?.trim();
const REPO = env.VITE_REPO_URL?.trim();

export function Contact() {
  return (
    <section id="contact" className="relative px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-4xl">
        <SectionHeading eyebrow="Contact" title="Say hello 👋" />
        <div className="clay clay-tint-lilac relative overflow-hidden p-8 text-center sm:p-12">
          <div className="blob-3d animate-float absolute -left-6 -top-6 h-24 w-24 bg-gradient-to-br from-pink to-peach opacity-80" aria-hidden />
          <div className="blob-3d animate-float-slow absolute -bottom-8 -right-6 h-28 w-28 bg-gradient-to-br from-mint to-sky opacity-80" aria-hidden />
          <div className="relative">
            <p className="mx-auto max-w-xl text-lg font-semibold leading-relaxed text-ink-soft">
              Questions, ideas or feedback about this Mental Health Score prediction project? Get in touch with the project author –
              they’d love to hear from you.
            </p>
            {(EMAIL || REPO) && (
              <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
                {EMAIL && <ClayLink href={`mailto:${EMAIL}`}>✉️ Email the author</ClayLink>}
                {REPO && (
                  <ClayLink href={REPO} target="_blank" rel="noreferrer" variant="light">
                    💻 View the project
                  </ClayLink>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
