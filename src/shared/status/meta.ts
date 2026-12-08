import type { LucideIcon } from "lucide-react";
import {
  Ban,
  Circle,
  CircleDashed,
  Contrast,
  Hourglass,
  MessageCircle,
  MessagesSquare,
  Send,
  Star,
  X,
} from "lucide-react";
import { STATUSES, type Status } from "@/shared/data/schema";

export type Tone = "idle" | "prepared" | "sent" | "talk" | "offer" | "reject";
export type KanbanGruppe = "vorbereitung" | "unterwegs" | "gespraech" | "angebot" | "abgeschlossen";

export type StatusMeta = {
  tone: Tone;
  icon: LucideIcon;
  gruppe: KanbanGruppe;
};

export const STATUS_META: Record<Status, StatusMeta> = {
  noch_nicht_beworben: { tone: "idle", icon: Circle, gruppe: "vorbereitung" },
  unterlagen_fertig: { tone: "prepared", icon: Contrast, gruppe: "vorbereitung" },
  abgeschickt: { tone: "sent", icon: Send, gruppe: "unterwegs" },
  warte_auf_antwort: { tone: "sent", icon: Hourglass, gruppe: "unterwegs" },
  gespraech_vereinbart: { tone: "talk", icon: MessageCircle, gruppe: "gespraech" },
  zweites_gespraech: { tone: "talk", icon: MessagesSquare, gruppe: "gespraech" },
  angebot: { tone: "offer", icon: Star, gruppe: "angebot" },
  absage: { tone: "reject", icon: X, gruppe: "abgeschlossen" },
  zurueckgezogen: { tone: "idle", icon: Ban, gruppe: "abgeschlossen" },
};

/** Fallback icon if lucide ever drops one. */
export const FALLBACK_ICON = CircleDashed;

export const KANBAN_GRUPPEN: readonly KanbanGruppe[] = [
  "vorbereitung",
  "unterwegs",
  "gespraech",
  "angebot",
  "abgeschlossen",
];

export const TONE_CLASSES: Record<Tone, string> = {
  idle: "bg-tone-idle-bg text-tone-idle-fg",
  prepared: "bg-tone-prepared-bg text-tone-prepared-fg",
  sent: "bg-tone-sent-bg text-tone-sent-fg",
  talk: "bg-tone-talk-bg text-tone-talk-fg",
  offer: "bg-tone-offer-bg text-tone-offer-fg",
  reject: "bg-tone-reject-bg text-tone-reject-fg",
};

export const statusIndex = (s: Status): number => STATUSES.indexOf(s);
