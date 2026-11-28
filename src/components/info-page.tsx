import type { ReactNode } from "react";
import { Shell } from "@/components/shell";

export function InfoPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Shell>
      <h1 className="mb-4 text-2xl font-bold text-ink">{title}</h1>
      <div className="flex flex-col gap-4 text-sm leading-relaxed text-ink">{children}</div>
    </Shell>
  );
}
