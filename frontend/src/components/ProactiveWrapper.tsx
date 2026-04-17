"use client";

import { useProactiveInteraction } from "@/hooks/useProactive";

export function ProactiveWrapper({ children }: { children: React.ReactNode }) {
  useProactiveInteraction();
  return <>{children}</>;
}
