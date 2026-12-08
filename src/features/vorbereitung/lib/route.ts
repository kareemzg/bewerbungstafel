import { routeOfKind, type OverlayRoute } from "@/shared/overlay";

export type VorbereitungRoute = Extract<OverlayRoute, { kind: "vorbereitung" }>;

export const toVorbereitungRoute = (route: OverlayRoute | null): VorbereitungRoute | null =>
  routeOfKind(route, ["vorbereitung"]);
