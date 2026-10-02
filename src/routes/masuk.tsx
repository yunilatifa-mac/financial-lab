import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { GraduationCap, ShieldCheck, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getMyProfile, registerStudent } from "@/lib/account.functions";
import { setLms, type Periode } from "@/lib/lms-store";

export const Route = createFileRoute("/masuk")({
  head: () => ({ meta: [
    { title: "Akses Siswa atau Guru — Cerdas Finansial" },
    { name: "description", content: "Pilih akses siswa atau gerbang khusus guru dan super admin." },
    { property: "og:title", content: "Masuk — Cerdas Finansial Sejak Dini" },
    { property: "og:description", content: "Masuk sebagai siswa atau guru untuk melanjutkan pembelajaran." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}), component: Masuk,
});

type Mode = "choose" | "login" | "register";
const emptyRegister = { username: "", password: "", displayName: "", className: "VI", allowanceAmount: "", allowancePeriod: "harian" as Periode };
function Masuk() {
  const navigate = useNavigate();
  const register = useServerFn(registerStudent);
  const profile = useServerFn(getMyProfile);
  const [mode, setMode] = useState<Mode>("choose");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [form, setForm] = useState(emptyRegister);
  const [busy, setBusy] = useState(false);
  const completeLogin = async () => { const data = await profile(); setLms({ masuk: true, nama: data.display_name, kelas: data.class_name, uangSaku: data.allowance_amount, periode: data.allowance_period as Periode, saldo: data.savings_balance }); await navigate({ to: "/dashboard", replace: true }); };
  if (mode === "choose") return <AppShell><section className="mx-auto max-w-3xl"><div className="text-center"><h1 className="text-3xl">Pilih Akses Masuk</h1><p className="mt-2 text-muted-foreground">Pilih ruang yang sesuai dengan peranmu.</p></div><div className="mt-7 grid gap-4 sm:grid-cols-2"><button onClick={() => setMode("login")} className="surface-card press p-7 text-left"><GraduationCap className="h-10 w-10 text-primary" /><h2 className="mt-4 text-xl">Login Siswa</h2><p className="mt-2 text-sm text-muted-foreground">Lanjutkan misi, tabungan, dan rencana keuanganmu.</p><span className="mt-5 inline-block font-bold text-primary">Masuk sebagai siswa →</span></button><Link to="/admin/login" className="surface-card press p-7"><ShieldCheck className="h-10 w-10 text-primary" /><h2 className="mt-4 text-xl">Login Guru / Super Admin</h2><p className="mt-2 text-sm text-muted-foreground">Kelola data siswa, kelas langsung, dan laporan dampak.</p><span className="mt-5 inline-block font-bold text-primary">Buka gerbang guru →</span></Link></div></section></AppShell>;
  return <AppShell><section className="surface-card mx-auto max-w-lg p-6 sm:p-8"><button className="text-sm font-bold text-muted-foreground" onClick={() => setMode("choose")}>← Pilih akses lain</button><div className="mt-5 text-center"><div className="text-5xl">{mode === "login" ? "🎒" : "🐷"}</div><h1 className="mt-2 text-2xl">{mode === "login" ? "Login Siswa" : "Registrasi Siswa"}</h1><p className="text-sm text-muted-foreground">{mode === "login" ? "Masukkan username dan password akunmu." : "Kenalan dulu dengan uangmu!"}</p></div>
    {mode === "login" ? <form className="mt-6 grid gap-4" onSubmit={async (event) => { event.preventDefault(); setBusy(true); try { const email = `${username}@siswa.cerdasfinansial.app`; const { error } = await supabase.auth.signInWithPassword({ email, password }); if (error) throw new Error("Username atau password tidak sesuai."); await completeLogin(); } catch (error) { toast.error(error instanceof Error ? error.message : "Belum dapat masuk."); } finally { setBusy(false); } }}><TextField label="Username" value={username} onChange={setUsername} username /><TextField label="Password" value={password} onChange={setPassword} password /><Button size="lg" disabled={busy}>{busy ? "Memeriksa..." : "Masuk"}</Button><button type="button" className="text-sm font-bold text-primary" onClick={() => setMode("register")}>Belum punya akun? Daftar</button></form> : <form className="mt-6 grid gap-4" onSubmit={async (event) => { event.preventDefault(); setBusy(true); try { const amount = Number(form.allowanceAmount) || 0; const result = await register({ data: { username: form.username, password: form.password, displayName: form.displayName, className: form.className, allowanceAmount: amount, allowancePeriod: form.allowancePeriod } }); const { error } = await supabase.auth.signInWithPassword({ email: result.email, password: form.password }); if (error) throw error; setLms({ masuk: true, nama: form.displayName.trim(), kelas: form.className.trim(), uangSaku: amount, periode: form.allowancePeriod, saldo: 0, xp: 10 }); await navigate({ to: "/dashboard", replace: true }); toast.success("Akunmu sudah siap!"); } catch (error) { toast.error(error instanceof Error ? error.message : "Pendaftaran belum berhasil."); } finally { setBusy(false); } }}><TextField label="Nama panggilan" value={form.displayName} onChange={(value) => setForm({ ...form, displayName: value.slice(0,40) })} /><TextField label="Username" value={form.username} onChange={(value) => setForm({ ...form, username: value })} username /><TextField label="Password (minimal 8 karakter, huruf & angka)" value={form.password} onChange={(value) => setForm({ ...form, password: value })} password minLength={8} /><TextField label="Kelas" value={form.className} onChange={(value) => setForm({ ...form, className: value.slice(0,20) })} /><label className="grid gap-1 text-sm font-bold">Uang saku (Rp)<input type="number" min={0} max={10000000} value={form.allowanceAmount} onChange={(event) => setForm({ ...form, allowanceAmount: event.target.value })} required className="h-11 rounded-md border bg-background px-3 font-normal" /></label><div className="grid gap-1 text-sm font-bold">Periode uang saku<div className="grid grid-cols-2 gap-2">{(["harian", "mingguan"] as Periode[]).map((period) => <Button key={period} type="button" variant={form.allowancePeriod === period ? "default" : "outline"} onClick={() => setForm({ ...form, allowancePeriod: period })}>{period === "harian" ? "Harian" : "Mingguan"}</Button>)}</div></div><p className="rounded-md bg-mint-soft p-3 text-xs text-secondary-foreground">Jangan pernah memasukkan PIN, OTP, atau nomor rekening.</p><Button size="lg" disabled={busy}><UserPlus />{busy ? "Membuat akun..." : "Daftar & Mulai"}</Button><button type="button" className="text-sm font-bold text-primary" onClick={() => setMode("login")}>Sudah punya akun? Login</button></form>}
  </section></AppShell>;
}
function TextField({ label, value, onChange, username, password, minLength }: { label: string; value: string; onChange: (value: string) => void; username?: boolean; password?: boolean; minLength?: number }) { return <label className="grid gap-1 text-sm font-bold">{label}<input type={password ? "password" : "text"} autoComplete={password ? "current-password" : username ? "username" : "name"} value={value} onChange={(event) => onChange(username ? event.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0,30) : event.target.value.slice(0,72))} required minLength={minLength ?? (username ? 3 : password ? 6 : 1)} maxLength={username ? 30 : password ? 72 : 40} className="h-11 rounded-md border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring" /></label>; }
