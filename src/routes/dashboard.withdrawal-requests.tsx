import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, Records } from "@/components/dashboard/records";
import { RoleGate } from "@/components/dashboard/role-gate";
import { Credits, DemoNote } from "@/components/site/bits";
import { Button } from "@/components/ui/button";
import { day, usd } from "@/lib/platform/format";
import { approveWithdrawal } from "@/lib/platform/logic";
import { run, usePlatform } from "@/lib/platform/store";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/dashboard/withdrawal-requests")({
  head: () => pageHead("Withdrawal Requests", "Creators waiting to be paid."),
  component: () => <RoleGate role="admin">{() => <List />}</RoleGate>,
});
function List() {
  return (
    <>
      <PageTitle>Withdrawal Requests</PageTitle>
      <DemoNote className="mb-6">
        Demo only. Payment Success marks a request as paid but sends no money.
      </DemoNote>
      <Records
        caption="Withdrawal requests"
        rows={usePlatform().withdrawals.filter((w) => w.status === "pending")}
        empty="No creator is waiting for a payment."
        columns={[
          { label: "Creator", cell: (w) => <span className="font-semibold">{w.creatorName}</span> },
          { label: "Credits", cell: (w) => <Credits n={w.credits} /> },
          { label: "Amount", cell: (w) => usd(w.amount) },
          {
            label: "Through",
            cell: (w) => (
              <>
                {w.system}
                <span className="block text-sm text-muted-foreground">{w.account}</span>
              </>
            ),
          },
          { label: "Date", cell: (w) => day(w.date) },
          {
            label: "Action",
            cell: (w) => (
              <Button
                size="sm"
                onClick={() => run((s) => approveWithdrawal(s, w.id), "Request marked as paid.")}
              >
                Payment Success
              </Button>
            ),
          },
        ]}
      />
    </>
  );
}
