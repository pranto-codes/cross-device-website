import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { Flag, Gift } from "lucide-react";
import { useState } from "react";
import { Credits, DemoNote, StatusTag, StitchBar } from "@/components/site/bits";
import { Field } from "@/components/site/field";
import { SiteLayout } from "@/components/site/layout";
import { RoleChooser } from "@/components/site/roles";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { day, num } from "@/lib/platform/format";
import { coverUrl } from "@/lib/platform/images";
import { contribute, daysLeft, isOpen, reportCampaign } from "@/lib/platform/logic";
import { getSeed } from "@/lib/platform/seed";
import { run, useCurrentUser, usePlatform } from "@/lib/platform/store";
import type { Campaign } from "@/lib/platform/types";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/campaigns/$campaignId")({
  head: ({ params }) => {
    const c = getSeed().campaigns.find(
      (x) => x.id === params.campaignId && x.status === "approved",
    );
    return pageHead(
      c?.title ?? "Campaign",
      c?.story.split("\n")[0] ?? "Campaign details, funding progress and rewards.",
    );
  },
  component: Page,
});

function Page() {
  const { campaignId } = Route.useParams();
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const c = usePlatform().campaigns.find((x) => x.id === campaignId);
  const visible =
    c && (c.status === "approved" || user?.role === "admin" || user?.email === c.creatorEmail);
  if (!visible)
    return (
      <SiteLayout>
        <div className="page py-24 text-center">
          <h1 className="text-3xl font-extrabold">
            {hydrated ? "This campaign is not available" : "Loading campaign"}
          </h1>
          {hydrated && (
            <>
              <p className="mt-2 text-lg text-muted-foreground">
                It may be waiting for review, suspended or deleted.
              </p>
              <Button asChild className="mt-6">
                <Link to="/campaigns">Explore Campaigns</Link>
              </Button>
            </>
          )}
        </div>
      </SiteLayout>
    );
  const left = daysLeft(c.deadline);
  const status = c.status !== "approved" ? c.status : left < 0 ? "closed" : null;
  return (
    <SiteLayout>
      <article className="page grid gap-8 py-8 md:py-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(20rem,1fr)] lg:gap-12">
        <div>
          <img
            src={coverUrl(c, "full")}
            alt=""
            fetchPriority="high"
            className="aspect-[16/10] w-full rounded-md bg-muted object-cover"
          />
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <span className="font-semibold text-primary">{c.category}</span>
            {status && <StatusTag status={status} />}
          </div>
          <h1 className="mt-1 text-4xl font-extrabold leading-tight md:text-5xl">{c.title}</h1>
          <p className="mt-2 text-lg text-muted-foreground">by {c.creatorName}</p>
          <div className="mt-7 max-w-prose space-y-4 whitespace-pre-line text-lg leading-relaxed">
            {c.story}
          </div>
          <section className="mt-9 flex gap-4 border-y py-6">
            <Gift className="mt-1 size-6 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-bold">What supporters receive</h2>
              <p className="mt-1 text-lg">{c.reward}</p>
            </div>
          </section>
          {user?.role === "supporter" && <ReportDialog campaign={c} />}
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-md border bg-card p-6">
            <p className="font-display text-4xl font-extrabold tabular-nums">{num(c.raised)}</p>
            <p className="mb-4 text-muted-foreground">credits raised of {num(c.goal)}</p>
            <StitchBar value={c.raised} max={c.goal} className="h-3.5" />
            <dl className="mt-5 grid grid-cols-2 gap-3 border-b pb-5">
              <div>
                <dt className="text-sm text-muted-foreground">Deadline</dt>
                <dd className="font-semibold">{day(c.deadline)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Smallest pledge</dt>
                <dd className="font-semibold">
                  <Credits n={c.minimum} />
                </dd>
              </div>
            </dl>
            <div className="pt-5">
              {!isOpen(c) ? (
                <p className="text-lg">This campaign is not accepting contributions.</p>
              ) : !user ? (
                <>
                  <h2 className="mb-3 text-xl font-bold">Choose a role to contribute</h2>
                  <RoleChooser />
                </>
              ) : user.role !== "supporter" ? (
                <p className="text-lg">
                  Only supporters can contribute. You are viewing as{" "}
                  {user.role === "admin" ? "an admin" : "a creator"}.
                </p>
              ) : (
                <ContributeForm campaign={c} balance={user.credits} />
              )}
            </div>
          </div>
          <DemoNote className="mt-4">Demo credits only. No real money is used.</DemoNote>
        </aside>
      </article>
    </SiteLayout>
  );
}

function ContributeForm({ campaign: c, balance }: { campaign: Campaign; balance: number }) {
  const [amount, setAmount] = useState(String(c.minimum));
  const [message, setMessage] = useState("");
  const n = Number(amount);
  const error =
    !Number.isInteger(n) || n < c.minimum
      ? `Enter at least ${c.minimum} whole credits.`
      : n > balance
        ? `You have ${balance} credits.`
        : undefined;
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          !error &&
          run(
            (s) => contribute(s, { campaignId: c.id, amount: n, message }),
            "Contribution sent. The creator will review it.",
          )
        )
          setMessage("");
      }}
    >
      <Field label="Contribution amount" error={error} hint={`You have ${num(balance)} credits`}>
        <Input
          type="number"
          inputMode="numeric"
          min={c.minimum}
          max={balance}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </Field>
      <Field label="Message to the creator (optional)">
        <Textarea
          rows={2}
          maxLength={300}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={!!error}>
        Contribute
      </Button>
      {n > balance && (
        <Button asChild variant="outline" className="w-full">
          <Link to="/dashboard/purchase">Get more credits</Link>
        </Button>
      )}
    </form>
  );
}

function ReportDialog({ campaign: c }: { campaign: Campaign }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="mt-4 -ml-3 text-muted-foreground">
          <Flag aria-hidden="true" />
          Report this campaign
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report this campaign</DialogTitle>
          <DialogDescription>
            An admin will read your report and decide what to do.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (run((s) => reportCampaign(s, c.id, reason), "Report added for the admin.")) {
              setOpen(false);
              setReason("");
            }
          }}
        >
          <Field label="What looks wrong?" hint="At least 10 characters">
            <Textarea
              rows={4}
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </Field>
          <Button type="submit" disabled={reason.trim().length < 10}>
            Send report
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
