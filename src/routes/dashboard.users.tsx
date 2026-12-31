import { createFileRoute } from "@tanstack/react-router";
import { Confirm } from "@/components/dashboard/confirm";
import { PageTitle, Records } from "@/components/dashboard/records";
import { RoleGate } from "@/components/dashboard/role-gate";
import { Credits, UserAvatar } from "@/components/site/bits";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { removeUser, setRole } from "@/lib/platform/logic";
import { run, usePlatform } from "@/lib/platform/store";
import type { Role } from "@/lib/platform/types";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/dashboard/users")({
  head: () => pageHead("Manage Users", "Change roles and remove users."),
  component: () => <RoleGate role="admin">{(admin) => <List adminId={admin.id} />}</RoleGate>,
});
function List({ adminId }: { adminId: string }) {
  return (
    <>
      <PageTitle>Manage Users</PageTitle>
      <Records
        caption="Users"
        rows={usePlatform().users}
        empty="No users."
        columns={[
          {
            label: "Name",
            cell: (u) => (
              <span className="inline-flex items-center gap-3 font-semibold">
                <UserAvatar user={u} />
                {u.name}
              </span>
            ),
          },
          { label: "Email", cell: (u) => u.email },
          { label: "Credits", cell: (u) => <Credits n={u.credits} /> },
          {
            label: "Role",
            cell: (u) =>
              u.id === adminId ? (
                "Admin (you)"
              ) : (
                <Select
                  value={u.role}
                  onValueChange={(role) =>
                    run(
                      (s) => setRole(s, u.id, role as Role),
                      `${u.name} is now ${role === "admin" ? "an admin" : `a ${role}`}.`,
                    )
                  }
                >
                  <SelectTrigger className="w-36" aria-label={`Role of ${u.name}`}>
                    <SelectValue placeholder={u.role} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="creator">Creator</SelectItem>
                    <SelectItem value="supporter">Supporter</SelectItem>
                  </SelectContent>
                </Select>
              ),
          },
          {
            label: "Action",
            cell: (u) =>
              u.id === adminId ? (
                "None"
              ) : (
                <Confirm
                  label="Remove"
                  name={`Remove ${u.name}`}
                  title={`Remove ${u.name}?`}
                  text="Their account goes, and any campaigns they created are deleted with refunds to supporters."
                  onConfirm={() => run((s) => removeUser(s, u.id), `${u.name} was removed.`)}
                />
              ),
          },
        ]}
      />
    </>
  );
}
