import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { PageTitle } from "@/components/dashboard/records";
import { RoleGate } from "@/components/dashboard/role-gate";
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
import { Textarea } from "@/components/ui/textarea";
import { addCampaign, today } from "@/lib/platform/logic";
import { run, setPreview } from "@/lib/platform/store";
import { CATEGORIES } from "@/lib/platform/types";
import { pageHead } from "@/lib/site";

const whole = z.number("Enter a number.").int("Use whole credits.");
const schema = z
  .object({
    title: z.string().trim().min(8, "Use at least 8 characters."),
    story: z.string().trim().min(40, "Tell supporters more, in at least 40 characters."),
    category: z.enum(CATEGORIES),
    goal: whole.min(100, "Set a goal of at least 100 credits."),
    minimum: whole.min(1, "Enter at least 1 credit."),
    deadline: z.string().refine((d) => d > today(), "Choose a date after today."),
    reward: z.string().trim().min(5, "Describe what supporters receive."),
    image: z.union([z.literal(""), z.url("Enter a full web address, starting with https://")]),
  })
  .refine((v) => v.minimum <= v.goal, {
    path: ["minimum"],
    message: "This cannot be larger than the goal.",
  });
type Values = z.infer<typeof schema>;

export const Route = createFileRoute("/dashboard/add-campaign")({
  head: () => pageHead("Add New Campaign", "Send a new campaign for review."),
  component: () => <RoleGate role="creator">{() => <CampaignForm />}</RoleGate>,
});
function CampaignForm() {
  const navigate = useNavigate();
  const [preview, setCover] = useState("");
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      story: "",
      category: "Community",
      minimum: 10,
      deadline: "",
      reward: "",
      image: "",
    },
  });
  const submit = handleSubmit((v) => {
    const id = crypto.randomUUID();
    if (preview) setPreview(id, preview);
    if (
      run(
        (s) => addCampaign(s, { ...v, image: v.image || "cover:mural" }, id),
        "Campaign sent for admin review.",
      )
    )
      void navigate({ to: "/dashboard/my-campaigns" });
  });
  return (
    <>
      <PageTitle>Add New Campaign</PageTitle>
      <form
        noValidate
        className="grid max-w-3xl gap-4 rounded-md border bg-card p-5 md:grid-cols-2 md:p-8 [&>.wide]:md:col-span-2"
        onSubmit={(e) => void submit(e)}
      >
        <div className="wide">
          <Field label="Campaign title" error={errors.title?.message}>
            <Input placeholder="Help us build a solar-powered water pump" {...register("title")} />
          </Field>
        </div>
        <div className="wide">
          <Field label="Campaign story" error={errors.story?.message}>
            <Textarea rows={6} {...register("story")} />
          </Field>
        </div>
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <div>
              <span id="category-label" className="mb-1.5 block font-semibold">
                Category
              </span>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger aria-labelledby="category-label">
                  <SelectValue placeholder="Community" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        />
        <Field label="Deadline" error={errors.deadline?.message}>
          <Input type="date" min={today()} {...register("deadline")} />
        </Field>
        <Field label="Funding goal in credits" error={errors.goal?.message}>
          <Input
            type="number"
            inputMode="numeric"
            min={100}
            {...register("goal", { valueAsNumber: true })}
          />
        </Field>
        <Field label="Smallest contribution" error={errors.minimum?.message}>
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            {...register("minimum", { valueAsNumber: true })}
          />
        </Field>
        <div className="wide">
          <Field
            label="Reward"
            error={errors.reward?.message}
            hint="What supporters receive for pledging"
          >
            <Input {...register("reward")} />
          </Field>
        </div>
        <Field label="Cover picture link (optional)" error={errors.image?.message}>
          <Input type="url" placeholder="https://" {...register("image")} />
        </Field>
        <Field label="Or pick a picture (not saved yet)" hint="Shows until you reload the page">
          <Input
            type="file"
            accept="image/*"
            className="pt-2"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setCover(f ? URL.createObjectURL(f) : "");
            }}
          />
        </Field>
        {preview && (
          <img
            src={preview}
            alt="Chosen cover"
            className="wide aspect-[16/10] w-full rounded-md object-cover"
          />
        )}
        <div className="wide">
          <Button type="submit" size="lg">
            Add Campaign
          </Button>
        </div>
      </form>
    </>
  );
}
