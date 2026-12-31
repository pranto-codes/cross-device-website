import { Link, useNavigate } from "@tanstack/react-router";
import { Facebook, Github, Linkedin, LogOut, Menu } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { leaveDemo, useCurrentUser } from "@/lib/platform/store";
import { site } from "@/lib/site";
import { Logo } from "./brand";
import { Credits, UserAvatar } from "./bits";

const link =
  "inline-flex min-h-11 items-center px-3 font-medium hover:text-primary data-[status=active]:text-primary";

function DeveloperLink({ className = link }: { className?: string }) {
  return (
    <a href={site.repositoryUrl} target="_blank" rel="noreferrer" className={className}>
      Join as Developer
    </a>
  );
}

export function SiteHeader() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const logout = () => {
    leaveDemo();
    void navigate({ to: "/" });
  };
  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <div className="page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center md:flex">
          <Link to="/campaigns" className={link}>
            Explore Campaigns
          </Link>
          <DeveloperLink />
          {user ? (
            <>
              <Link to="/dashboard" className={link}>
                Dashboard
              </Link>
              <span className="mx-2 rounded-sm bg-accent px-2.5 py-1 font-semibold text-accent-foreground">
                <Credits n={user.credits} />
              </span>
              <span className="mx-2 flex items-center gap-2 font-medium">
                <UserAvatar user={user} className="size-9" />
                <span className="hidden lg:inline">{user.name}</span>
              </span>
              <Button variant="ghost" onClick={logout}>
                <LogOut aria-hidden="true" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className={link}>
                Login
              </Link>
              <Button asChild className="ml-2">
                <Link to="/register">Register</Link>
              </Button>
            </>
          )}
        </nav>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
              <Menu className="size-6!" />
            </Button>
          </SheetTrigger>
          <SheetContent className="w-[86vw]">
            <SheetHeader className="text-left">
              <SheetTitle>{user ? user.name : "Menu"}</SheetTitle>
              <SheetDescription>
                {user ? (
                  <>
                    <Credits n={user.credits} /> available
                  </>
                ) : (
                  site.tagline
                )}
              </SheetDescription>
            </SheetHeader>
            <nav aria-label="Mobile" className="mt-4 flex flex-col divide-y text-lg [&_a]:min-h-13">
              <SheetClose asChild>
                <Link to="/campaigns" className={link}>
                  Explore Campaigns
                </Link>
              </SheetClose>
              {user ? (
                <SheetClose asChild>
                  <Link to="/dashboard" className={link}>
                    Dashboard
                  </Link>
                </SheetClose>
              ) : (
                <>
                  <SheetClose asChild>
                    <Link to="/login" className={link}>
                      Login
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link to="/register" className={link}>
                      Register
                    </Link>
                  </SheetClose>
                </>
              )}
              <DeveloperLink />
              {user && (
                <SheetClose asChild>
                  <button
                    type="button"
                    className={`${link} min-h-13 cursor-pointer`}
                    onClick={logout}
                  >
                    Logout
                  </button>
                </SheetClose>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  const icons = [
    { href: site.social.github, label: "GitHub", Icon: Github },
    { href: site.social.linkedin, label: "LinkedIn", Icon: Linkedin },
    { href: site.social.facebook, label: "Facebook", Icon: Facebook },
  ].filter((i) => i.href);
  return (
    <footer className="bg-deep text-deep-foreground">
      <div
        className={`page flex flex-col justify-between gap-6 sm:flex-row sm:items-center ${compact ? "py-6" : "py-12"}`}
      >
        <div>
          <Logo />
          {!compact && (
            <p className="mt-3 max-w-md text-deep-muted">
              A demo with invented people and campaigns. Nothing here moves real money.
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {icons.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${site.name} developer on ${label}`}
              className="grid size-11 place-items-center rounded-md border border-deep-muted/40 hover:bg-deep-foreground hover:text-deep"
            >
              <Icon className="size-5" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
