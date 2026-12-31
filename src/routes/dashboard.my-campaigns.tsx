import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Confirm } from "@/components/dashboard/confirm";
import { PageTitle, Records } from "@/components/dashboard/records";
import { RoleGate } from "@/components/dashboard/role-gate";
import { StatusTag } from "@/components/site/bits";
import { Field } from "@/components/site/field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { day, num } from "@/lib/platform/format";
import { daysLeft, deleteCampaign, updateCampaign } from "@/lib/platform/logic";
import { run, usePlatform } from "@/lib/platform/store";
import type { Campaign } from "@/lib/platform/types";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/dashboard/my-campaigns")({
  head: () => pageHead("My Campaigns", "Your campaigns, their progress and their status."),
  component: () => <RoleGate role="creator">{(user) => <List email={user.email} />}</RoleGate>,
});
function List({ email }: { email: string }) {
  const mine = usePlatform()
    .campaigns.filter((c) => c.creatorEmail === email)
    .sort((a, b) => b.deadline.localeCompare(a.deadline));
  return (
    <>
      <PageTitle
        action={
          <Button asChild>
            <Link to="/dashboard/add-campaign">Add New Campaign</Link>
          </Button>
        }
      >
        My Campaigns
      </PageTitle>
      <Records
        caption="My campaigns"
        rows={mine}
        empty="You have no campaigns yet."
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
          { label: "Category", cell: (c) => c.category },
          {
            label: "Raised",
            cell: (c) => (
              <span className="tabular-nums">
                {num(c.raised)} of {num(c.goal)}
              </span>
            ),
          },
          { label: "Deadline", cell: (c) => day(c.deadline) },
          {
            label: "Status",
            cell: (c) => (
              <StatusTag
                status={c.status === "approved" && daysLeft(c.deadline) < 0 ? "closed" : c.status}
              />
            ),
          },
          {
            label: "Actions",
            cell: (c) => (
              <span className="flex flex-wrap justify-end gap-2 md:justify-start">
                <Edit campaign={c} />
                <Confirm
                  label="Delete"
                  name={`Delete ${c.title}`}
                  title="Delete this campaign?"
                  text="Credits from approved and waiting contributions go back to the supporters."
                  onConfirm={() =>
                    run((s) => deleteCampaign(s, c.id), "Campaign deleted and supporters refunded.")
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
function Edit({ campaign: c }: { campaign: Campaign }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState({ title: c.title, story: c.story, reward: c.reward });
  const missing = !v.title.trim() || !v.story.trim() || !v.reward.trim();
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setV({ title: c.title, story: c.story, reward: c.reward });
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" aria-label={`Update ${c.title}`}>
          Update
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Update campaign</DialogTitle>
          <DialogDescription>You can change the title, story and reward.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (run((s) => updateCampaign(s, c.id, v), "Campaign updated.")) setOpen(false);
          }}
        >
          <Field label="Campaign title">
            <Input value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} />
          </Field>
          <Field label="Campaign story">
            <Textarea
              rows={7}
              value={v.story}
              onChange={(e) => setV({ ...v, story: e.target.value })}
            />
          </Field>
          <Field label="Reward">
            <Input value={v.reward} onChange={(e) => setV({ ...v, reward: e.target.value })} />
          </Field>
          <Button type="submit" disabled={missing}>
            Save changes
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
