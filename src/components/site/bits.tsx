import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { num } from "@/lib/platform/format";
import { faceUrl } from "@/lib/platform/images";
import type { User } from "@/lib/platform/types";
import { cn } from "@/lib/utils";

export function UserAvatar({
  user,
  className,
}: {
  user: Pick<User, "name" | "photo">;
  className?: string;
}) {
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  return (
    <Avatar className={cn("size-10 shrink-0", className)}>
      <AvatarImage src={faceUrl(user.photo)} alt="" className="object-cover" />
      <AvatarFallback className="bg-secondary text-sm font-semibold text-secondary-foreground">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}

export function StitchBar({
  value,
  max,
  className,
}: {
  value: number;
  max: number;
  className?: string;
}) {
  const percent = Math.min(100, Math.round((value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-label="Funding progress"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("stitches h-2.5 w-full bg-input", className)}
    >
      <div
        className={cn("sew h-full", percent >= 100 ? "bg-success" : "bg-primary")}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

const tones: Record<string, string> = {
  pending: "bg-accent text-accent-foreground",
  approved: "bg-success-soft text-success",
  rejected: "bg-danger-soft text-destructive",
  suspended: "bg-danger-soft text-destructive",
  refunded: "bg-secondary text-secondary-foreground",
  closed: "bg-muted text-muted-foreground",
};
export function StatusTag({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-block rounded-sm px-2 py-0.5 text-sm font-semibold capitalize",
        tones[status],
      )}
    >
      {status}
    </span>
  );
}

export function Credits({ n, className }: { n: number; className?: string }) {
  return (
    <span className={cn("whitespace-nowrap tabular-nums", className)}>
      {num(n)} {n === 1 ? "credit" : "credits"}
    </span>
  );
}

export function DemoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "border-l-4 border-marigold bg-accent px-4 py-3 text-base text-accent-foreground",
        className,
      )}
    >
      {children}
    </p>
  );
}
