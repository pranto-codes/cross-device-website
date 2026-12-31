import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, Records } from "@/components/dashboard/records";
import { RoleGate } from "@/components/dashboard/role-gate";
import { Credits, StatusTag } from "@/components/site/bits";
import { day, usd } from "@/lib/platform/format";
import { useCurrentUser, usePlatform } from "@/lib/platform/store";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/dashboard/payments")({
  head: () => pageHead("Payment History", "Your payments on EDGORA."),
  component: Page,
});
function Page() {
  const user = useCurrentUser();
  const { payments, withdrawals } = usePlatform();
  if (user?.role === "supporter")
    return (
      <>
        <PageTitle>Payment History</PageTitle>
        <Records
          caption="Credit purchases"
          rows={payments.filter((p) => p.supporterEmail === user.email)}
          empty="Credits you buy will be listed here."
          columns={[
            { label: "Date", cell: (p) => day(p.date) },
            { label: "Credits", cell: (p) => <Credits n={p.credits} /> },
            { label: "Package price", cell: (p) => usd(p.price) },
            { label: "Payment", cell: (p) => p.method },
          ]}
        />
      </>
    );
  return (
    <RoleGate role="creator">
      {(creator) => (
        <>
          <PageTitle>Payment History</PageTitle>
          <Records
            caption="Withdrawals"
            rows={withdrawals.filter(
              (w) => w.creatorEmail === creator.email && w.status === "approved",
            )}
            empty="Paid withdrawals will be listed here."
            columns={[
              { label: "Requested", cell: (w) => day(w.date) },
              { label: "Credits", cell: (w) => <Credits n={w.credits} /> },
              { label: "Amount", cell: (w) => <strong>{usd(w.amount)}</strong> },
              { label: "Paid through", cell: (w) => w.system },
              { label: "Status", cell: (w) => <StatusTag status={w.status} /> },
            ]}
          />
        </>
      )}
    </RoleGate>
  );
}
