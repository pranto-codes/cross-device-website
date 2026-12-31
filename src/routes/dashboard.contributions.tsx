import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { PageTitle, Records } from "@/components/dashboard/records";
import { RoleGate } from "@/components/dashboard/role-gate";
import { Credits, StatusTag } from "@/components/site/bits";
import { Button } from "@/components/ui/button";
import { day } from "@/lib/platform/format";
import { usePlatform } from "@/lib/platform/store";
import { pageHead } from "@/lib/site";

const PER_PAGE = 5;
export const Route = createFileRoute("/dashboard/contributions")({
  validateSearch: z.object({ page: z.number().int().default(1).catch(1) }),
  head: () => pageHead("My Contributions", "Every contribution you made and its status."),
  component: () => <RoleGate role="supporter">{(user) => <List email={user.email} />}</RoleGate>,
});
function List({ email }: { email: string }) {
  const { page: asked } = Route.useSearch();
  const mine = usePlatform()
    .contributions.filter((c) => c.supporterEmail === email)
    .sort((a, b) => b.date.localeCompare(a.date));
  const pages = Math.max(1, Math.ceil(mine.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, asked));
  return (
    <>
      <PageTitle>My Contributions</PageTitle>
      <Records
        caption="My contributions"
        rows={mine.slice((page - 1) * PER_PAGE, page * PER_PAGE)}
        empty="You have not contributed yet."
        columns={[
          {
            label: "Campaign",
            cell: (c) => <span className="font-semibold">{c.campaignTitle}</span>,
          },
          { label: "Creator", cell: (c) => c.creatorName },
          { label: "Amount", cell: (c) => <Credits n={c.amount} /> },
          { label: "Date", cell: (c) => day(c.date) },
          { label: "Status", cell: (c) => <StatusTag status={c.status} /> },
        ]}
      />
      {pages > 1 && (
        <nav
          aria-label="Contribution pages"
          className="mt-5 flex items-center justify-between gap-3"
        >
          <Button asChild={page > 1} variant="outline" disabled={page === 1}>
            {page > 1 ? (
              <Link to="/dashboard/contributions" search={{ page: page - 1 }}>
                Previous
              </Link>
            ) : (
              "Previous"
            )}
          </Button>
          <span>
            Page {page} of {pages}
          </span>
          <Button asChild={page < pages} variant="outline" disabled={page === pages}>
            {page < pages ? (
              <Link to="/dashboard/contributions" search={{ page: page + 1 }}>
                Next
              </Link>
            ) : (
              "Next"
            )}
          </Button>
        </nav>
      )}
    </>
  );
}
