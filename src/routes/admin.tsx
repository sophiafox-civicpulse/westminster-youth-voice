import { createFileRoute } from "@tanstack/react-router";
import { AdminApp } from "@/components/admin/AdminApp";
import { site } from "@/data/site";

// Not linked anywhere, noindex, disallowed in robots.txt and absent from the
// sitemap. Access is by passkey only; see docs/ADMIN.md.
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: `Admin — ${site.siteName}` }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminPage,
});

function AdminPage() {
  return (
    <main id="main" tabIndex={-1} className="section">
      <div className="container-site">
        <p className="label text-orange-deep">{site.shortName}</p>
        <h1 className="display mt-3 mb-10 text-[3rem]">Admin</h1>
        <AdminApp />
      </div>
    </main>
  );
}
