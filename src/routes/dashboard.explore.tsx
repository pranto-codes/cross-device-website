import { createFileRoute } from "@tanstack/react-router";
import { PageTitle } from "@/components/dashboard/records";
import { RoleGate } from "@/components/dashboard/role-gate";
import { Explore, exploreSearch } from "@/components/site/explore";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/dashboard/explore")({
  validateSearch: exploreSearch,
  head: () => pageHead("Explore Campaigns", "Find campaigns to support."),
  component: Page,
});
function Page() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <RoleGate role="supporter">
      {() => (
        <>
          <PageTitle>Explore Campaigns</PageTitle>
          <Explore
            value={search}
            onChange={(next) => void navigate({ search: next, replace: true, resetScroll: false })}
          />
        </>
      )}
    </RoleGate>
  );
}
