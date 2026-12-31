import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageTitle, Records, Stats } from "@/components/dashboard/records";
import { RoleGate } from "@/components/dashboard/role-gate";
import { Credits, DemoNote, StatusTag } from "@/components/site/bits";
import { Field } from "@/components/site/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { day, num, usd } from "@/lib/platform/format";
import { creatorBalance, MIN_WITHDRAWAL, requestWithdrawal, toDollars } from "@/lib/platform/logic";
import { run, usePlatform } from "@/lib/platform/store";
import { PAYMENT_SYSTEMS } from "@/lib/platform/types";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/dashboard/withdrawals")({
  head: () => pageHead("Withdrawals", "Turn raised credits into a withdrawal request."),
  component: () => <RoleGate role="creator">{(user) => <Page email={user.email} />}</RoleGate>,
});
function Page({ email }: { email: string }) {
  const state = usePlatform();
  const { current, requested, available } = creatorBalance(state, email);
  const [credits, setCredits] = useState(String(MIN_WITHDRAWAL));
  const [system, setSystem] = useState<string>("bKash");
  const [account, setAccount] = useState("");
  const n = Number(credits);
  const enough = available >= MIN_WITHDRAWAL;
  const error =
    !Number.isInteger(n) || n < MIN_WITHDRAWAL
      ? `Withdraw at least ${MIN_WITHDRAWAL} whole credits.`
      : n > available
        ? `You can withdraw up to ${num(available)} credits.`
        : undefined;
  return (
    <>
      <PageTitle>Withdrawals</PageTitle>
      <Stats
        items={[
          {
            label: "Raised credits",
            value: num(current),
            note: `Worth ${usd(toDollars(current))}`,
          },
          { label: "Already requested", value: num(requested) },
          { label: "Ready to withdraw", value: num(available), note: "20 credits = $1" },
        ]}
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(18rem,1fr)_minmax(0,1.6fr)]">
        <form
          noValidate
          className="space-y-3 self-start rounded-md border bg-card p-5 md:p-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (
              !error &&
              run(
                (s) => requestWithdrawal(s, { credits: n, system, account }),
                "Withdrawal request added for the admin.",
              )
            )
              setAccount("");
          }}
        >
          <h2 className="text-2xl font-bold">New request</h2>
          <DemoNote>Demo only. Do not enter a real account number.</DemoNote>
          <Field label="Credits to withdraw" error={enough ? error : undefined}>
            <Input
              type="number"
              inputMode="numeric"
              min={MIN_WITHDRAWAL}
              max={available}
              value={credits}
              onChange={(e) => setCredits(e.target.value)}
            />
          </Field>
          <Field label="Withdrawal amount ($)">
            <Input
              readOnly
              value={Number.isFinite(n) ? toDollars(n).toFixed(2) : "0.00"}
              className="bg-muted"
            />
          </Field>
          <div className="pb-1">
            <span id="system-label" className="mb-1.5 block font-semibold">
              Payment system
            </span>
            <Select value={system} onValueChange={setSystem}>
              <SelectTrigger aria-labelledby="system-label">
                <SelectValue placeholder="bKash" />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_SYSTEMS.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Field label="Account number">
            <Input
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              autoComplete="off"
            />
          </Field>
          {enough ? (
            <Button type="submit" className="w-full" disabled={!!error || !account.trim()}>
              Withdraw
            </Button>
          ) : (
            <p className="font-semibold text-destructive">Insufficient credit</p>
          )}
        </form>
        <section>
          <h2 className="mb-4 text-2xl font-bold">Your requests</h2>
          <Records
            caption="Withdrawal requests"
            rows={state.withdrawals.filter((w) => w.creatorEmail === email)}
            empty="No requests yet."
            columns={[
              { label: "Date", cell: (w) => day(w.date) },
              { label: "Credits", cell: (w) => <Credits n={w.credits} /> },
              { label: "Amount", cell: (w) => usd(w.amount) },
              { label: "Through", cell: (w) => w.system },
              { label: "Status", cell: (w) => <StatusTag status={w.status} /> },
            ]}
          />
        </section>
      </div>
    </>
  );
}
