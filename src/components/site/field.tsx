import { cloneElement, useId, type ReactElement } from "react";
import { Label } from "@/components/ui/label";

/** Label, hint and error around one control, joined for screen readers. */
export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string | undefined;
  hint?: string;
  children: ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
}) {
  const id = useId();
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 block text-base font-semibold">
        {label}
      </Label>
      {cloneElement(children, { id, "aria-invalid": !!error, "aria-describedby": `${id}-note` })}
      <p
        id={`${id}-note`}
        className={
          error ? "mt-1 font-medium text-destructive" : "mt-1 text-sm text-muted-foreground"
        }
      >
        {error ?? hint}
      </p>
    </div>
  );
}
