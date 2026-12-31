import { createFileRoute } from "@tanstack/react-router";
import { Explore, exploreSearch } from "@/components/site/explore";
import { SiteLayout } from "@/components/site/layout";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/campaigns/")({
  validateSearch: exploreSearch,
  head: () =>
    pageHead(
      "Explore Campaigns",
      "Find open campaigns by category, deadline, funding goal and progress.",
    ),
  component: Page,
});
function Page() {
  const navigate = Route.useNavigate();
  return (
    <SiteLayout>
      <div className="page py-10 md:py-14">
        <h1 className="mb-7 text-4xl font-extrabold md:text-5xl">Explore Campaigns</h1>
        <Explore
          value={Route.useSearch()}
          onChange={(search) => void navigate({ search, replace: true, resetScroll: false })}
        />
      </div>
    </SiteLayout>
  );
}
