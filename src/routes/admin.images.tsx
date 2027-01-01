import { staffHead } from "@/lib/staff-head";
import { createFileRoute } from "@tanstack/react-router";

import { AdminSectionPage } from "@/features/admin/section-page";

export const Route = createFileRoute("/admin/images")({
  head: () => staffHead("admin.section.images.title", "Images"),
  component: AdminImagesPage,
});

function AdminImagesPage() {
  return <AdminSectionPage id="images" />;
}
