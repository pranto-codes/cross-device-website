export type Role = "supporter" | "creator" | "admin";
export type CampaignStatus = "pending" | "approved" | "rejected" | "suspended";
export type ContributionStatus = "pending" | "approved" | "rejected" | "refunded";

export const CATEGORIES = [
  "Community",
  "Technology",
  "Health",
  "Art",
  "Education",
  "Environment",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const PAYMENT_SYSTEMS = ["Stripe", "bKash", "Rocket", "Nagad"] as const;

export interface User {
  id: string;
  name: string;
  email: string;
  photo: string;
  role: Role;
  credits: number;
}
export interface Campaign {
  id: string;
  title: string;
  story: string;
  category: Category;
  goal: number;
  minimum: number;
  /** yyyy-mm-dd, inclusive */
  deadline: string;
  reward: string;
  image: string;
  creatorEmail: string;
  creatorName: string;
  raised: number;
  status: CampaignStatus;
}
export interface Contribution {
  id: string;
  campaignId: string;
  campaignTitle: string;
  amount: number;
  message: string;
  supporterEmail: string;
  supporterName: string;
  creatorEmail: string;
  creatorName: string;
  date: string;
  status: ContributionStatus;
}
export interface Withdrawal {
  id: string;
  creatorEmail: string;
  creatorName: string;
  credits: number;
  amount: number;
  system: string;
  account: string;
  date: string;
  status: "pending" | "approved";
}
export interface Payment {
  id: string;
  supporterEmail: string;
  credits: number;
  price: number;
  method: string;
  date: string;
}
export interface Notification {
  id: string;
  message: string;
  toEmail: string;
  actionRoute:
    "/dashboard" | "/dashboard/contributions" | "/dashboard/my-campaigns" | "/dashboard/payments";
  time: string;
}
export interface Report {
  id: string;
  campaignId: string;
  campaignTitle: string;
  reporterName: string;
  reporterEmail: string;
  reason: string;
  date: string;
}
export interface PlatformState {
  version: 1;
  sessionUserId: string | null;
  users: User[];
  campaigns: Campaign[];
  contributions: Contribution[];
  withdrawals: Withdrawal[];
  payments: Payment[];
  notifications: Notification[];
  reports: Report[];
}
