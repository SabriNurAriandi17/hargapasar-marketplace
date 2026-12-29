import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import type { ReactNode } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Hasil } from "@/context/AppContext";
import type { StatusAkun } from "@/data/types";
import { rupiah } from "@/lib/aturan";
import { cn } from "@/lib/utils";

export type Nada = "kuning" | "biru" | "oranye" | "hijau" | "merah" | "netral";

const KELAS_NADA: Record<Nada, string> = {
  kuning: "bg-soft-yellow text-soft-yellow-foreground",
  biru: "bg-soft-blue text-soft-blue-foreground",
  oranye: "bg-soft-orange text-soft-orange-foreground",
  hijau: "bg-soft-green text-soft-green-foreground",
  merah: "bg-soft-red text-soft-red-foreground",
  netral: "bg-muted text-muted-foreground",
};

export function Lencana({
  nada,
  children,
  className,
}: {
  nada: Nada;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold",
        KELAS_NADA[nada],
        className,
      )}
    >
      {children}
    </span>
  );
}

const NADA_STATUS: Record<string, Nada> = {
  Menunggu: "kuning",
  "Menunggu konfirmasi": "kuning",
  "Menunggu verifikasi": "kuning",
  Diproses: "biru",
  Dikirim: "oranye",
  "Siap diambil": "oranye",
  Ditangguhkan: "oranye",
  Selesai: "hijau",
  Valid: "hijau",
  Aktif: "hijau",
  Wajar: "hijau",
  Ditolak: "merah",
  Dibatalkan: "merah",
  Nonaktif: "merah",
  "Tidak wajar": "merah",
};

export function StatusBadge({ status }: { status: string }) {
  return <Lencana nada={NADA_STATUS[status] ?? "netral"}>{status}</Lencana>;
}

export const LABEL_STATUS_AKUN: Record<StatusAkun, string> = {
  aktif: "Aktif",
  nonaktif: "Nonaktif",
  ditangguhkan: "Ditangguhkan",
  menunggu: "Menunggu verifikasi",
  ditolak: "Ditolak",
};

export const LABEL_STATUS_PENGAJUAN = {
  menunggu: "Menunggu",
  valid: "Valid",
  ditolak: "Ditolak",
} as const;

export function Kosong({
  ikon: Ikon,
  judul,
  deskripsi,
}: {
  ikon: LucideIcon;
  judul: string;
  deskripsi: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed bg-card px-4 py-10 text-center">
      <Ikon className="size-8 text-muted-foreground" aria-hidden />
      <p className="mt-3 font-semibold">{judul}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{deskripsi}</p>
    </div>
  );
}

export function LabelHarga({
  harga,
  satuan,
  besar = false,
}: {
  harga: number;
  satuan?: string;
  besar?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1 rounded-md bg-price font-bold text-price-foreground",
        besar ? "px-3 py-1.5 text-2xl" : "px-2 py-0.5 text-sm",
      )}
    >
      {rupiah(harga)}
      {satuan ? (
        <span className={cn("font-medium", besar ? "text-sm" : "text-xs")}>/{satuan}</span>
      ) : null}
    </span>
  );
}

export interface Opsi {
  value: string;
  label: string;
}

export function Pilih({
  value,
  onChange,
  opsi,
  label,
  placeholder,
  className,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  opsi: Opsi[];
  label: string;
  placeholder?: string;
  className?: string;
  id?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} aria-label={label} className={cn("bg-card", className)}>
        <SelectValue placeholder={placeholder ?? label} />
      </SelectTrigger>
      <SelectContent>
        {opsi.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export interface TabItem {
  id: string;
  label: string;
  isi: ReactNode;
}

export function TabHalaman({
  aktif,
  onGanti,
  tab,
}: {
  aktif: string | undefined;
  onGanti: (id: string) => void;
  tab: TabItem[];
}) {
  const nilai = tab.some((t) => t.id === aktif) ? aktif : tab[0]?.id;
  return (
    <Tabs value={nilai ?? ""} onValueChange={onGanti}>
      <TabsList>
        {tab.map((t) => (
          <TabsTrigger key={t.id} value={t.id}>
            {t.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tab.map((t) => (
        <TabsContent key={t.id} value={t.id}>
          {t.isi}
        </TabsContent>
      ))}
    </Tabs>
  );
}

export function JudulHalaman({ judul, deskripsi }: { judul: string; deskripsi: string }) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-bold tracking-tight">{judul}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{deskripsi}</p>
    </div>
  );
}

/** Menampilkan toast dari hasil aksi dan mengembalikan apakah berhasil. */
export function kabari(hasil: Hasil): boolean {
  if (hasil.ok) toast.success(hasil.pesan);
  else toast.error(hasil.pesan);
  return hasil.ok;
}

export function angka(teks: string): number {
  const bersih = teks.replace(/[^\d-]/g, "");
  return bersih === "" || bersih === "-" ? Number.NaN : Number(bersih);
}
