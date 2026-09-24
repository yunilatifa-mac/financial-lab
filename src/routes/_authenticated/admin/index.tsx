import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Bell, BookOpenCheck, Check, Clock3, PiggyBank, RefreshCw, Target, UserRoundSearch, Users, WalletCards, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { AdminSearch, AdminShell, type AdminView } from "@/components/AdminShell";
import { Button } from "@/components/ui/button";
import { getAdminDashboard, reviewWithdrawal } from "@/lib/account.functions";
import { rupiah } from "@/lib/lms-store";

type DashboardData = Awaited<ReturnType<typeof getAdminDashboard>>;

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [
    { title: "Dashboard Super Admin — Cerdas Finansial" },
    { name: "description", content: "Ringkasan siswa, aktivitas laboratorium, tren menabung, dan target impian." },
    { property: "og:title", content: "Dashboard Super Admin — Cerdas Finansial" },
    { property: "og:description", content: "Pantau perkembangan pembelajaran finansial siswa secara aman." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}), component: AdminDashboard,
});

function AdminDashboard() {
  const fetchDashboard = useServerFn(getAdminDashboard);
  const review = useServerFn(reviewWithdrawal);
  const [data, setData] = useState<DashboardData | null>(null);
  const [view, setView] = useState<AdminView>("home");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const load = async () => { setBusy(true); try { setData(await fetchDashboard()); } catch (error) { toast.error(error instanceof Error ? error.message : "Dashboard belum dapat dimuat."); } finally { setBusy(false); } };
  useEffect(() => { void load(); }, []);
  const students = data?.profiles ?? [];
  const logs = data?.logs ?? [];
  const snapshots = data?.snapshots ?? [];
  const withdrawals = data?.withdrawals ?? [];
  const filtered = useMemo(() => { const query = search.trim().toLowerCase(); return query ? students.filter((student) => `${student.display_name} ${student.username}`.toLowerCase().includes(query)) : students; }, [search, students]);
  const labStudents = new Set(logs.filter((log) => log.activity_type === "mission_lab").map((log) => log.user_id)).size;
  const trend = useMemo(() => { const map = new Map<string, { label: string; harian: number; mingguan: number; countH: number; countM: number }>(); snapshots.forEach((item) => { const day = new Date(item.recorded_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short" }); const row = map.get(day) ?? { label: day, harian: 0, mingguan: 0, countH: 0, countM: 0 }; if (item.period === "mingguan") { row.mingguan += item.balance; row.countM += 1; } else { row.harian += item.balance; row.countH += 1; } map.set(day, row); }); return Array.from(map.values()).slice(-14).map((row) => ({ label: row.label, harian: row.countH ? Math.round(row.harian / row.countH) : 0, mingguan: row.countM ? Math.round(row.mingguan / row.countM) : 0 })); }, [snapshots]);
  const dreams = useMemo(() => { const counts = new Map<string, number>(); students.forEach((student) => { const dream = student.dream_target?.trim(); if (dream) counts.set(dream, (counts.get(dream) ?? 0) + 1); }); return Array.from(counts, ([name, total]) => ({ name, total })).sort((a,b) => b.total-a.total).slice(0,7); }, [students]);
  const recentRegistrations = logs.filter((log) => log.activity_type === "registration").slice(0,5);
  return <AdminShell active={view} onChange={setView}>
    <div className="mx-auto max-w-7xl">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4"><div className="min-w-0"><p className="text-sm font-bold text-primary">PUSAT KENDALI PEMBELAJARAN</p><h1 className="truncate text-2xl sm:text-3xl">{titleFor(view)}</h1><p className="mt-1 text-sm text-muted-foreground">Data perkembangan siswa tanpa peringkat berdasarkan jumlah uang.</p></div><Button variant="outline" size="icon" aria-label="Segarkan data" disabled={busy} onClick={() => void load()}><RefreshCw className={busy ? "animate-spin" : ""} /></Button></div>
      {view === "home" && <HomeView students={students.length} labStudents={labStudents} logs={logs.length} pending={withdrawals.filter((item) => item.status === "pending").length} trend={trend} dreams={dreams} recent={recentRegistrations} profiles={students} />}
      {view === "students" && <StudentsView students={filtered} search={search} setSearch={setSearch} />}
      {view === "withdrawals" && <WithdrawalsView items={withdrawals} students={students} onReview={async (id, status) => { try { await review({ data: { id, status } }); toast.success(status === "approved" ? "Permintaan disetujui." : "Permintaan ditolak."); await load(); } catch (error) { toast.error(error instanceof Error ? error.message : "Belum tersimpan."); } }} />}
      {view === "activity" && <ActivityView logs={logs} students={students} />}
      {view === "settings" && <SettingsView />}
    </div>
  </AdminShell>;
}
function titleFor(view: AdminView) { return ({ home: "Beranda Admin", students: "Data Siswa", withdrawals: "Persetujuan Tarik Dana", activity: "Log Aktivitas", settings: "Pengaturan" })[view]; }
function HomeView({ students, labStudents, logs, pending, trend, dreams, recent, profiles }: { students:number; labStudents:number; logs:number; pending:number; trend:Array<{label:string;harian:number;mingguan:number}>; dreams:Array<{name:string;total:number}>; recent:DashboardData["logs"]; profiles:DashboardData["profiles"] }) {
  const cards = [[Users,"Siswa terdaftar",students,"bg-sky-soft"],[Target,"Masuk laboratorium",labStudents,"bg-mint-soft"],[BookOpenCheck,"Aktivitas tercatat",logs,"bg-sunny-soft"],[WalletCards,"Menunggu persetujuan",pending,"bg-peach-soft"]] as const;
  return <div className="mt-6 grid gap-6"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([Icon,label,value,color]) => <article key={label} className="rounded-lg border bg-card p-5"><div className={`grid h-10 w-10 place-items-center rounded-md ${color}`}><Icon className="h-5 w-5" /></div><p className="mt-4 text-sm text-muted-foreground">{label}</p><p className="mt-1 font-display text-3xl font-extrabold">{value}</p></article>)}</div>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,.7fr)]"><ChartCard title="Tren Menabung Siswa" subtitle="Rata-rata saldo yang dicatat per hari"><div className="h-72">{trend.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={trend}><defs><linearGradient id="harianFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.35}/><stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label" fontSize={11}/><YAxis fontSize={11}/><Tooltip formatter={(value) => rupiah(Number(value))}/><Area type="monotone" dataKey="harian" name="Harian" stroke="var(--color-primary)" fill="url(#harianFill)" strokeWidth={2}/><Area type="monotone" dataKey="mingguan" name="Mingguan" stroke="var(--color-mint)" fill="transparent" strokeWidth={2}/></AreaChart></ResponsiveContainer> : <Empty label="Tren akan muncul setelah siswa mencatat saldo." />}</div></ChartCard>
    <ChartCard title="Mimpi Siswa Terpopuler" subtitle="Target yang paling sering dipilih"><div className="h-72">{dreams.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={dreams} layout="vertical" margin={{left:8,right:12}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" allowDecimals={false}/><YAxis type="category" dataKey="name" width={90} fontSize={11}/><Tooltip/><Bar dataKey="total" name="Siswa" fill="var(--color-sunny)" radius={[0,4,4,0]}/></BarChart></ResponsiveContainer> : <Empty label="Target Mimpi Saya belum diisi." />}</div></ChartCard></div>
    <article className="rounded-lg border bg-card p-5"><div className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary"/><h2 className="text-lg">Pemberitahuan Terbaru</h2></div><div className="mt-4 grid gap-2">{recent.length ? recent.map((item) => { const student = profiles.find((profile) => profile.user_id === item.user_id); return <div key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-md bg-muted p-3"><div className="grid h-9 w-9 place-items-center rounded-md bg-mint-soft"><UserRoundSearch className="h-4 w-4"/></div><div className="min-w-0"><p className="truncate text-sm font-bold">{student?.display_name ?? "Siswa baru"}</p><p className="truncate text-xs text-muted-foreground">{item.activity_label}</p></div><time className="text-xs text-muted-foreground">{formatDate(item.created_at)}</time></div>; }) : <Empty label="Belum ada pendaftaran baru." />}</div></article>
  </div>;
}
function StudentsView({ students, search, setSearch }: { students:DashboardData["profiles"]; search:string; setSearch:(value:string)=>void }) { return <div className="mt-6 grid gap-4"><AdminSearch value={search} onChange={setSearch}/><div className="overflow-hidden rounded-lg border bg-card"><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-muted"><tr><th className="p-4">Nama siswa</th><th className="p-4">Kelas</th><th className="p-4">Uang saku</th><th className="p-4">Mimpi Saya</th><th className="p-4">Aktif terakhir</th></tr></thead><tbody>{students.map((student) => <tr key={student.user_id} className="border-t"><td className="p-4"><b>{student.display_name}</b><span className="block text-xs text-muted-foreground">@{student.username}</span></td><td className="p-4">{student.class_name}</td><td className="p-4">{rupiah(student.allowance_amount)} / {student.allowance_period}</td><td className="p-4">{student.dream_target ?? "Belum ditentukan"}</td><td className="p-4">{formatDate(student.last_active_at)}</td></tr>)}</tbody></table></div>{!students.length && <Empty label={search ? "Siswa tidak ditemukan." : "Belum ada siswa terdaftar."}/>}</div></div>; }
function WithdrawalsView({ items, students, onReview }: { items:DashboardData["withdrawals"]; students:DashboardData["profiles"]; onReview:(id:string,status:"approved"|"rejected")=>Promise<void> }) { return <div className="mt-6 grid gap-3">{items.length ? items.map((item) => { const student=students.find((profile)=>profile.user_id===item.user_id); return <article key={item.id} className="rounded-lg border bg-card p-5"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><div className="min-w-0"><h2 className="truncate text-lg">{student?.display_name ?? "Siswa"}</h2><p className="text-sm text-muted-foreground">{rupiah(item.amount)} • {item.reason}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(item.created_at)}</p></div><span className="h-fit rounded-md bg-muted px-2 py-1 text-xs font-bold capitalize">{item.status}</span></div>{item.status === "pending" && <div className="mt-4 flex gap-2"><Button size="sm" onClick={() => void onReview(item.id,"approved")}><Check/>Setujui</Button><Button size="sm" variant="outline" onClick={() => void onReview(item.id,"rejected")}><X/>Tolak</Button></div>}</article>; }) : <Empty label="Belum ada permintaan tarik dana."/>}</div>; }
function ActivityView({ logs, students }: { logs:DashboardData["logs"]; students:DashboardData["profiles"] }) { return <div className="mt-6 overflow-hidden rounded-lg border bg-card">{logs.length ? logs.map((item) => { const student=students.find((profile)=>profile.user_id===item.user_id); return <div key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b p-4 last:border-b-0"><div className="grid h-9 w-9 place-items-center rounded-md bg-sky-soft"><Clock3 className="h-4 w-4"/></div><div className="min-w-0"><p className="truncate text-sm font-bold">{student?.display_name ?? "Sistem"}</p><p className="truncate text-xs text-muted-foreground">{item.activity_label}</p></div><time className="text-xs text-muted-foreground">{formatDate(item.created_at)}</time></div>; }) : <Empty label="Belum ada aktivitas siswa."/>}</div>; }
function SettingsView() { return <div className="mt-6 grid gap-4 md:grid-cols-2"><article className="rounded-lg border bg-card p-5"><h2 className="text-lg">Keamanan Akses</h2><p className="mt-2 text-sm text-muted-foreground">Akun guru diverifikasi di server dan halaman admin hanya terbuka untuk peran admin.</p></article><article className="rounded-lg border bg-card p-5"><h2 className="text-lg">Prinsip Penilaian</h2><p className="mt-2 text-sm text-muted-foreground">Dashboard menampilkan aktivitas dan perkembangan kompetensi, bukan ranking jumlah uang.</p></article></div>; }
function ChartCard({ title, subtitle, children }: { title:string; subtitle:string; children:React.ReactNode }) { return <article className="rounded-lg border bg-card p-5"><h2 className="text-lg">{title}</h2><p className="text-sm text-muted-foreground">{subtitle}</p><div className="mt-5">{children}</div></article>; }
function Empty({ label }: { label:string }) { return <div className="grid min-h-28 place-items-center p-5 text-center text-sm text-muted-foreground"><div><PiggyBank className="mx-auto mb-2 h-7 w-7"/>{label}</div></div>; }
function formatDate(value:string) { return new Date(value).toLocaleString("id-ID", { day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit" }); }
