import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { LegalIntro, LegalList, LegalSection } from "@/components/Legal";
import { brand } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${brand.name} collects, uses and protects your personal data when you buy tickets, vote or contact us.`,
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        image="/images/gallery/agaciro-edition-1/agaciro.jpg"
        height="h-[40vh] md:h-[45vh]"
      />
      <section className="section">
        <div className="container-custom max-w-3xl">
          <LegalIntro updated="29 November 2026">
            <p>
              This policy explains what personal data {brand.legalName} (&ldquo;{brand.name}&rdquo;,
              &ldquo;we&rdquo;) collects when you buy a ticket, vote or contact us, why we need it, who
              we share it with and what your rights are. We follow Rwanda&rsquo;s law on the protection
              of personal data and privacy (Law No. 058/2021).
            </p>
          </LegalIntro>

          <LegalSection n={1} title="Who we are">
            <p>
              {brand.legalName}, {brand.address}, {brand.country}. For anything about your data, contact
              us at <a className="text-[var(--orange-accent)] underline" href={`mailto:${brand.email}`}>{brand.email}</a>{" "}
              or {brand.phone}.
            </p>
          </LegalSection>

          <LegalSection n={2} title="What we collect">
            <LegalList
              items={[
                <><b>When you buy a ticket:</b> your name and email address, the phone number and name used to pay, the ticket you bought, and when your ticket is scanned at the entrance.</>,
                <><b>When you vote:</b> the nominee and vote package you chose, the phone number used to pay (on the website or by USSD) and, if the payment provider shares it, the name on the payment.</>,
                <><b>When you use the contact form:</b> your name, email, phone number and message. These are emailed to us and not stored on the website.</>,
                <><b>If you have an organiser or staff account:</b> your name, email and password. Passwords are stored encrypted; we can never see them.</>,
                <><b>Technical data:</b> like every website, our servers record basic connection details (such as your IP address and the pages requested) to keep the service secure and working.</>,
              ]}
            />
            <p>
              We do <b>not</b> use advertising, tracking cookies or analytics tools. We never receive or
              store your MoMo PIN or card details: payments are handled by our payment provider.
            </p>
          </LegalSection>

          <LegalSection n={3} title="How we use it">
            <LegalList
              items={[
                "To take your payment and send you your ticket (with its QR code) by email.",
                "To count your votes and check that voting is fair.",
                "To let you in at the event: your ticket is checked once at the door.",
                "To answer your messages and help you if something goes wrong with a payment.",
                "To keep accounts and meet our legal and tax obligations.",
              ]}
            />
            <p>We do not sell your data and do not use it for advertising.</p>
          </LegalSection>

          <LegalSection n={4} title="Who we share it with">
            <p>Only with the services we need to run the website, and only what each one needs:</p>
            <LegalList
              items={[
                <><b>Weflexfy</b>, our payment and USSD provider, and the mobile money operator (such as MTN MoMo) that processes your payment.</>,
                <><b>The organiser of the event or vote</b>, who can see who bought tickets for their event and the payments made to it.</>,
                <><b>Technical providers</b> that host and run our service: website hosting, our server and its network protection, email delivery (Google), and image storage (Cloudinary).</>,
                <><b>Authorities</b>, only when the law requires it.</>,
              ]}
            />
          </LegalSection>

          <LegalSection n={5} title="What is public">
            <p>
              Nominees&rsquo; names, photos and vote totals are shown on the website during voting. We
              never show who voted or who bought a ticket.
            </p>
          </LegalSection>

          <LegalSection n={6} title="How long we keep it">
            <p>
              We keep your data while it is needed for the event, the vote and the payment, and after
              that only as long as Rwandan tax and accounting rules require. Then we delete it. Contact
              form messages are kept only in our email inbox, for as long as we need them to answer you.
            </p>
          </LegalSection>

          <LegalSection n={7} title="How we protect it">
            <p>
              Our website and server use encrypted connections (HTTPS), access to personal data is
              limited to the people who need it, and staff accounts are protected by passwords.
            </p>
          </LegalSection>

          <LegalSection n={8} title="Your rights">
            <p>You can ask us to:</p>
            <LegalList
              items={[
                "show you the personal data we hold about you;",
                "correct anything that is wrong;",
                "delete your data, unless we must keep it by law (for example payment records);",
                "stop using your data for a purpose you object to.",
              ]}
            />
            <p>
              Write to <a className="text-[var(--orange-accent)] underline" href={`mailto:${brand.email}`}>{brand.email}</a>.
              We will reply as soon as we can. You can also complain to Rwanda&rsquo;s data protection
              supervisory authority.
            </p>
          </LegalSection>

          <LegalSection n={9} title="Changes to this policy">
            <p>
              If we change this policy, we will update it on this page and change the date at the top.
            </p>
          </LegalSection>
        </div>
      </section>
    </>
  );
}
