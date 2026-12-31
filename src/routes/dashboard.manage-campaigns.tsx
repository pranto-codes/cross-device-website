import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Confirm } from "@/components/dashboard/confirm";
import { PageTitle, Records } from "@/components/dashboard/records";
import { RoleGate } from "@/components/dashboard/role-gate";
import { StatusTag } from "@/components/site/bits";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { day, num } from "@/lib/platform/format";
import { deleteCampaign } from "@/lib/platform/logic";
import { run, usePlatform } from "@/lib/platform/store";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/dashboard/manage-campaigns")({
  head: () => pageHead("Manage Campaigns", "Every campaign and its status."),
  component: () => <RoleGate role="admin">{() => <List />}</RoleGate>,
});
function List() {
  const [status, setStatus] = useState("all");
  const rows = usePlatform().campaigns.filter((c) => status === "all" || c.status === status);
  return (
    <>
      <PageTitle
        action={
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-44" aria-label="Status">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {["pending", "approved", "rejected", "suspended"].map((s) => (
                <SelectItem key={s} value={s} className="capitalize">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      >
        Manage Campaigns
      </PageTitle>
      <Records
        caption="Campaigns"
        rows={rows}
        empty="No campaigns with this status."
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
          {
            label: "Raised",
            cell: (c) => (
              <span className="tabular-nums">
                {num(c.raised)} of {num(c.goal)}
              </span>
            ),
          },
          { label: "Deadline", cell: (c) => day(c.deadline) },
          { label: "Status", cell: (c) => <StatusTag status={c.status} /> },
          {
            label: "Action",
            cell: (c) => (
              <Confirm
                label="Delete"
                name={`Delete ${c.title}`}
                title="Delete this campaign?"
                text="Credits from approved and waiting contributions go back to the supporters."
                onConfirm={() =>
                  run((s) => deleteCampaign(s, c.id), "Campaign deleted and supporters refunded.")
                }
              />
            ),
          },
        ]}
      />
    </>
  );
}
