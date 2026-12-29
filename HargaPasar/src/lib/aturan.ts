import type {
  ItemPesanan,
  MetodeAmbil,
  Produk,
  StatusPesanan,
  TitikHarga,
} from "@/data/types";

export const ONGKIR = 8000;
export const BATAS_TIDAK_WAJAR = 20;
export const BATAS_DI_ATAS_RATA = 10;
export const BATAS_STOK_MENIPIS = 10;

export function tanggalISO(d: Date): string {
  const b = String(d.getMonth() + 1).padStart(2, "0");
  const h = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${b}-${h}`;
}

export function hariLalu(dari: Date, n: number): Date {
  const d = new Date(dari);
  d.setDate(d.getDate() - n);
  return d;
}

/** Daftar tanggal (yyyy-mm-dd) dari yang terlama sampai hari ini. */
export function rentangTanggal(hariIni: Date, jumlahHari: number): string[] {
  const out: string[] = [];
  for (let i = jumlahHari - 1; i >= 0; i--) out.push(tanggalISO(hariLalu(hariIni, i)));
  return out;
}

export function rataRata(angka: number[]): number | null {
  if (angka.length === 0) return null;
  return Math.round(angka.reduce((a, b) => a + b, 0) / angka.length);
}

export function rataRataHarga(
  titik: TitikHarga[],
  komoditasId: string,
  tanggal: string[],
  pasarId?: string,
): number | null {
  const set = new Set(tanggal);
  return rataRata(
    titik
      .filter(
        (t) =>
          t.komoditasId === komoditasId &&
          set.has(t.tanggal) &&
          (pasarId === undefined || t.pasarId === pasarId),
      )
      .map((t) => t.harga),
  );
}

export function rataRata7Hari(titik: TitikHarga[], komoditasId: string, hariIni: Date) {
  return rataRataHarga(titik, komoditasId, rentangTanggal(hariIni, 7));
}

export function selisihPersen(harga: number, pembanding: number | null): number | null {
  if (pembanding === null || pembanding === 0) return null;
  return ((harga - pembanding) / pembanding) * 100;
}

/** Tidak wajar bila selisih lebih dari 20% dari rata-rata 7 hari. Hanya info bantu admin. */
export function hargaWajar(harga: number, rata7Hari: number | null): boolean {
  const s = selisihPersen(harga, rata7Hari);
  if (s === null) return true;
  return Math.abs(s) <= BATAS_TIDAK_WAJAR;
}

/** Di atas rata-rata bila lebih dari 10% di atas rata-rata. */
export function diAtasRataRata(harga: number, rata: number | null): boolean {
  const s = selisihPersen(harga, rata);
  return s !== null && s > BATAS_DI_ATAS_RATA;
}

export function perluDiperbarui(diperbarui: string, sekarang: Date): boolean {
  return sekarang.getTime() - new Date(diperbarui).getTime() > 24 * 60 * 60 * 1000;
}

export function subtotal(item: Pick<ItemPesanan, "harga" | "jumlah">[]): number {
  return item.reduce((a, i) => a + i.harga * i.jumlah, 0);
}

export function ongkirUntuk(metode: MetodeAmbil): number {
  return metode === "antar" ? ONGKIR : 0;
}

export function bisaDibatalkan(status: StatusPesanan): boolean {
  return status === "Menunggu konfirmasi";
}

export function statusBerikutnya(status: StatusPesanan, metode: MetodeAmbil): StatusPesanan | null {
  if (status === "Menunggu konfirmasi") return "Diproses";
  if (status === "Diproses") return metode === "antar" ? "Dikirim" : "Siap diambil";
  if (status === "Dikirim" || status === "Siap diambil") return "Selesai";
  return null;
}

export function validasiProduk(
  produk: Pick<Produk, "tokoId" | "komoditasId">[],
  baru: { tokoId: string; komoditasId: string; harga: number; stok: number },
): string | null {
  if (!baru.tokoId) return "Pilih toko terlebih dahulu.";
  if (!baru.komoditasId) return "Pilih komoditas terlebih dahulu.";
  if (!Number.isFinite(baru.harga) || baru.harga <= 0) return "Harga harus lebih dari 0.";
  if (!Number.isInteger(baru.stok) || baru.stok < 0) return "Stok tidak boleh kurang dari 0.";
  if (produk.some((p) => p.tokoId === baru.tokoId && p.komoditasId === baru.komoditasId))
    return "Toko ini sudah memiliki produk dengan komoditas tersebut.";
  return null;
}

export function rupiah(n: number): string {
  return `Rp${Math.round(n).toLocaleString("id-ID")}`;
}

export function formatTanggal(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export function formatTanggalPendek(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

export function formatWaktu(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function persen(n: number): string {
  const tanda = n > 0 ? "+" : "";
  return `${tanda}${n.toFixed(1).replace(".", ",")}%`;
}
