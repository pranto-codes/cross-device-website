import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminHome } from "@/components/dashboard/admin-home";
import { CreatorHome } from "@/components/dashboard/creator-home";
import { PageTitle, Records, Stats } from "@/components/dashboard/records";
import { Credits, StatusTag } from "@/components/site/bits";
import { Button } from "@/components/ui/button";
import { num } from "@/lib/platform/format";
import { useCurrentUser, usePlatform } from "@/lib/platform/store";
import type { User } from "@/lib/platform/types";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/dashboard/")({
  head: () => pageHead("Dashboard", "Your EDGORA dashboard."),
  component: Page,
});
function Page() {
  const user = useCurrentUser();
  if (!user) return null;
  return user.role === "admin" ? (
    <AdminHome />
  ) : user.role === "creator" ? (
    <CreatorHome user={user} />
  ) : (
    <SupporterHome user={user} />
  );
}
function SupporterHome({ user }: { user: User }) {
  const mine = usePlatform().contributions.filter((c) => c.supporterEmail === user.email);
  const approved = mine.filter((c) => c.status === "approved");
  return (
    <>
      <PageTitle
        action={
          <Button asChild>
            <Link to="/dashboard/explore">Explore Campaigns</Link>
          </Button>
        }
      >
        Hello, {user.name.split(" ")[0]}
      </PageTitle>
      <Stats
        items={[
          { label: "Contributions made", value: mine.length },
          { label: "Waiting for review", value: mine.filter((c) => c.status === "pending").length },
          { label: "Credits contributed", value: num(approved.reduce((n, c) => n + c.amount, 0)) },
        ]}
      />
      <h2 className="mb-4 text-2xl font-bold">Approved contributions</h2>
      <Records
        caption="Approved contributions"
        rows={approved}
        empty="Approved contributions will appear here."
        columns={[
          {
            label: "Campaign",
            cell: (c) => <span className="font-semibold">{c.campaignTitle}</span>,
          },
          { label: "Amount", cell: (c) => <Credits n={c.amount} /> },
          { label: "Creator", cell: (c) => c.creatorName },
          { label: "Status", cell: (c) => <StatusTag status={c.status} /> },
        ]}
      />
    </>
  );
}
