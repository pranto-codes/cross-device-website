import type { Campaign, Category, Notification, PlatformState, Role, User } from "./types";

/** Business rules as pure functions: (state, input) => next state. A broken rule throws RuleError. */
export class RuleError extends Error {}

export const INITIAL_CREDITS: Record<"supporter" | "creator", number> = {
  supporter: 50,
  creator: 20,
};
export const CREDITS_PER_DOLLAR_WITHDRAWN = 20;
export const MIN_WITHDRAWAL = 200;
export const PACKAGES = [
  { credits: 100, price: 10 },
  { credits: 300, price: 25 },
  { credits: 800, price: 60 },
  { credits: 1500, price: 110 },
] as const;

const newId = () => crypto.randomUUID();
const now = () => new Date().toISOString();
export const today = () => now().slice(0, 10);
export const daysLeft = (deadline: string) =>
  Math.round((Date.parse(deadline) - Date.parse(today())) / 86_400_000);

export const currentUser = (s: PlatformState): User | null =>
  s.users.find((u) => u.id === s.sessionUserId) ?? null;
export const isOpen = (c: Campaign) => c.status === "approved" && daysLeft(c.deadline) >= 0;

function actor(s: PlatformState, role: Role): User {
  const user = currentUser(s);
  if (!user || user.role !== role) throw new RuleError(`Only a ${role} can do this.`);
  return user;
}
function find<T extends { id: string }>(list: T[], id: string, what: string): T {
  const item = list.find((x) => x.id === id);
  if (!item) throw new RuleError(`That ${what} no longer exists.`);
  return item;
}
const replace = <T extends { id: string }>(list: T[], item: T) =>
  list.map((x) => (x.id === item.id ? item : x));
const addCredits = (users: User[], email: string, amount: number) =>
  users.map((u) => (u.email === email ? { ...u, credits: u.credits + amount } : u));
function notify(
  s: PlatformState,
  toEmail: string,
  message: string,
  actionRoute: Notification["actionRoute"],
): PlatformState {
  return {
    ...s,
    notifications: [
      { id: newId(), toEmail, message, actionRoute, time: now() },
      ...s.notifications,
    ],
  };
}

/** Credits are set aside when the contribution is sent, so they cannot be spent twice while it waits. */
export function contribute(
  s: PlatformState,
  input: { campaignId: string; amount: number; message: string },
): PlatformState {
  const user = actor(s, "supporter");
  const c = find(s.campaigns, input.campaignId, "campaign");
  if (!isOpen(c)) throw new RuleError("This campaign is not accepting contributions.");
  if (!Number.isInteger(input.amount) || input.amount < c.minimum)
    throw new RuleError(`The smallest contribution is ${c.minimum} credits, in whole credits.`);
  if (input.amount > user.credits)
    throw new RuleError(`You have ${user.credits} credits. Get more credits or contribute less.`);
  const next: PlatformState = {
    ...s,
    users: addCredits(s.users, user.email, -input.amount),
    contributions: [
      {
        id: newId(),
        campaignId: c.id,
        campaignTitle: c.title,
        amount: input.amount,
        message: input.message.trim(),
        supporterEmail: user.email,
        supporterName: user.name,
        creatorEmail: c.creatorEmail,
        creatorName: c.creatorName,
        date: now(),
        status: "pending",
      },
      ...s.contributions,
    ],
  };
  return notify(
    next,
    c.creatorEmail,
    `${user.name} contributed ${input.amount} credits to ${c.title}. Review it now.`,
    "/dashboard",
  );
}

export function reviewContribution(s: PlatformState, id: string, approve: boolean): PlatformState {
  const user = actor(s, "creator");
  const item = find(s.contributions, id, "contribution");
  if (item.creatorEmail !== user.email)
    throw new RuleError("This contribution belongs to another creator.");
  if (item.status !== "pending") throw new RuleError("This contribution was already reviewed.");
  const next: PlatformState = {
    ...s,
    contributions: replace(s.contributions, { ...item, status: approve ? "approved" : "rejected" }),
    campaigns: approve
      ? s.campaigns.map((c) =>
          c.id === item.campaignId ? { ...c, raised: c.raised + item.amount } : c,
        )
      : s.campaigns,
    users: approve ? s.users : addCredits(s.users, item.supporterEmail, item.amount),
  };
  return notify(
    next,
    item.supporterEmail,
    approve
      ? `Your contribution of ${item.amount} credits to ${item.campaignTitle} was approved by ${user.name}.`
      : `Your contribution of ${item.amount} credits to ${item.campaignTitle} was declined by ${user.name}. The credits are back in your balance.`,
    "/dashboard/contributions",
  );
}

export interface CampaignInput {
  title: string;
  story: string;
  category: Category;
  goal: number;
  minimum: number;
  deadline: string;
  reward: string;
  image: string;
}
export function addCampaign(
  s: PlatformState,
  input: CampaignInput,
  id: string = newId(),
): PlatformState {
  const user = actor(s, "creator");
  if (daysLeft(input.deadline) < 1) throw new RuleError("Choose a deadline after today.");
  if (input.minimum > input.goal)
    throw new RuleError("The smallest contribution cannot be larger than the goal.");
  return {
    ...s,
    campaigns: [
      {
        ...input,
        id,
        creatorEmail: user.email,
        creatorName: user.name,
        raised: 0,
        status: "pending",
      },
      ...s.campaigns,
    ],
  };
}

export function updateCampaign(
  s: PlatformState,
  id: string,
  input: { title: string; story: string; reward: string },
): PlatformState {
  const user = actor(s, "creator");
  const c = find(s.campaigns, id, "campaign");
  if (c.creatorEmail !== user.email)
    throw new RuleError("This campaign belongs to another creator.");
  return {
    ...s,
    campaigns: replace(s.campaigns, {
      ...c,
      title: input.title,
      story: input.story,
      reward: input.reward,
    }),
  };
}

/** Approved contributions are refunded, and so are pending ones: their credits were already set aside. */
function removeCampaign(s: PlatformState, id: string): PlatformState {
  const refunds = s.contributions.filter(
    (x) => x.campaignId === id && (x.status === "approved" || x.status === "pending"),
  );
  return {
    ...s,
    campaigns: s.campaigns.filter((c) => c.id !== id),
    reports: s.reports.filter((r) => r.campaignId !== id),
    users: refunds.reduce((users, r) => addCredits(users, r.supporterEmail, r.amount), s.users),
    contributions: s.contributions.map((x) =>
      refunds.includes(x) ? { ...x, status: "refunded" as const } : x,
    ),
  };
}
export function deleteCampaign(s: PlatformState, id: string): PlatformState {
  const user = currentUser(s);
  const c = find(s.campaigns, id, "campaign");
  if (user?.role !== "admin" && !(user?.role === "creator" && c.creatorEmail === user.email))
    throw new RuleError("You cannot delete this campaign.");
  return removeCampaign(s, id);
}

export function decideCampaign(s: PlatformState, id: string, approve: boolean): PlatformState {
  actor(s, "admin");
  const c = find(s.campaigns, id, "campaign");
  if (c.status !== "pending") throw new RuleError("This campaign was already reviewed.");
  return notify(
    { ...s, campaigns: replace(s.campaigns, { ...c, status: approve ? "approved" : "rejected" }) },
    c.creatorEmail,
    approve
      ? `${c.title} was approved and is now open to supporters.`
      : `${c.title} was not approved.`,
    "/dashboard/my-campaigns",
  );
}
export function suspendCampaign(s: PlatformState, id: string): PlatformState {
  actor(s, "admin");
  const c = find(s.campaigns, id, "campaign");
  return { ...s, campaigns: replace(s.campaigns, { ...c, status: "suspended" }) };
}

export function creatorBalance(s: PlatformState, email: string) {
  const raised = s.campaigns
    .filter((c) => c.creatorEmail === email)
    .reduce((n, c) => n + c.raised, 0);
  const mine = s.withdrawals.filter((w) => w.creatorEmail === email);
  const paid = mine.filter((w) => w.status === "approved").reduce((n, w) => n + w.credits, 0);
  const requested = mine.filter((w) => w.status === "pending").reduce((n, w) => n + w.credits, 0);
  return {
    raised,
    paid,
    requested,
    current: Math.max(0, raised - paid),
    available: Math.max(0, raised - paid - requested),
  };
}
export const toDollars = (credits: number) => credits / CREDITS_PER_DOLLAR_WITHDRAWN;

export function requestWithdrawal(
  s: PlatformState,
  input: { credits: number; system: string; account: string },
): PlatformState {
  const user = actor(s, "creator");
  const { available } = creatorBalance(s, user.email);
  if (!Number.isInteger(input.credits) || input.credits < MIN_WITHDRAWAL)
    throw new RuleError(`The smallest withdrawal is ${MIN_WITHDRAWAL} credits.`);
  if (input.credits > available)
    throw new RuleError(`You can withdraw up to ${available} credits.`);
  return {
    ...s,
    withdrawals: [
      {
        id: newId(),
        creatorEmail: user.email,
        creatorName: user.name,
        credits: input.credits,
        amount: toDollars(input.credits),
        system: input.system,
        account: input.account.trim(),
        date: now(),
        status: "pending",
      },
      ...s.withdrawals,
    ],
  };
}
export function approveWithdrawal(s: PlatformState, id: string): PlatformState {
  actor(s, "admin");
  const w = find(s.withdrawals, id, "request");
  if (w.status !== "pending") throw new RuleError("This request was already processed.");
  if (w.credits > creatorBalance(s, w.creatorEmail).current)
    throw new RuleError(`${w.creatorName} no longer has enough raised credits for this request.`);
  return notify(
    { ...s, withdrawals: replace(s.withdrawals, { ...w, status: "approved" }) },
    w.creatorEmail,
    `Your withdrawal of ${w.credits} credits ($${w.amount.toFixed(2)}) was approved.`,
    "/dashboard/payments",
  );
}

/** orderId makes this safe to repeat: one order adds credits once. */
export function addDemoCredits(s: PlatformState, orderId: string, credits: number): PlatformState {
  const user = actor(s, "supporter");
  const pack = PACKAGES.find((p) => p.credits === credits);
  if (!pack) throw new RuleError("Choose one of the credit packages.");
  if (s.payments.some((p) => p.id === orderId)) return s;
  return {
    ...s,
    users: addCredits(s.users, user.email, pack.credits),
    payments: [
      {
        id: orderId,
        supporterEmail: user.email,
        credits: pack.credits,
        price: pack.price,
        method: "Demo, no charge",
        date: now(),
      },
      ...s.payments,
    ],
  };
}

export function reportCampaign(s: PlatformState, id: string, reason: string): PlatformState {
  const user = actor(s, "supporter");
  const c = find(s.campaigns, id, "campaign");
  if (reason.trim().length < 10)
    throw new RuleError("Tell us what looks wrong in at least 10 characters.");
  if (s.reports.some((r) => r.campaignId === id && r.reporterEmail === user.email))
    throw new RuleError("You already reported this campaign.");
  return {
    ...s,
    reports: [
      {
        id: newId(),
        campaignId: id,
        campaignTitle: c.title,
        reporterName: user.name,
        reporterEmail: user.email,
        reason: reason.trim(),
        date: now(),
      },
      ...s.reports,
    ],
  };
}

export function setRole(s: PlatformState, id: string, role: Role): PlatformState {
  const admin = actor(s, "admin");
  if (admin.id === id) throw new RuleError("You cannot change your own role.");
  return { ...s, users: replace(s.users, { ...find(s.users, id, "user"), role }) };
}
/** Removing a creator also deletes their campaigns, with refunds. A removed supporter's waiting contributions are closed. */
export function removeUser(s: PlatformState, id: string): PlatformState {
  const admin = actor(s, "admin");
  if (admin.id === id) throw new RuleError("You cannot remove yourself.");
  const user = find(s.users, id, "user");
  const next = s.campaigns
    .filter((c) => c.creatorEmail === user.email)
    .reduce((acc, c) => removeCampaign(acc, c.id), s);
  return {
    ...next,
    users: next.users.filter((u) => u.id !== id),
    withdrawals: next.withdrawals.filter(
      (w) => !(w.creatorEmail === user.email && w.status === "pending"),
    ),
    contributions: next.contributions.map((x) =>
      x.supporterEmail === user.email && x.status === "pending"
        ? { ...x, status: "rejected" as const }
        : x,
    ),
  };
}

export interface CampaignFilters {
  q: string;
  category: string;
  deadline: string;
  goal: string;
  status: string;
  sort: string;
}
export function filterCampaigns(list: Campaign[], f: CampaignFilters): Campaign[] {
  const q = f.q.trim().toLowerCase();
  const maxDays = Number(f.deadline) || Infinity;
  return list
    .filter(isOpen)
    .filter((c) => !q || `${c.title} ${c.creatorName} ${c.category}`.toLowerCase().includes(q))
    .filter((c) => f.category === "all" || c.category === f.category)
    .filter((c) => daysLeft(c.deadline) <= maxDays)
    .filter((c) =>
      f.goal === "small"
        ? c.goal <= 3000
        : f.goal === "medium"
          ? c.goal > 3000 && c.goal <= 7000
          : f.goal === "large"
            ? c.goal > 7000
            : true,
    )
    .filter((c) =>
      f.status === "raising"
        ? c.raised < c.goal
        : f.status === "funded"
          ? c.raised >= c.goal
          : true,
    )
    .sort((a, b) =>
      f.sort === "raised"
        ? b.raised - a.raised
        : f.sort === "goal"
          ? a.goal - b.goal
          : a.deadline.localeCompare(b.deadline),
    );
}
