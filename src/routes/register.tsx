import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { AuthShell, GoogleButton } from "@/components/site/auth-shell";
import { DemoNote } from "@/components/site/bits";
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
import { usePlatform } from "@/lib/platform/store";
import { pageHead } from "@/lib/site";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z.email("Enter a valid email address."),
  photo: z.union([z.literal(""), z.url("Enter a full web address, starting with https://")]),
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .regex(/[a-z]/, "Add a small letter.")
    .regex(/[A-Z]/, "Add a capital letter.")
    .regex(/\d/, "Add a number."),
  role: z.enum(["supporter", "creator"]),
});

export const Route = createFileRoute("/register")({
  head: () =>
    pageHead("Register", "Join EDGORA as a supporter with 50 credits, or as a creator with 20."),
  component: Page,
});
function Page() {
  const users = usePlatform().users;
  // Before the page is live, a click would send the form natively and put the password in the address.
  const live = useHydrated();
  const [checked, setChecked] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", photo: "", password: "", role: "supporter" },
  });
  const submit = handleSubmit((v) => {
    setChecked(false);
    if (users.some((u) => u.email === v.email.toLowerCase()))
      setError("email", { message: "This email is already registered. Log in instead." });
    else setChecked(true);
  });
  return (
    <AuthShell title="Join EDGORA" intro="Supporters start with 50 credits, creators with 20.">
      <DemoNote className="mb-5">
        Not connected yet: this form checks your details but does not create an account.{" "}
        <Link to="/login" className="font-semibold underline underline-offset-4">
          Enter the demo instead
        </Link>
        .
      </DemoNote>
      <form noValidate className="space-y-3" onSubmit={(e) => void submit(e)}>
        <Field label="Name" error={errors.name?.message}>
          <Input autoComplete="name" {...register("name")} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" {...register("email")} />
        </Field>
        <Field label="Profile picture link (optional)" error={errors.photo?.message}>
          <Input type="url" placeholder="https://" {...register("photo")} />
        </Field>
        <Field
          label="Password"
          error={errors.password?.message}
          hint="8 or more characters, with a capital letter and a number"
        >
          <Input type="password" autoComplete="new-password" {...register("password")} />
        </Field>
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <div>
              <span id="role-label" className="mb-1.5 block font-semibold">
                I want to join as a
              </span>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger aria-labelledby="role-label">
                  <SelectValue placeholder="Supporter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="supporter">Supporter, 50 credits</SelectItem>
                  <SelectItem value="creator">Creator, 20 credits</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        />
        <Button type="submit" disabled={!live} className="mt-3! w-full">
          Register
        </Button>
        {checked && (
          <p role="status" className="font-medium text-destructive">
            Your details look fine, but no account was created. Accounts are not connected yet.
          </p>
        )}
      </form>
      <div className="mt-3">
        <GoogleButton />
      </div>
      <p className="mt-6">
        Already registered?{" "}
        <Link to="/login" className="font-semibold text-primary underline underline-offset-4">
          Login
        </Link>
      </p>
    </AuthShell>
  );
}
