import type { Metadata } from "next";

import { DashboardView } from "@/components/dashboard/dashboard-view";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Dashboard",
  description: "Panel privado de usuario.",
  path: "/dashboard",
  noIndex: true,
});

export default function DashboardPage() {
  return <DashboardView />;
}
