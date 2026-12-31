import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { day, num } from "@/lib/platform/format";
import { coverUrl } from "@/lib/platform/images";
import { daysLeft } from "@/lib/platform/logic";
import type { Campaign } from "@/lib/platform/types";
import { StitchBar } from "./bits";

export function CampaignCard({ campaign: c }: { campaign: Campaign }) {
  const left = daysLeft(c.deadline);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-md border bg-card">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <img
          src={coverUrl(c)}
          alt=""
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute left-0 top-4 bg-marigold px-3 py-0.5 text-sm font-semibold text-marigold-foreground">
          {c.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-bold leading-snug">{c.title}</h3>
        <p className="mt-1 text-muted-foreground">by {c.creatorName}</p>
        <div className="mt-auto pt-5">
          <StitchBar value={c.raised} max={c.goal} />
          <p className="mt-2 flex justify-between gap-3 tabular-nums">
            <span>
              <strong>{num(c.raised)}</strong> raised
            </span>
            <span className="text-muted-foreground">goal {num(c.goal)}</span>
          </p>
          <div className="mt-3 flex items-center justify-between gap-3 border-t pt-3">
            <span className="text-sm text-muted-foreground">
              {day(c.deadline)}
              <br />
              {left === 0 ? "Last day" : `${left} ${left === 1 ? "day" : "days"} left`}
            </span>
            <Link
              to="/campaigns/$campaignId"
              params={{ campaignId: c.id }}
              aria-label={`View details of ${c.title}`}
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
            >
              View Details <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
