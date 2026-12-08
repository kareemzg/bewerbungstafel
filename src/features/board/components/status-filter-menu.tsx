"use client";

import { ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { STATUSES, type Status } from "@/shared/data/schema";
import { messages } from "@/shared/i18n";
import { StatusIcon } from "@/shared/status/status-icon";
import { customStatuses } from "@/features/board/lib/logic";
import { useUi } from "@/features/board/store/ui";

/** "Status" menu with a checkbox per status. Stays open while ticking boxes. */
export function StatusFilterMenu({ byStatus }: { byStatus: Record<Status, number> | null }) {
  const filter = useUi((s) => s.filter);
  const setFilter = useUi((s) => s.setFilter);
  const customCount = customStatuses(filter).length;
  const m = messages.board.filter;

  const toggle = (status: Status, on: boolean) =>
    setFilter(on ? [...filter, status] : [...filter].filter((s) => s !== status));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0"
          // Inline badge text would be read run together ("Status2…"), so name it explicitly.
          aria-label={customCount > 0 ? m.activeLabel(customCount) : undefined}
        >
          <ListFilter aria-hidden data-icon="inline-start" />
          {m.status}
          {customCount > 0 && (
            <span
              aria-hidden
              className="tabular ml-0.5 rounded-full bg-primary px-1.5 text-[0.6875rem] leading-4 font-semibold text-primary-foreground"
            >
              {customCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuLabel>{m.label}</DropdownMenuLabel>
        {STATUSES.map((s) => (
          <DropdownMenuCheckboxItem
            key={s}
            checked={filter.has(s)}
            onCheckedChange={(on) => toggle(s, on === true)}
            onSelect={(e) => e.preventDefault()}
            className="gap-2 py-1.5"
          >
            <StatusIcon status={s} />
            <span className="flex-1">{messages.status[s]}</span>
            <span className="tabular mr-5 text-xs text-muted-foreground">{byStatus?.[s] ?? 0}</span>
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={filter.size === 0} onSelect={() => setFilter([])}>
          {m.reset}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
