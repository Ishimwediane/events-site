import Link from "next/link";
import type { PublicCampaign } from "@/lib/api";

export type Leader = { id: string; name: string; category: string; votes: number };

/** The campaign's nominees with the most votes, across all categories. */
export function topNominees(campaign: PublicCampaign, count = 5): Leader[] {
  return campaign.categories
    .flatMap((c) => c.nominees.map((n) => ({ id: n.id, name: n.name, category: c.name, votes: n.votes })))
    .filter((n) => n.votes > 0)
    .sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name))
    .slice(0, count);
}

/**
 * "Leading nominees": the live top 5 by votes, in the look of the admin
 * dashboard card (name · category, votes, a bar against the leader).
 */
export default function LeadingNominees({ leaders, href }: { leaders: Leader[]; href: string }) {
  const most = Math.max(1, ...leaders.map((l) => l.votes));
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-5 md:p-6 text-left">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-bold text-[var(--primary-blue)] text-base md:text-lg">Leading nominees</h3>
        <Link href={href} className="text-xs md:text-sm font-semibold text-[var(--primary-blue)] hover:text-[var(--orange-accent)]">
          See all
        </Link>
      </div>
      <ol className="space-y-3.5">
        {leaders.map((l) => (
          <li key={l.id}>
            <div className="flex items-baseline justify-between gap-3 text-xs md:text-sm">
              <p className="min-w-0 truncate">
                <span className="font-bold text-[var(--primary-blue)]">{l.name}</span>
                <span className="text-gray-500"> · {l.category}</span>
              </p>
              <span className="font-bold text-[var(--primary-blue)] tabular-nums">{l.votes.toLocaleString("en-US")}</span>
            </div>
            <div className="mt-1.5 h-1.5 md:h-2 rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--orange-accent)]"
                style={{ width: `${Math.max(3, (l.votes / most) * 100)}%` }}
              />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
