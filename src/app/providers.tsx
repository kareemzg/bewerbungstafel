"use client";

import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { THEME_STORAGE_KEY } from "@/shared/theme/theme";
import { ThemeColorSync } from "@/shared/theme/theme-color-sync";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey={THEME_STORAGE_KEY}
    >
      <ThemeColorSync />
      <TooltipProvider delayDuration={400}>
        {children}
        <Toaster position="bottom-center" closeButton duration={8000} />
      </TooltipProvider>
    </ThemeProvider>
  );
}
