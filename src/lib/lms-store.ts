import { useEffect, useState } from "react";

export type Periode = "harian" | "mingguan";

export type Mimpi = {
  nama: string;
  emoji: string;
  harga: number;
  tabungan: number;
  targetPerPeriode: number;
};

export type KartuKeputusan = {
  misi: string;
  situasi: string;
  data: string;
  hitungan: string;
  pilihan: string;
  alasan: string;
  bukti: string;
  akibat: string;
  lainKali: string;
  janji: string;
  refleksi: string;
  tanggal: string;
};

export type RencanaKeuangan = {
  kebutuhan: number;
  keinginan: number;
  tabungan: number;
  berbagi: number;
  prioritas: string;
  janji: string;
  refleksi: string;
  tanggal: string;
};

export type ProyekKeuangan = {
  kebutuhan: number;
  tabungan: number;
  berbagi: number;
  keinginan: number;
  alasan: string;
  tujuan: string;
  komitmen: string;
  tanggal: string;
};

export type NewsReflection = {
  baru: string;
  alasan: string;
  kebiasaan: string;
  tanggal: string;
};

export type NewsProgress = {
  readIds: string[];
  learnedIds: string[];
  relatedOpenedIds: string[];
  numeracyDone: boolean;
  reflections: NewsReflection[];
};

export type LmsState = {
  masuk: boolean;
  nama: string;
  kelas: string;
  uangSaku: number;
  periode: Periode;
  saldo: number;
  xp: number;
  mimpi: Mimpi | null;
  misiSelesai: string[];
  kartu: KartuKeputusan[];
  rencana: RencanaKeuangan[];
  badge: string[];
  tantangan: number[];
  babSelesai: string[];
  refleksiBab: Record<string, string>;
  proyekAkhir: ProyekKeuangan | null;
  newsProgress: NewsProgress;
};

const KEY = "cerdas-finansial-v1";

const initial: LmsState = {
  masuk: false,
  nama: "",
  kelas: "VI",
  uangSaku: 0,
  periode: "harian",
  saldo: 0,
  xp: 0,
  mimpi: null,
  misiSelesai: [],
  kartu: [],
  rencana: [],
  badge: [],
  tantangan: [],
  babSelesai: [],
  refleksiBab: {},
  proyekAkhir: null,
  newsProgress: {
    readIds: [],
    learnedIds: [],
    relatedOpenedIds: [],
    numeracyDone: false,
    reflections: [],
  },
};

let state: LmsState = initial;
let hydrated = false;
const listeners = new Set<() => void>();

function load(): LmsState {
  if (typeof window === "undefined") return initial;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...initial, ...(JSON.parse(raw) as LmsState) } : initial;
  } catch {
    return initial;
  }
}

function emit() {
  listeners.forEach((l) => l());
}

export function setLms(patch: Partial<LmsState> | ((s: LmsState) => Partial<LmsState>)) {
  const next = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...next };
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); }
    catch { /* Keep the current session usable when device storage is unavailable. */ }
  }
  emit();
}

export function tambahXp(jumlah: number, badge?: string) {
  setLms((s) => ({
    xp: s.xp + jumlah,
    badge: badge && !s.badge.includes(badge) ? [...s.badge, badge] : s.badge,
  }));
}

export function keluar() {
  state = initial;
  if (typeof window !== "undefined") {
    try { window.localStorage.removeItem(KEY); }
    catch { /* In-memory logout must still complete when storage is blocked. */ }
  }
  emit();
}

export function useLms() {
  const [snapshot, setSnapshot] = useState<LmsState>(state);

  useEffect(() => {
    if (!hydrated) {
      hydrated = true;
      state = load();
    }
    setSnapshot(state);
    const listener = () => setSnapshot(state);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return snapshot;
}

export function rupiah(n: number) {
  return "Rp" + Math.round(n || 0).toLocaleString("id-ID");
}

export const LEVELS = [
  { min: 0, nama: "Penabung Pemula", emoji: "🌱" },
  { min: 60, nama: "Sahabat Uang", emoji: "🤝" },
  { min: 150, nama: "Jago Menabung", emoji: "🐷" },
  { min: 280, nama: "Pahlawan Hemat", emoji: "🦸" },
  { min: 450, nama: "Master Cerdas Finansial", emoji: "🏆" },
];

export function levelDari(xp: number) {
  return [...LEVELS].reverse().find((l) => xp >= l.min) ?? { min: 0, nama: "Penabung Pemula", emoji: "🌱" };
}

export const SEMUA_BADGE = [
  { id: "menabung7", nama: "Rajin Menabung 7 Hari", emoji: "🏅" },
  { id: "hemat", nama: "Pahlawan Hemat", emoji: "🏅" },
  { id: "atur", nama: "Jago Mengatur Uang", emoji: "🏅" },
  { id: "mimpi", nama: "Pemburu Mimpi", emoji: "🏅" },
  { id: "hitung", nama: "Jago Berhitung", emoji: "🏅" },
  { id: "antitipu", nama: "Pahlawan Anti-Penipuan", emoji: "🏅" },
  { id: "berbagi", nama: "Sahabat Suka Berbagi", emoji: "🏅" },
  { id: "keputusan", nama: "Jago Mengambil Keputusan", emoji: "🧠" },
  { id: "master", nama: "Master Cerdas Finansial", emoji: "🏆" },
];
