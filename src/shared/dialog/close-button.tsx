import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

/** ✕ in the header of a dialog or panel. */
export function CloseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button variant="ghost" size="icon-sm" onClick={onClick} aria-label={label} className="shrink-0">
      <X aria-hidden />
    </Button>
  );
}
