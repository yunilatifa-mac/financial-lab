import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowLeft, BookOpenCheck, ClipboardCheck, Home, LogOut, Menu, Search, Settings, ShieldCheck, UserRoundSearch, WalletCards } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import maskot from "@/assets/maskot-koin.png";

export type AdminView = "home" | "students" | "quiz" | "withdrawals" | "activity" | "settings";
const ITEMS = [
  { id: "home", label: "Beranda", icon: Home },
  { id: "students", label: "Data Siswa", icon: UserRoundSearch },
  { id: "quiz", label: "Hasil Kuis", icon: ClipboardCheck },
  { id: "withdrawals", label: "Persetujuan Tarik Dana", icon: WalletCards },
  { id: "activity", label: "Log Aktivitas", icon: BookOpenCheck },
  { id: "settings", label: "Pengaturan", icon: Settings },
] as const;

function Navigation({ active, onChange }: { active: AdminView; onChange: (view: AdminView) => void }) {
  return <nav className="grid gap-1">{ITEMS.map((item) => { const Icon = item.icon; return <Button key={item.id} variant={active === item.id ? "secondary" : "ghost"} className="h-11 justify-start" onClick={() => onChange(item.id)}><Icon />{item.label}</Button>; })}<Button asChild variant="ghost" className="h-11 justify-start"><Link to="/admin/kelas"><ShieldCheck />Kelas Langsung</Link></Button></nav>;
}

export function AdminShell({ children, active, onChange }: { children: ReactNode; active: AdminView; onChange: (view: AdminView) => void }) {
  const navigate = useNavigate();
  const signOut = async () => { await supabase.auth.signOut(); await navigate({ to: "/admin/login", replace: true }); };
  return <div className="min-h-screen bg-muted/40 font-sans">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-background p-5 lg:flex lg:flex-col">
      <Link to="/" className="flex items-center gap-3"><img src={maskot} alt="Maskot koin" className="h-11 w-11" /><span className="min-w-0"><b className="block font-display">Cerdas Finansial</b><span className="text-xs text-muted-foreground">Pusat Kendali Guru</span></span></Link>
      <div className="mt-8 flex-1"><Navigation active={active} onChange={onChange} /></div>
      <Button variant="outline" onClick={() => void signOut()}><LogOut />Keluar</Button>
    </aside>
    <div className="lg:pl-64"><header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur"><div className="grid h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 sm:px-6">
      <Sheet><SheetTrigger asChild><Button variant="outline" size="icon" className="lg:hidden" aria-label="Buka menu"><Menu /></Button></SheetTrigger><SheetContent side="left"><SheetHeader><SheetTitle>Pusat Kendali Guru</SheetTitle></SheetHeader><div className="mt-6"><Navigation active={active} onChange={onChange} /></div></SheetContent></Sheet>
      <div className="min-w-0"><p className="truncate text-sm font-bold">Guru & Super Admin</p><p className="truncate text-xs text-muted-foreground">Pantau perkembangan, bukan peringkat uang.</p></div>
      <Button asChild variant="outline"><Link to="/"><ArrowLeft /> <span className="hidden sm:inline">Kembali ke Home</span></Link></Button>
    </div></header><main className="p-4 sm:p-6 lg:p-8">{children}</main></div>
  </div>;
}

export function AdminSearch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <label className="relative block min-w-0"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input aria-label="Cari siswa" value={value} onChange={(event) => onChange(event.target.value.slice(0, 40))} placeholder="Cari nama atau username siswa..." className="h-11 w-full rounded-md border bg-background pl-10 pr-4 outline-none focus:ring-2 focus:ring-ring" /></label>;
}
