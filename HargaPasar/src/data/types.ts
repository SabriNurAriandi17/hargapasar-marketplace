export type Role = "admin" | "client";
export type TipeClient = "pembeli" | "penjual";
export type StatusAkun = "aktif" | "nonaktif" | "ditangguhkan" | "menunggu" | "ditolak";

export interface Akun {
  id: string;
  nama: string;
  email: string;
  /** Kosong berarti hanya data mockup tanpa akun login. */
  password: string;
  role: Role;
  tipe: TipeClient | null;
  tokoId: string | null;
  status: StatusAkun;
}

export interface Komoditas {
  id: string;
  nama: string;
  satuan: string;
}

export interface Pasar {
  id: string;
  nama: string;
}

export interface Toko {
  id: string;
  nama: string;
  pasarId: string;
  lokasi: string;
  jamBuka: string;
  pemilikId: string;
}

export interface Produk {
  id: string;
  tokoId: string;
  komoditasId: string;
  harga: number;
  stok: number;
  aktif: boolean;
  /** Waktu ISO terakhir harga diperbarui. */
  diperbarui: string;
}

/** Harga yang sudah disetujui admin; dasar rata-rata dan tren. */
export interface TitikHarga {
  id: string;
  komoditasId: string;
  pasarId: string;
  harga: number;
  /** yyyy-mm-dd */
  tanggal: string;
}

export type StatusPengajuan = "menunggu" | "valid" | "ditolak";

export interface Pengajuan {
  id: string;
  sumber: "warga" | "penjual";
  komoditasId: string;
  pasarId: string;
  tokoId: string | null;
  lokasi: string;
  harga: number;
  tanggal: string;
  catatan: string;
  pelaporNama: string;
  pelaporId: string | null;
  status: StatusPengajuan;
  alasan: string;
  dibuat: string;
}

export type StatusPesanan =
  | "Menunggu konfirmasi"
  | "Diproses"
  | "Dikirim"
  | "Siap diambil"
  | "Selesai"
  | "Dibatalkan";

export type MetodeAmbil = "antar" | "ambil";
export type MetodeBayar = "COD" | "Transfer" | "QRIS";

export interface ItemPesanan {
  produkId: string;
  komoditasId: string;
  nama: string;
  satuan: string;
  harga: number;
  jumlah: number;
}

export interface Pesanan {
  id: string;
  kode: string;
  pembeliId: string | null;
  pembeliNama: string;
  tokoId: string;
  item: ItemPesanan[];
  metode: MetodeAmbil;
  alamat: string;
  bayar: MetodeBayar;
  ongkir: number;
  total: number;
  status: StatusPesanan;
  dibuat: string;
}

export interface ItemKeranjang {
  produkId: string;
  jumlah: number;
}
