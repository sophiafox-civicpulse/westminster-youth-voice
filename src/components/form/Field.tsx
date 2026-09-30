import { CircleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

// Form primitives. Single column, max 560px, labels always visible above the
// field (never placeholder-only), errors in orange-deep with an icon and
// linked to the field with aria-describedby.

export function FormStack({ className, ...props }: ComponentProps<"form">) {
  return <form className={cn("flex w-full max-w-[560px] flex-col gap-6", className)} {...props} />;
}

type FieldProps = {
  id: string;
  label: string;
  required?: boolean | undefined;
  optionalLabel?: string | undefined;
  hint?: string | undefined;
  error?: string | undefined;
  children: (describedBy: string | undefined, invalid: boolean) => ReactNode;
};

export function Field({
  id,
  label,
  required,
  optionalLabel = "optional",
  hint,
  error,
  children,
}: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
        {!required && <span className="font-normal text-navy"> ({optionalLabel})</span>}
      </label>
      {hint && (
        <p id={hintId} className="text-sm text-navy">
          {hint}
        </p>
      )}
      {children(describedBy, Boolean(error))}
      {error && <FieldError id={errorId!}>{error}</FieldError>}
    </div>
  );
}

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p
      id={id}
      className="flex items-start gap-2 text-sm font-semibold text-orange-deep animate-in fade-in slide-in-from-top-1 duration-200"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 shrink-0" size={16} strokeWidth={1.5} />
      <span>{children}</span>
    </p>
  );
}

type InputBase = { describedBy: string | undefined; invalid: boolean };

export function TextInput({
  describedBy,
  invalid,
  className,
  ...props
}: InputBase & ComponentProps<"input">) {
  return (
    <input
      className={cn("field-input", className)}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

export function TextArea({
  describedBy,
  invalid,
  className,
  ...props
}: InputBase & ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn("field-input", className)}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

export function SelectInput({
  describedBy,
  invalid,
  className,
  children,
  ...props
}: InputBase & ComponentProps<"select">) {
  return (
    <select
      className={cn("field-input", className)}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      {...props}
    >
      {children}
    </select>
  );
}
