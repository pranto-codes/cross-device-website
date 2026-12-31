import { Link } from "@tanstack/react-router";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn("inline-flex shrink-0 items-center gap-2.5", className)}
      aria-label={`${site.name} home`}
    >
      <svg
        viewBox="0 0 24 22"
        className="h-6 w-auto"
        aria-hidden="true"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
      >
        <path d="M3 3h18" className="stroke-marigold" />
        <path d="M3 11h6M16 11h2" stroke="currentColor" />
        <path d="M3 19h2M12 19h9" className="stroke-primary" />
      </svg>
      <span className="font-display text-xl font-extrabold tracking-tight">{site.name}</span>
    </Link>
  );
}
