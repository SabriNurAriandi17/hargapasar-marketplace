import { hariLalu, tanggalISO } from "@/lib/aturan";

import type {
  Akun,
  Komoditas,
  Pasar,
  Pengajuan,
  Pesanan,
  Produk,
  TitikHarga,
  Toko,
} from "./types";

interface KomoditasAwal extends Komoditas {
  min: number;
  max: number;
}

export const KOMODITAS_AWAL: KomoditasAwal[] = [
  { id: "beras", nama: "Beras Premium", satuan: "kg", min: 15000, max: 16500 },
  { id: "minyak", nama: "Minyak Goreng", satuan: "liter", min: 16500, max: 18500 },
  { id: "cabai", nama: "Cabai Merah", satuan: "kg", min: 45000, max: 70000 },
  { id: "telur", nama: "Telur Ayam", satuan: "kg", min: 28000, max: 32000 },
  { id: "ayam", nama: "Daging Ayam", satuan: "kg", min: 35000, max: 40000 },
];

export const PASAR_AWAL: Pasar[] = [
  { id: "sentral", nama: "Pasar Sentral" },
  { id: "terong", nama: "Pasar Terong" },
  { id: "pannampu", nama: "Pasar Pannampu" },
  { id: "daya", nama: "Pasar Daya" },
];

export const AKUN_DEMO = {
  admin: { email: "admin@hargapasar.id", password: "admin123" },
  pembeli: { email: "warga@hargapasar.id", password: "warga123" },
  penjual: { email: "penjual@hargapasar.id", password: "penjual123" },
} as const;

export const AKUN_AWAL: Akun[] = [
  {
    id: "akun-admin",
    nama: "Admin Dinas Perdagangan",
    email: AKUN_DEMO.admin.email,
    password: AKUN_DEMO.admin.password,
    role: "admin",
    tipe: null,
    tokoId: null,
    status: "aktif",
  },
  {
    id: "akun-warga",
    nama: "Warga Demo",
    email: AKUN_DEMO.pembeli.email,
    password: AKUN_DEMO.pembeli.password,
    role: "client",
    tipe: "pembeli",
    tokoId: null,
    status: "aktif",
  },
  {
    id: "akun-nurung",
    nama: "Daeng Nurung",
    email: AKUN_DEMO.penjual.email,
    password: AKUN_DEMO.penjual.password,
    role: "client",
    tipe: "penjual",
    tokoId: "toko-nurung",
    status: "aktif",
  },
  {
    id: "akun-berkah",
    nama: "Haji Basri",
    email: "berkahtani@hargapasar.id",
    password: "",
    role: "client",
    tipe: "penjual",
    tokoId: "toko-berkah",
    status: "aktif",
  },
  {
    id: "akun-rezeki",
    nama: "Ibu Hasnah",
    email: "rezekipannampu@hargapasar.id",
    password: "",
    role: "client",
    tipe: "penjual",
    tokoId: "toko-rezeki",
    status: "aktif",
  },
  {
    id: "akun-ical",
    nama: "Daeng Ical",
    email: "ayamsegar@hargapasar.id",
    password: "",
    role: "client",
    tipe: "penjual",
    tokoId: "toko-ical",
    status: "aktif",
  },
  {
    id: "akun-toddopuli",
    nama: "Pak Syamsul",
    email: "telurtoddopuli@hargapasar.id",
    password: "",
    role: "client",
    tipe: "penjual",
    tokoId: "toko-toddopuli",
    status: "menunggu",
  },
];

const JAM_BUKA = "05.00-15.00";

export const TOKO_AWAL: Toko[] = [
  {
    id: "toko-nurung",
    nama: "Lapak Sembako Daeng Nurung",
    pasarId: "sentral",
    lokasi: "Los Sembako Blok A-12",
    jamBuka: JAM_BUKA,
    pemilikId: "akun-nurung",
  },
  {
    id: "toko-berkah",
    nama: "Toko Berkah Tani",
    pasarId: "terong",
    lokasi: "Blok B-05",
    jamBuka: JAM_BUKA,
    pemilikId: "akun-berkah",
  },
  {
    id: "toko-rezeki",
    nama: "UD Rezeki Pannampu",
    pasarId: "pannampu",
    lokasi: "Blok A-03 dekat pintu utama",
    jamBuka: JAM_BUKA,
    pemilikId: "akun-rezeki",
  },
  {
    id: "toko-ical",
    nama: "Lapak Ayam Segar Daeng Ical",
    pasarId: "daya",
    lokasi: "Los Daging Blok D-08",
    jamBuka: JAM_BUKA,
    pemilikId: "akun-ical",
  },
  {
    id: "toko-toddopuli",
    nama: "Kios Telur Toddopuli",
    pasarId: "daya",
    lokasi: "Blok B-02",
    jamBuka: JAM_BUKA,
    pemilikId: "akun-toddopuli",
  },
];

function jamLalu(sekarang: Date, jam: number): string {
  return new Date(sekarang.getTime() - jam * 60 * 60 * 1000).toISOString();
}

/** Satu generator sederhana untuk riwayat harga yang sudah disetujui. */
export function buatRiwayatHarga(sekarang: Date, jumlahHari = 14): TitikHarga[] {
  const out: TitikHarga[] = [];
  KOMODITAS_AWAL.forEach((k, ki) => {
    const tengah = (k.min + k.max) / 2;
    const rentang = (k.max - k.min) / 2;
    const gejolak = k.id === "cabai" ? 0.7 : 0.35;
    PASAR_AWAL.forEach((p, pi) => {
      for (let h = jumlahHari - 1; h >= 0; h--) {
        const gelombang = Math.sin((h + ki * 2) * 1.3) * gejolak + Math.cos(h * 0.7 + pi) * 0.12;
        const bedaPasar = (pi - 1.5) * 0.06;
        const mentah = tengah + rentang * (gelombang + bedaPasar);
        const harga = Math.round(Math.min(k.max, Math.max(k.min, mentah)) / 100) * 100;
        out.push({
          id: `riwayat-${k.id}-${p.id}-${h}`,
          komoditasId: k.id,
          pasarId: p.id,
          harga,
          tanggal: tanggalISO(hariLalu(sekarang, h)),
        });
      }
    });
  });
  return out;
}

export function buatProdukAwal(sekarang: Date): Produk[] {
  const p = (
    id: string,
    tokoId: string,
    komoditasId: string,
    harga: number,
    stok: number,
    jam: number,
    aktif = true,
  ): Produk => ({ id, tokoId, komoditasId, harga, stok, aktif, diperbarui: jamLalu(sekarang, jam) });
  return [
    p("produk-1", "toko-nurung", "beras", 15500, 120, 3),
    p("produk-2", "toko-nurung", "minyak", 17000, 60, 3),
    p("produk-3", "toko-nurung", "telur", 29500, 8, 5),
    p("produk-4", "toko-berkah", "cabai", 52000, 25, 6),
    p("produk-5", "toko-berkah", "beras", 15200, 80, 6),
    p("produk-6", "toko-berkah", "telur", 30000, 0, 8),
    p("produk-7", "toko-rezeki", "minyak", 17500, 40, 30),
    p("produk-8", "toko-rezeki", "cabai", 55000, 18, 30),
    p("produk-9", "toko-rezeki", "beras", 16200, 50, 32, false),
    p("produk-10", "toko-ical", "ayam", 37000, 30, 2),
    p("produk-11", "toko-ical", "telur", 28500, 45, 2),
    p("produk-12", "toko-ical", "cabai", 68000, 12, 4),
  ];
}

export function buatPengajuanAwal(sekarang: Date): Pengajuan[] {
  const hariIni = tanggalISO(sekarang);
  const kemarin = tanggalISO(hariLalu(sekarang, 1));
  return [
    {
      id: "aju-1",
      sumber: "warga",
      komoditasId: "telur",
      pasarId: "sentral",
      tokoId: null,
      lokasi: "Los Telur Blok C",
      harga: 30500,
      tanggal: hariIni,
      catatan: "Harga per kg di lapak dekat pintu timur.",
      pelaporNama: "Ibu Sari",
      pelaporId: null,
      status: "menunggu",
      alasan: "",
      dibuat: jamLalu(sekarang, 2),
    },
    {
      id: "aju-2",
      sumber: "warga",
      komoditasId: "cabai",
      pasarId: "terong",
      tokoId: null,
      lokasi: "Lapak sayur Blok C-10",
      harga: 78000,
      tanggal: hariIni,
      catatan: "Kata penjual pasokan sedang kurang.",
      pelaporNama: "Pak Rahman",
      pelaporId: null,
      status: "menunggu",
      alasan: "",
      dibuat: jamLalu(sekarang, 3),
    },
    {
      id: "aju-3",
      sumber: "warga",
      komoditasId: "minyak",
      pasarId: "daya",
      tokoId: null,
      lokasi: "Kios sembako Blok A-07",
      harga: 17500,
      tanggal: kemarin,
      catatan: "",
      pelaporNama: "Ibu Nur",
      pelaporId: null,
      status: "menunggu",
      alasan: "",
      dibuat: jamLalu(sekarang, 20),
    },
    {
      id: "aju-4",
      sumber: "penjual",
      komoditasId: "beras",
      pasarId: "sentral",
      tokoId: "toko-nurung",
      lokasi: "Los Sembako Blok A-12",
      harga: 16000,
      tanggal: hariIni,
      catatan: "",
      pelaporNama: "Lapak Sembako Daeng Nurung",
      pelaporId: "akun-nurung",
      status: "menunggu",
      alasan: "",
      dibuat: jamLalu(sekarang, 1),
    },
    {
      id: "aju-5",
      sumber: "penjual",
      komoditasId: "cabai",
      pasarId: "terong",
      tokoId: "toko-berkah",
      lokasi: "Blok B-05",
      harga: 58000,
      tanggal: hariIni,
      catatan: "",
      pelaporNama: "Toko Berkah Tani",
      pelaporId: "akun-berkah",
      status: "menunggu",
      alasan: "",
      dibuat: jamLalu(sekarang, 4),
    },
    {
      id: "aju-6",
      sumber: "warga",
      komoditasId: "beras",
      pasarId: "sentral",
      tokoId: null,
      lokasi: "Los Sembako Blok A",
      harga: 5000,
      tanggal: kemarin,
      catatan: "",
      pelaporNama: "Warga Demo",
      pelaporId: "akun-warga",
      status: "ditolak",
      alasan: "Harga tidak masuk akal, kemungkinan salah ketik.",
      dibuat: jamLalu(sekarang, 26),
    },
  ];
}

const ALAMAT_CONTOH = "Jl. Perintis Kemerdekaan, Tamalanrea, Makassar";

export function buatPesananAwal(sekarang: Date): Pesanan[] {
  return [
    {
      id: "pesanan-1",
      kode: "HP-1001",
      pembeliId: "akun-warga",
      pembeliNama: "Warga Demo",
      tokoId: "toko-nurung",
      item: [
        { produkId: "produk-1", komoditasId: "beras", nama: "Beras Premium", satuan: "kg", harga: 15500, jumlah: 5 },
        { produkId: "produk-2", komoditasId: "minyak", nama: "Minyak Goreng", satuan: "liter", harga: 17000, jumlah: 2 },
      ],
      metode: "antar",
      alamat: ALAMAT_CONTOH,
      bayar: "COD",
      ongkir: 8000,
      total: 119500,
      status: "Menunggu konfirmasi",
      dibuat: jamLalu(sekarang, 1),
    },
    {
      id: "pesanan-2",
      kode: "HP-1002",
      pembeliId: "akun-warga",
      pembeliNama: "Warga Demo",
      tokoId: "toko-berkah",
      item: [
        { produkId: "produk-4", komoditasId: "cabai", nama: "Cabai Merah", satuan: "kg", harga: 52000, jumlah: 1 },
      ],
      metode: "ambil",
      alamat: "",
      bayar: "QRIS",
      ongkir: 0,
      total: 52000,
      status: "Selesai",
      dibuat: jamLalu(sekarang, 50),
    },
    {
      id: "pesanan-3",
      kode: "HP-1003",
      pembeliId: null,
      pembeliNama: "Ibu Rahmawati",
      tokoId: "toko-nurung",
      item: [
        { produkId: "produk-3", komoditasId: "telur", nama: "Telur Ayam", satuan: "kg", harga: 29500, jumlah: 2 },
      ],
      metode: "antar",
      alamat: ALAMAT_CONTOH,
      bayar: "Transfer",
      ongkir: 8000,
      total: 67000,
      status: "Diproses",
      dibuat: jamLalu(sekarang, 5),
    },
    {
      id: "pesanan-4",
      kode: "HP-1004",
      pembeliId: null,
      pembeliNama: "Pak Anwar",
      tokoId: "toko-ical",
      item: [
        { produkId: "produk-10", komoditasId: "ayam", nama: "Daging Ayam", satuan: "kg", harga: 37000, jumlah: 3 },
      ],
      metode: "antar",
      alamat: ALAMAT_CONTOH,
      bayar: "COD",
      ongkir: 8000,
      total: 119000,
      status: "Dikirim",
      dibuat: jamLalu(sekarang, 9),
    },
  ];
}
