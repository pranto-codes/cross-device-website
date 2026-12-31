import { Link, useHydrated, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Banknote,
  Bell,
  CirclePlus,
  Coins,
  Flag,
  HandCoins,
  House,
  LogOut,
  Megaphone,
  Receipt,
  RotateCcw,
  Search,
  Users,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Credits, UserAvatar } from "@/components/site/bits";
import { Logo } from "@/components/site/brand";
import { SiteFooter, SiteLayout } from "@/components/site/layout";
import { RoleChooser } from "@/components/site/roles";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { day } from "@/lib/platform/format";
import { enterDemo, leaveDemo, resetDemo, useCurrentUser, usePlatform } from "@/lib/platform/store";
import type { Role, User } from "@/lib/platform/types";

const home = { to: "/dashboard", label: "Home", short: "Home", Icon: House } as const;
const nav = {
  supporter: [
    home,
    { to: "/dashboard/explore", label: "Explore Campaigns", short: "Explore", Icon: Search },
    {
      to: "/dashboard/contributions",
      label: "My Contributions",
      short: "Pledges",
      Icon: HandCoins,
    },
    { to: "/dashboard/purchase", label: "Purchase Credit", short: "Credits", Icon: Coins },
    { to: "/dashboard/payments", label: "Payment History", short: "Payments", Icon: Receipt },
  ],
  creator: [
    home,
    { to: "/dashboard/add-campaign", label: "Add New Campaign", short: "Add", Icon: CirclePlus },
    { to: "/dashboard/my-campaigns", label: "My Campaigns", short: "Campaigns", Icon: Megaphone },
    { to: "/dashboard/withdrawals", label: "Withdrawals", short: "Withdraw", Icon: Banknote },
    { to: "/dashboard/payments", label: "Payment History", short: "Payments", Icon: Receipt },
  ],
  admin: [
    home,
    { to: "/dashboard/users", label: "Manage Users", short: "Users", Icon: Users },
    {
      to: "/dashboard/manage-campaigns",
      label: "Manage Campaigns",
      short: "Campaigns",
      Icon: Megaphone,
    },
    {
      to: "/dashboard/withdrawal-requests",
      label: "Withdrawal Requests",
      short: "Payouts",
      Icon: Banknote,
    },
    { to: "/dashboard/reports", label: "Reports", short: "Reports", Icon: Flag },
  ],
} as const;

export function DashboardShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  if (!hydrated)
    return (
      <div
        className="grid min-h-dvh place-items-center text-lg text-muted-foreground"
        role="status"
      >
        Loading your dashboard
      </div>
    );
  if (!user)
    return (
      <SiteLayout>
        <div className="page max-w-xl! py-14">
          <h1 className="mb-2 text-4xl font-extrabold">Choose a demo role</h1>
          <p className="mb-6 text-lg text-muted-foreground">Each role has its own dashboard.</p>
          <RoleChooser />
        </div>
      </SiteLayout>
    );
  const items = nav[user.role];
  return (
    <div className="flex min-h-dvh flex-col lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-deep px-4 py-5 text-deep-foreground lg:flex">
        <Logo className="mb-8 px-3" />
        <nav aria-label="Dashboard" className="flex flex-col gap-1">
          {items.map(({ to, label, Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true, includeSearch: false }}
              className="flex min-h-12 items-center gap-3 rounded-md px-3 font-medium text-deep-muted hover:text-deep-foreground data-[status=active]:bg-marigold data-[status=active]:text-marigold-foreground"
            >
              <Icon className="size-5" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <p className="mt-auto px-3 text-sm text-deep-muted">
          Demo mode: changes stay in this browser and no real money moves.
        </p>
      </aside>

      <TopBar user={user} />
      <p className="bg-accent px-4 py-2 text-center text-sm text-accent-foreground lg:hidden">
        Demo mode: saved in this browser, no real money.
      </p>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 md:px-8 md:py-10">{children}</main>
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <SiteFooter compact />
      </div>

      <nav
        aria-label="Dashboard"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {items.map(({ to, label, short, Icon }) => (
          <Link
            key={to}
            to={to}
            aria-label={label}
            activeOptions={{ exact: true, includeSearch: false }}
            className="group flex h-16 min-w-0 flex-col items-center justify-center gap-0.5 text-xs font-medium text-muted-foreground data-[status=active]:text-foreground"
          >
            <span className="rounded-full px-4 py-0.5 group-data-[status=active]:bg-marigold group-data-[status=active]:text-marigold-foreground">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            {short}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function TopBar({ user }: { user: User }) {
  const navigate = useNavigate();
  const enter = (role: Role) => enterDemo(role) && void navigate({ to: "/dashboard" });
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b bg-card px-4 md:px-8">
      <Logo className="lg:invisible [&>span]:hidden sm:[&>span]:inline" />
      <div className="flex min-w-0 items-center gap-1 sm:gap-3">
        <span className="rounded-sm bg-accent px-2.5 py-1 font-semibold text-accent-foreground">
          <Credits n={user.credits} />
        </span>
        <Notifications email={user.email} />
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex min-h-11 min-w-0 cursor-pointer items-center gap-2.5 rounded-md px-1.5 text-left hover:bg-muted"
            aria-label="Account and demo role"
          >
            <UserAvatar user={user} />
            <span className="hidden min-w-0 leading-tight sm:block">
              <span className="block truncate font-semibold">{user.name}</span>
              <span className="block text-sm capitalize text-muted-foreground">{user.role}</span>
            </span>
            <ArrowLeftRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-60 [&_[role=menuitem]]:min-h-11 [&_[role=menuitem]]:text-base"
          >
            <DropdownMenuLabel className="sm:hidden">
              {user.name}, <span className="capitalize">{user.role}</span>
            </DropdownMenuLabel>
            {(["supporter", "creator", "admin"] as const)
              .filter((r) => r !== user.role)
              .map((r) => (
                <DropdownMenuItem key={r} onSelect={() => enter(r)}>
                  <ArrowLeftRight />
                  Switch to {r}
                </DropdownMenuItem>
              ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                resetDemo();
                void navigate({ to: "/login" });
              }}
            >
              <RotateCcw />
              Reset demo data
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                leaveDemo();
                void navigate({ to: "/" });
              }}
            >
              <LogOut />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function Notifications({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const list = usePlatform()
    .notifications.filter((n) => n.toEmail === email)
    .sort((a, b) => b.time.localeCompare(a.time));
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Notifications, ${list.length}`}
        >
          <Bell className="size-5!" />
          {list.length > 0 && (
            <span
              className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs text-primary-foreground"
              aria-hidden="true"
            >
              {list.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(24rem,calc(100vw-2rem))] p-0"
        collisionPadding={16}
      >
        <h2 className="border-b px-4 py-3 text-lg font-bold">Notifications</h2>
        {list.length ? (
          <ul className="max-h-96 divide-y overflow-y-auto">
            {list.map((n) => (
              <li key={n.id}>
                <Link
                  to={n.actionRoute}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 hover:bg-accent"
                >
                  {n.message}
                  <span className="mt-0.5 block text-sm text-muted-foreground">{day(n.time)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-8 text-center text-muted-foreground">Nothing new yet.</p>
        )}
      </PopoverContent>
    </Popover>
  );
}
