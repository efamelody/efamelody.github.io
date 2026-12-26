import type { ReactNode } from "react";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { Y2kBackdrop } from "./y2k-decor";

export async function Y2kBlogShell({ children }: { children: ReactNode }) {
  return (
    <div
      id="top"
      className="y2k-blog flex min-h-screen flex-col font-y2k-sans text-y2k-ink antialiased"
    >
      <Y2kBackdrop />
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
