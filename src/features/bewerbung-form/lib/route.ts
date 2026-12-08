import { routeOfKind, type OverlayRoute } from "@/shared/overlay";

/** The overlay routes the add/edit form renders. */
export const FORM_KINDS = ["neu", "uebernehmen", "bearbeiten"] as const;
export type FormRoute = Extract<OverlayRoute, { kind: (typeof FORM_KINDS)[number] }>;

export const toFormRoute = (route: OverlayRoute | null): FormRoute | null => routeOfKind(route, FORM_KINDS);
