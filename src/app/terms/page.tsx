import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { LegalIntro, LegalList, LegalSection } from "@/components/Legal";
import { brand } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The rules for buying tickets and voting on the ${brand.name} website.`,
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms of Service"
        image="/images/gallery/agaciro-edition-1/agaciro.jpg"
        height="h-[40vh] md:h-[45vh]"
      />
      <section className="section">
        <div className="container-custom max-w-3xl">
          <LegalIntro updated="29 November 2026">
            <p>
              These terms apply when you buy a ticket or vote on this website or by USSD. They are
              offered by {brand.legalName} (&ldquo;{brand.name}&rdquo;, &ldquo;we&rdquo;). By buying a
              ticket or voting, you agree to them.
            </p>
          </LegalIntro>

          <LegalSection n={1} title="Events and organisers">
            <p>
              Some events and votes on this website are run by other organisers through our platform.
              The organiser named on the event or vote is responsible for the event itself; we handle
              the tickets, votes and payments.
            </p>
          </LegalSection>

          <LegalSection n={2} title="Tickets">
            <LegalList
              items={[
                "Prices are in Rwandan francs (RWF) and are shown before you pay.",
                "After your payment is confirmed, your ticket is emailed to you with its own QR code. Please check that your email address is correct.",
                <><b>Your QR code is your ticket.</b> It lets one person in, once: the first scan at the entrance counts, and the same code cannot be used again. Keep it private and don&rsquo;t share screenshots of it.</>,
                "You may give or sell your ticket to someone else; whoever shows the QR code first gets in. We are not responsible for tickets bought from other people.",
                "Printed tickets sold by hand work the same way as online tickets.",
              ]}
            />
            <p>
              Anyone can check a ticket by scanning its QR code with a phone: it shows whether the ticket
              is valid or already used.
            </p>
          </LegalSection>

          <LegalSection n={3} title="Refunds">
            <p>
              Ticket sales are final. If an event is <b>cancelled</b>, or <b>moved to another date</b>{" "}
              and you cannot attend, you will get your money back. Contact us with your ticket code to
              arrange it.
            </p>
          </LegalSection>

          <LegalSection n={4} title="Voting">
            <LegalList
              items={[
                "You can vote on this website or from any phone by dialing the USSD code shown on the voting page. Your mobile operator may charge for the USSD session.",
                "Votes are bought in packages; each package gives the number of votes shown.",
                <><b>Paid votes are final and are not refunded.</b></>,
                "Fake, automated or fraudulent votes are removed. The organiser checks all votes before announcing the winners, and their decision on the results is final.",
                "Voting closes at the end date shown for the vote; payments made after it closes are not counted.",
              ]}
            />
          </LegalSection>

          <LegalSection n={5} title="Payments">
            <LegalList
              items={[
                "Payments are made by mobile money through our payment provider, Weflexfy. You approve each payment on your phone.",
                "If a payment fails, you are not charged.",
                <>If money left your account but you did not receive your ticket or your votes did not count, contact us with the payment reference and we will sort it out.</>,
              ]}
            />
          </LegalSection>

          <LegalSection n={6} title="Using the website fairly">
            <p>
              Do not try to cheat the voting, copy or fake tickets, or disrupt the website. We may cancel
              tickets or remove votes obtained this way.
            </p>
          </LegalSection>

          <LegalSection n={7} title="Our responsibility">
            <p>
              We do our best to keep the website and payments working. As far as the law allows, we are
              not responsible for losses caused by things outside our control, such as network or
              mobile money outages, or by a lost or shared QR code.
            </p>
          </LegalSection>

          <LegalSection n={8} title="Your data">
            <p>
              How we use your personal data is explained in our{" "}
              <Link className="text-[var(--orange-accent)] underline" href="/privacy">Privacy Policy</Link>.
            </p>
          </LegalSection>

          <LegalSection n={9} title="Law and changes">
            <p>
              These terms are governed by the laws of Rwanda. We may update them; the date at the top
              shows the latest version.
            </p>
          </LegalSection>

          <LegalSection n={10} title="Contact">
            <p>
              {brand.legalName}, {brand.address}, {brand.country}
              <br />
              <a className="text-[var(--orange-accent)] underline" href={`mailto:${brand.email}`}>{brand.email}</a>{" "}
              · {brand.phone}
            </p>
          </LegalSection>
        </div>
      </section>
    </>
  );
}
