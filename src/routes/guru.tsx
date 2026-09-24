import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/guru")({
  beforeLoad: () => { throw redirect({ to: "/admin/login" }); },
  head: () => ({ meta: [
    { title: "Akses Guru — Cerdas Finansial" },
    { name: "description", content: "Masuk melalui gerbang aman guru dan super admin." },
    { property: "og:title", content: "Akses Guru — Cerdas Finansial" },
    { property: "og:description", content: "Gerbang aman menuju pusat kendali guru." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
});
