import type { ReactNode } from "react";
import { LEGAL_LAST_UPDATED } from "../utils/site";

interface Props {
  title: string;
  intro?: string;
  children: ReactNode;
  showUpdated?: boolean;
}

export default function LegalLayout({
  title,
  intro,
  children,
  showUpdated = true,
}: Props) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">{title}</h1>
      {showUpdated && (
        <p className="mt-2 text-sm text-slate-500">Last updated: {LEGAL_LAST_UPDATED}</p>
      )}
      {intro && <p className="mt-6 text-lg leading-relaxed text-slate-600">{intro}</p>}
      <div className="legal-content mt-8">{children}</div>
    </div>
  );
}
