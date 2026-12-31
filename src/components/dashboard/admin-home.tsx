import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { day, num, usd } from "@/lib/platform/format";
import { decideCampaign } from "@/lib/platform/logic";
import { run, usePlatform } from "@/lib/platform/store";
import { PageTitle, Records, Stats } from "./records";

export function AdminHome() {
  const s = usePlatform();
  const paid = s.withdrawals.filter((w) => w.status === "approved");
  const decide = (id: string, approve: boolean) =>
    run(
      (state) => decideCampaign(state, id, approve),
      approve ? "Campaign approved and open to supporters." : "Campaign rejected.",
    );
  return (
    <>
      <PageTitle>Admin overview</PageTitle>
      <Stats
        items={[
          { label: "Supporters", value: s.users.filter((u) => u.role === "supporter").length },
          { label: "Creators", value: s.users.filter((u) => u.role === "creator").length },
          { label: "Available credits", value: num(s.users.reduce((n, u) => n + u.credits, 0)) },
          {
            label: "Payments processed",
            value: s.payments.length + paid.length,
            note: `${s.payments.length} credit orders, ${usd(paid.reduce((n, w) => n + w.amount, 0))} paid to creators`,
          },
        ]}
      />
      <h2 className="mb-4 text-2xl font-bold">Campaign approvals</h2>
      <Records
        caption="Campaigns waiting for approval"
        rows={s.campaigns.filter((c) => c.status === "pending")}
        empty="No campaign is waiting for approval."
        columns={[
          {
            label: "Campaign",
            cell: (c) => (
              <Link
                to="/campaigns/$campaignId"
                params={{ campaignId: c.id }}
                className="font-semibold hover:text-primary hover:underline"
              >
                {c.title}
              </Link>
            ),
          },
          { label: "Creator", cell: (c) => c.creatorName },
          { label: "Goal", cell: (c) => <span className="tabular-nums">{num(c.goal)}</span> },
          { label: "Deadline", cell: (c) => day(c.deadline) },
          {
            label: "Actions",
            cell: (c) => (
              <span className="flex flex-wrap justify-end gap-2 md:justify-start">
                <Button size="sm" onClick={() => decide(c.id, true)}>
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive"
                  onClick={() => decide(c.id, false)}
                >
                  Reject
                </Button>
              </span>
            ),
          },
        ]}
      />
    </>
  );
}
