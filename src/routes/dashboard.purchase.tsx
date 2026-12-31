import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageTitle } from "@/components/dashboard/records";
import { RoleGate } from "@/components/dashboard/role-gate";
import { DemoNote } from "@/components/site/bits";
import { Button } from "@/components/ui/button";
import { num, usd } from "@/lib/platform/format";
import { addDemoCredits, PACKAGES } from "@/lib/platform/logic";
import { run } from "@/lib/platform/store";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/dashboard/purchase")({
  head: () => pageHead("Purchase Credit", "Choose a credit package."),
  component: () => (
    <RoleGate role="supporter">{(user) => <Purchase balance={user.credits} />}</RoleGate>
  ),
});
function Purchase({ balance }: { balance: number }) {
  const [order, setOrder] = useState<{ id: string; pack: (typeof PACKAGES)[number] } | null>(null);
  return (
    <>
      <PageTitle>Purchase Credit</PageTitle>
      <p className="mb-6 text-lg text-muted-foreground">
        You have {num(balance)} credits. 10 credits cost $1, and larger packages cost less per
        credit.
      </p>
      <div
        className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5"
        role="group"
        aria-label="Credit packages"
      >
        {PACKAGES.map((pack) => (
          <button
            key={pack.credits}
            type="button"
            aria-pressed={order?.pack === pack}
            onClick={() => setOrder({ id: crypto.randomUUID(), pack })}
            className="cursor-pointer rounded-md border-2 bg-card p-4 text-left hover:border-primary aria-pressed:border-primary aria-pressed:bg-accent md:p-6"
          >
            <span className="block font-display text-3xl font-extrabold tabular-nums md:text-4xl">
              {num(pack.credits)}
            </span>
            <span className="text-muted-foreground">credits</span>
            <span className="mt-5 block text-xl font-bold">${pack.price}</span>
          </button>
        ))}
      </div>
      {order && (
        <section
          className="mt-8 max-w-xl rounded-md border bg-card p-6"
          aria-labelledby="order-title"
        >
          <h2 id="order-title" className="text-2xl font-bold">
            Your order
          </h2>
          <p className="my-4 flex justify-between border-y py-4 text-lg">
            <span>{num(order.pack.credits)} credits</span>
            <strong>{usd(order.pack.price)}</strong>
          </p>
          <DemoNote className="mb-4">
            Card payment with Stripe is not connected yet. You can add the credits for free to try
            the site.
          </DemoNote>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => {
                if (
                  run(
                    (s) => addDemoCredits(s, order.id, order.pack.credits),
                    `${num(order.pack.credits)} demo credits added. Nothing was charged.`,
                  )
                )
                  setOrder(null);
              }}
            >
              Add demo credits
            </Button>
            <Button variant="outline" disabled>
              Pay {usd(order.pack.price)} by card
            </Button>
          </div>
        </section>
      )}
    </>
  );
}
