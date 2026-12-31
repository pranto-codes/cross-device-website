import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Credits } from "@/components/site/bits";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { day, num } from "@/lib/platform/format";
import { isOpen, reviewContribution } from "@/lib/platform/logic";
import { run, usePlatform } from "@/lib/platform/store";
import type { User } from "@/lib/platform/types";
import { PageTitle, Records, Stats } from "./records";

export function CreatorHome({ user }: { user: User }) {
  const { campaigns, contributions } = usePlatform();
  const [viewing, setViewing] = useState<string | null>(null);
  const mine = campaigns.filter((c) => c.creatorEmail === user.email);
  const waiting = contributions.filter(
    (c) => c.creatorEmail === user.email && c.status === "pending",
  );
  const item = waiting.find((c) => c.id === viewing);
  const review = (id: string, approve: boolean) => {
    if (
      run(
        (s) => reviewContribution(s, id, approve),
        approve ? "Approved and added to the campaign." : "Rejected and refunded to the supporter.",
      )
    )
      setViewing(null);
  };
  return (
    <>
      <PageTitle
        action={
          <Button asChild>
            <Link to="/dashboard/add-campaign">Add New Campaign</Link>
          </Button>
        }
      >
        Hello, {user.name.split(" ")[0]}
      </PageTitle>
      <Stats
        items={[
          { label: "Campaigns launched", value: mine.length },
          { label: "Active campaigns", value: mine.filter(isOpen).length },
          { label: "Credits raised", value: num(mine.reduce((n, c) => n + c.raised, 0)) },
        ]}
      />
      <h2 className="mb-4 text-2xl font-bold">Contributions to review</h2>
      <Records
        caption="Contributions to review"
        rows={waiting}
        empty="You have reviewed every contribution."
        columns={[
          {
            label: "Supporter",
            cell: (c) => <span className="font-semibold">{c.supporterName}</span>,
          },
          { label: "Campaign", cell: (c) => c.campaignTitle },
          { label: "Amount", cell: (c) => <Credits n={c.amount} /> },
          {
            label: "Actions",
            cell: (c) => (
              <span className="flex flex-wrap justify-end gap-2 md:justify-start">
                <Button size="sm" variant="outline" onClick={() => setViewing(c.id)}>
                  View Contribution
                </Button>
                <Button size="sm" onClick={() => review(c.id, true)}>
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive"
                  onClick={() => review(c.id, false)}
                >
                  Reject
                </Button>
              </span>
            ),
          },
        ]}
      />
      <Dialog open={!!item} onOpenChange={(open) => !open && setViewing(null)}>
        {item && (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {item.supporterName} contributed {num(item.amount)} credits
              </DialogTitle>
              <DialogDescription>
                {item.campaignTitle}, {day(item.date)}
              </DialogDescription>
            </DialogHeader>
            <p className="border-l-4 border-marigold bg-accent px-4 py-3 text-lg text-accent-foreground">
              {item.message || "No message was left."}
            </p>
            <p className="text-muted-foreground">{item.supporterEmail}</p>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                className="text-destructive"
                onClick={() => review(item.id, false)}
              >
                Reject and refund
              </Button>
              <Button onClick={() => review(item.id, true)}>Approve</Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
