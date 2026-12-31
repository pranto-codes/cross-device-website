import { useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { enterDemo } from "@/lib/platform/store";
import type { Role } from "@/lib/platform/types";

const roles: { role: Role; label: string; text: string }[] = [
  {
    role: "supporter",
    label: "Supporter",
    text: "Find campaigns, pledge credits and follow them.",
  },
  { role: "creator", label: "Creator", text: "Launch campaigns, review pledges and withdraw." },
  { role: "admin", label: "Admin", text: "Approve campaigns, pay creators and manage people." },
];

export function RoleChooser() {
  const navigate = useNavigate();
  return (
    <div className="divide-y rounded-md border bg-card">
      {roles.map(({ role, label, text }) => (
        <button
          key={role}
          type="button"
          onClick={() => enterDemo(role) && void navigate({ to: "/dashboard" })}
          className="group grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 text-left first:rounded-t-md last:rounded-b-md hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span>
            <span className="block font-semibold">Enter demo as {label}</span>
            <span className="block text-muted-foreground">{text}</span>
          </span>
          <ArrowRight
            className="size-5 text-primary transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  );
}
