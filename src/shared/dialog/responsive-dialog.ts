/**
 * Layout for a modal that is full-screen on phones and a centred card from `sm`.
 * Header and footer stay put; only the body scrolls. Override the width with `sm:max-w-*`.
 */
export const responsiveDialog = {
  content: [
    // clip, not hidden: a hidden box can still be scrolled by focus or scrollIntoView,
    // which would slide the fixed header and footer out of view.
    "flex flex-col gap-0 overflow-clip p-0",
    "inset-0 h-dvh max-h-dvh w-full max-w-none translate-x-0 translate-y-0 rounded-none",
    "sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-auto sm:max-h-[min(44rem,90dvh)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl",
  ].join(" "),
  header: "flex items-start gap-3 border-b px-4 pt-4 pb-3",
  body: "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4",
  /** Bottom padding for the last scrolling block, clear of the home indicator. */
  safeBottom: "pb-[max(1rem,env(safe-area-inset-bottom))]",
  footer:
    "flex flex-wrap items-center justify-end gap-2 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
} as const;
