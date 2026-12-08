import { routeOfKind, type OverlayRoute } from "@/shared/overlay";

export type SettingsRoute = Extract<OverlayRoute, { kind: "einstellungen" }>;

/** The settings route, or null for any other overlay or none. */
export function toSettingsRoute(route: OverlayRoute | null): SettingsRoute | null {
  return routeOfKind(route, ["einstellungen"]);
}
