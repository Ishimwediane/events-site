import Image from "next/image";
import Link from "next/link";
import { Check, Trophy, Vote } from "lucide-react";
import ScrollReveal from "./ScrollReveal";
import LeadingNominees, { topNominees } from "./LeadingNominees";
import { getCampaignByName, isCampaignClosed } from "@/lib/api";
import { cashAwards, isEnabled } from "@/config/site";

/**
 * Homepage announcement for Edition 3's Top 3 Voting Cash Awards, in the same
 * layout as the upcoming-event call (flyer left, details right). Hidden when
 * `cashAwards.open` is false.
 */
export default async function CashAwardsSection() {
  if (!cashAwards.open || !isEnabled("voting")) return null;

  // The live leaderboard (the API answers are cached for a minute).
  const campaign = await getCampaignByName(cashAwards.votePath.replace(/^\/voting\//, "")).catch(() => null);
  const leaders = campaign ? topNominees(campaign) : [];
  // After the close (status FINISHED or end date passed): the final result.
  const closed = campaign ? isCampaignClosed(campaign) : false;

  const [firstWord, ...rest] = cashAwards.title.split(" ");

  return (
    <section className="py-20 bg-white relative overflow-hidden" id="cash-awards">
      <div className="absolute top-0 left-0 w-64 h-64 bg-[var(--orange-accent)]/5 rounded-full blur-3xl -ml-32 -mt-32" />

      <div className="container-custom lg:max-w-[1360px] relative z-10">
        {/* items-stretch: the image panel is as tall as the text beside it,
            the way the poster used to be. */}
        <div className="flex flex-col lg:flex-row lg:items-stretch gap-10 xl:gap-14">
          <div className="w-full lg:w-[55%]">
            <ScrollReveal animation="slideInLeft" className="h-full">
              <div className="h-full max-w-2xl lg:max-w-none mx-auto rounded-2xl shadow-xl border border-[var(--orange-accent)]/15 bg-gradient-to-br from-[var(--orange-accent)]/15 via-[var(--orange-accent)]/5 to-white p-5 md:p-8 flex flex-col justify-center gap-5">
                <p className="text-center text-[var(--primary-blue)] font-heading font-bold text-lg md:text-2xl">
                  {closed ? (
                    <>
                      Voting is closed: <span className="text-[var(--orange-accent)]">the winners</span>
                    </>
                  ) : (
                    <>
                      Who is leading <span className="text-[var(--orange-accent)]">right now</span>
                    </>
                  )}
                </p>
                {leaders.length > 0 ? (
                  <>
                    <LeadingNominees
                      leaders={leaders}
                      href={cashAwards.votePath}
                      title={closed ? "Final results" : "Leading nominees"}
                      prizes={closed ? cashAwards.prizes : undefined}
                    />
                    <p className="text-center text-gray-500 text-xs md:text-sm">
                      {closed
                        ? "Top 5 nominees by final votes. Thank you to everyone who voted."
                        : "Top 5 nominees by votes, updated every minute. Every vote can change the ranking."}
                    </p>
                  </>
                ) : (
                  // No votes yet, or the voting service did not answer: the prize poster.
                  <div className="bg-white rounded-xl overflow-hidden shadow-lg max-w-md mx-auto">
                    <Image
                      src={cashAwards.flyer}
                      alt={cashAwards.flyerAlt}
                      width={1600}
                      height={1600}
                      sizes="(min-width: 1024px) 450px, 100vw"
                      className="w-full h-auto"
                    />
                  </div>
                )}
              </div>
            </ScrollReveal>
          </div>

          <div className="w-full lg:w-[45%] text-center lg:text-left lg:py-4">
            <ScrollReveal animation="slideInRight">
              <h2 className="text-[var(--orange-accent)] text-[10px] md:text-xs font-semibold tracking-[0.3em] uppercase mb-4 inline-block relative pb-2 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-8 after:h-px after:bg-[var(--orange-accent)]/30">
                {cashAwards.edition}
              </h2>

              <p className="text-2xl md:text-4xl font-bold text-[var(--primary-blue)] mb-4 leading-tight font-heading">
                {firstWord}{" "}
                {rest.length > 0 && <span className="text-[var(--orange-accent)]">{rest.join(" ")}</span>}
              </p>
              <p className="text-gray-600 text-sm md:text-base mb-8">{cashAwards.intro}</p>

              <ul className="space-y-2 mb-8 text-left">
                {cashAwards.prizes.map((prize) => (
                  <li
                    key={prize.place}
                    className="flex items-center justify-between gap-4 rounded-lg bg-[var(--orange-accent)]/10 px-4 py-2.5"
                  >
                    <span className="text-sm text-[var(--primary-blue)]">
                      <span className="font-bold">{prize.place}</span>{" "}
                      <span className="text-gray-600">· {prize.name}</span>
                    </span>
                    <span className="font-bold text-[var(--primary-blue)] whitespace-nowrap">{prize.amount}</span>
                  </li>
                ))}
              </ul>

              <p className="text-[var(--primary-blue)] text-sm font-semibold mb-3 text-left">How it works</p>
              <ul className="space-y-3 text-gray-600 text-sm leading-relaxed text-left mb-10">
                {cashAwards.rules.map((rule) => (
                  <li key={rule} className="flex items-start gap-3">
                    <Check className="w-4 h-4 mt-1 shrink-0 text-[var(--orange-accent)]" />
                    {rule}
                  </li>
                ))}
              </ul>

              <div className="flex justify-center lg:justify-start">
                <Link
                  href={cashAwards.votePath}
                  className="bg-[var(--orange-accent)] hover:opacity-90 text-white font-bold px-8 py-3 rounded-lg transition-all duration-300 shadow-xl flex items-center gap-2 text-[9px] tracking-[.3em] uppercase"
                >
                  {closed ? <Trophy className="w-5 h-5" /> : <Vote className="w-5 h-5" />}
                  {closed ? "See full results" : "Vote now"}
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
