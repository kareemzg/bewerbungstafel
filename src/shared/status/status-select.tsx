"use client";

import { useId } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/shared/lib/utils";
import { STATUSES, type Status } from "@/shared/data/schema";
import { messages } from "@/shared/i18n";
import { STATUS_META, TONE_CLASSES } from "./meta";
import { StatusIcon } from "./status-icon";

type StatusSelectProps = {
  value: Status;
  onChange: (status: Status) => void;
  label?: string;
  labelClassName?: string;
  className?: string;
};

/** shadcn Select (Radix): keyboard, typeahead and screen-reader support built in. */
export function StatusSelect({
  value,
  onChange,
  label = messages.fields.status,
  labelClassName,
  className,
}: StatusSelectProps) {
  const id = useId();
  const { tone } = STATUS_META[value];
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className={cn("text-xs font-medium text-muted-foreground", labelClassName)}>
        {label}
      </label>
      <Select value={value} onValueChange={(v) => onChange(v as Status)}>
        <SelectTrigger
          id={id}
          className={cn(
            "h-9 min-w-52 gap-2 border-current/25 font-medium transition-colors duration-(--dur-base) data-[size=default]:h-9",
            "dark:bg-transparent dark:hover:bg-transparent [&>svg]:text-current [&>svg]:opacity-70",
            TONE_CLASSES[tone],
          )}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="start" className="min-w-(--radix-select-trigger-width)">
          {STATUSES.map((s) => (
            <SelectItem key={s} value={s} className="py-1.5">
              <StatusIcon status={s} />
              {messages.status[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
