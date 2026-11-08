import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { prepareAdminLogin } from "@/lib/account.functions";
import maskot from "@/assets/maskot-koin.png";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [
    { title: "Login Guru & Super Admin — Cerdas Finansial" },
    { name: "description", content: "Gerbang aman untuk guru dan super admin Cerdas Finansial Sejak Dini." },
    { property: "og:title", content: "Login Guru & Super Admin — Cerdas Finansial" },
    { property: "og:description", content: "Akses pusat kendali pembelajaran dan data siswa." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}), component: AdminLogin,
});

function AdminLogin() {
  const prepare = useServerFn(prepareAdminLogin);
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  return <main className="grid min-h-screen place-items-center bg-gradient-hero px-4 py-10"><section className="w-full max-w-md rounded-lg border bg-background p-6 shadow-pop sm:p-8">
    <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Kembali ke Home</Link>
    <div className="mt-7 text-center"><img src={maskot} alt="Maskot koin" className="mx-auto h-16 w-16" /><div className="mx-auto mt-4 grid h-10 w-10 place-items-center rounded-md bg-primary text-primary-foreground"><ShieldCheck /></div><h1 className="mt-3 text-2xl">Gerbang Guru & Super Admin</h1><p className="mt-2 text-sm text-muted-foreground">Masuk untuk mengelola siswa, aktivitas, dan laporan belajar.</p></div>
    <form className="mt-7 grid gap-4" onSubmit={async (event) => { event.preventDefault(); setBusy(true); try { const result = await prepare({ data: { username, password } }); const { error } = await supabase.auth.signInWithPassword({ email: result.email, password: result.sessionPassword }); if (error) throw new Error("Username atau password tidak sesuai."); await navigate({ to: "/admin", replace: true }); } catch (error) { toast.error(error instanceof Error ? error.message : "Belum dapat masuk."); } finally { setBusy(false); } }}>
      <label className="grid gap-1.5 text-sm font-bold">Username<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 30))} required minLength={3} maxLength={30} className="h-11 rounded-md border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring" /></label>
      <label className="grid gap-1.5 text-sm font-bold">Password<span className="relative"><input type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value.slice(0, 72))} required minLength={6} maxLength={72} className="h-11 w-full rounded-md border bg-background px-3 pr-11 font-normal outline-none focus:ring-2 focus:ring-ring" /><Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1" aria-label={show ? "Sembunyikan password" : "Tampilkan password"} onClick={() => setShow((value) => !value)}>{show ? <EyeOff /> : <Eye />}</Button></span></label>
      <Button type="submit" disabled={busy} size="lg" className="mt-2">{busy ? "Memeriksa..." : "Masuk ke Dashboard"}</Button>
    </form><p className="mt-6 rounded-md bg-muted p-3 text-center text-xs text-muted-foreground">Akses ini khusus guru dan pengelola resmi.</p>
  </section></main>;
}
