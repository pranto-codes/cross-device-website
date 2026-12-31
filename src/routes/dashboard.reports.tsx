import { createFileRoute } from "@tanstack/react-router";
import { Confirm } from "@/components/dashboard/confirm";
import { PageTitle, Records } from "@/components/dashboard/records";
import { RoleGate } from "@/components/dashboard/role-gate";
import { StatusTag } from "@/components/site/bits";
import { day } from "@/lib/platform/format";
import { deleteCampaign, suspendCampaign } from "@/lib/platform/logic";
import { run, usePlatform } from "@/lib/platform/store";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/dashboard/reports")({
  head: () => pageHead("Reports", "Campaigns supporters have reported."),
  component: () => <RoleGate role="admin">{() => <List />}</RoleGate>,
});
function List() {
  const { reports, campaigns } = usePlatform();
  const suspended = (id: string) => campaigns.find((c) => c.id === id)?.status === "suspended";
  return (
    <>
      <PageTitle>Reports</PageTitle>
      <Records
        caption="Reported campaigns"
        rows={reports}
        empty="No campaign has been reported."
        columns={[
          { label: "Reporter", cell: (r) => r.reporterName },
          {
            label: "Campaign",
            cell: (r) => <span className="font-semibold">{r.campaignTitle}</span>,
          },
          { label: "Reason", cell: (r) => r.reason },
          { label: "Date", cell: (r) => <span className="whitespace-nowrap">{day(r.date)}</span> },
          {
            label: "Actions",
            cell: (r) => (
              <span className="flex flex-wrap items-center justify-end gap-2 md:justify-start">
                {suspended(r.campaignId) ? (
                  <StatusTag status="suspended" />
                ) : (
                  <Confirm
                    label="Suspend"
                    title="Suspend this campaign?"
                    text="Supporters will no longer find it or contribute to it."
                    onConfirm={() =>
                      run((s) => suspendCampaign(s, r.campaignId), "Campaign suspended.")
                    }
                  />
                )}
                <Confirm
                  label="Delete"
                  title="Delete this campaign?"
                  text="Credits from approved and waiting contributions go back to the supporters."
                  onConfirm={() =>
                    run(
                      (s) => deleteCampaign(s, r.campaignId),
                      "Campaign deleted and supporters refunded.",
                    )
                  }
                />
              </span>
            ),
          },
        ]}
      />
    </>
  );
}
