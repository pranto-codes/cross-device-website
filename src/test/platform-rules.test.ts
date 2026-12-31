import { beforeEach, describe, expect, it } from "vitest";
import * as rules from "@/lib/platform/logic";
import { getSeed } from "@/lib/platform/seed";
import type { PlatformState } from "@/lib/platform/types";

const as = (s: PlatformState, id: string): PlatformState => ({ ...s, sessionUserId: id });
const credits = (s: PlatformState, id = "u-nadia") => s.users.find((u) => u.id === id)!.credits;
const raised = (s: PlatformState, id = "garden") => s.campaigns.find((c) => c.id === id)!.raised;

describe("platform rules", () => {
  let start: PlatformState;
  let sent: PlatformState;
  let id: string;
  beforeEach(() => {
    start = as(getSeed(), "u-nadia");
    sent = rules.contribute(start, { campaignId: "garden", amount: 100, message: "" });
    id = sent.contributions[0]!.id;
  });

  it("sets credits aside but does not raise the campaign while pending", () => {
    expect(credits(sent)).toBe(credits(start) - 100);
    expect(raised(sent)).toBe(raised(start));
    expect(sent.notifications[0]!.toEmail).toBe("amara.osei@example.com");
  });
  it("approving raises the campaign once", () => {
    const done = rules.reviewContribution(as(sent, "u-amara"), id, true);
    expect(raised(done)).toBe(raised(start) + 100);
    expect(() => rules.reviewContribution(done, id, true)).toThrow(rules.RuleError);
  });
  it("rejecting refunds the supporter once", () => {
    const done = rules.reviewContribution(as(sent, "u-amara"), id, false);
    expect(credits(done)).toBe(credits(start));
    expect(raised(done)).toBe(raised(start));
    expect(() => rules.reviewContribution(done, id, false)).toThrow(rules.RuleError);
  });
  it("only the campaign's creator can review", () => {
    expect(() => rules.reviewContribution(as(sent, "u-rafiq"), id, true)).toThrow(rules.RuleError);
    expect(() => rules.reviewContribution(sent, id, true)).toThrow(rules.RuleError);
  });
  it("refuses too few credits, below-minimum amounts and closed or unapproved campaigns", () => {
    for (const [campaignId, amount] of [
      ["garden", 9999],
      ["garden", 1],
      ["film", 50],
      ["shelter", 50],
    ] as const)
      expect(() => rules.contribute(start, { campaignId, amount, message: "" })).toThrow(
        rules.RuleError,
      );
  });
  it("deleting a campaign refunds its approved and pending contributions", () => {
    const done = rules.deleteCampaign(as(start, "u-amara"), "boat");
    expect(credits(done)).toBe(credits(start) + 70);
    const pending = rules.deleteCampaign(as(sent, "u-amara"), "garden");
    expect(credits(pending)).toBe(credits(start) + 20);
  });
  it("withdraws at 20 credits per dollar, from 200 credits, within the balance", () => {
    const rafiq = as(start, "u-rafiq");
    const ask = (n: number) =>
      rules.requestWithdrawal(rafiq, { credits: n, system: "bKash", account: "1" });
    expect(ask(500).withdrawals[0]).toMatchObject({ amount: 25, status: "pending" });
    expect(ask(200).withdrawals[0]!.amount).toBe(10);
    expect(() => ask(199)).toThrow(rules.RuleError);
    expect(() =>
      ask(rules.creatorBalance(rafiq, "rafiq.hossain@example.com").available + 1),
    ).toThrow(rules.RuleError);
  });
  it("paying a withdrawal lowers raised credits by the credits, once", () => {
    const email = "rafiq.hossain@example.com";
    const done = rules.approveWithdrawal(as(start, "u-farhana"), "w-1");
    expect(rules.creatorBalance(done, email).current).toBe(
      rules.creatorBalance(start, email).current - 1000,
    );
    expect(() => rules.approveWithdrawal(done, "w-1")).toThrow(rules.RuleError);
  });
  it("one order adds its credits exactly once", () => {
    const once = rules.addDemoCredits(start, "order", 300);
    expect(credits(rules.addDemoCredits(once, "order", 300))).toBe(credits(start) + 300);
  });
  it("new campaigns wait for an admin before supporters see them", () => {
    const open = (s: PlatformState) => s.campaigns.filter(rules.isOpen).map((c) => c.id);
    expect(open(start)).not.toContain("shelter");
    expect(open(rules.decideCampaign(as(start, "u-farhana"), "shelter", true))).toContain(
      "shelter",
    );
    expect(() => rules.decideCampaign(start, "shelter", true)).toThrow(rules.RuleError);
    expect(open(rules.suspendCampaign(as(start, "u-farhana"), "garden"))).not.toContain("garden");
  });
});
