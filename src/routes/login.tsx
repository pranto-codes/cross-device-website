import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthShell, GoogleButton } from "@/components/site/auth-shell";
import { DemoNote } from "@/components/site/bits";
import { Field } from "@/components/site/field";
import { RoleChooser } from "@/components/site/roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/site";

const schema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const Route = createFileRoute("/login")({
  head: () =>
    pageHead("Login", "Log in to EDGORA, or enter the demo as a supporter, creator or admin."),
  component: Page,
});
function Page() {
  // Before the page is live, a click would send the form natively and put the password in the address.
  const live = useHydrated();
  const [checked, setChecked] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });
  return (
    <AuthShell title="Welcome to EDGORA" intro="Pick a role to look around. No account needed.">
      <RoleChooser />
      <h2 className="mb-3 mt-10 text-2xl font-bold">Log in with your account</h2>
      <DemoNote className="mb-5">
        Not connected yet: accounts start working once the project's server is running.
      </DemoNote>
      <form
        noValidate
        className="space-y-3"
        onSubmit={(e) => void handleSubmit(() => setChecked(true))(e)}
      >
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" {...register("email")} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <Input type="password" autoComplete="current-password" {...register("password")} />
        </Field>
        <Button type="submit" disabled={!live} className="w-full">
          Login
        </Button>
        {checked && (
          <p role="status" className="font-medium text-destructive">
            You are not logged in. Accounts are not connected yet, so use a demo role above.
          </p>
        )}
      </form>
      <div className="mt-3">
        <GoogleButton />
      </div>
      <p className="mt-6">
        New here?{" "}
        <Link to="/register" className="font-semibold text-primary underline underline-offset-4">
          Register
        </Link>
      </p>
    </AuthShell>
  );
}
