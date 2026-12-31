import type { ReactNode } from "react";
import { useCurrentUser } from "@/lib/platform/store";
import type { Role, User } from "@/lib/platform/types";

/** Shows a page only to its role. The server must repeat this check once it exists. */
export function RoleGate({ role, children }: { role: Role; children: (user: User) => ReactNode }) {
  const user = useCurrentUser();
  if (user?.role === role) return <>{children(user)}</>;
  return (
    <div className="rounded-md border bg-card px-6 py-14 text-center">
      <h1 className="text-2xl font-extrabold">This page is for {role}s</h1>
      <p className="mt-2 text-lg text-muted-foreground">
        Switch roles at the top of the page to open it.
      </p>
    </div>
  );
}
