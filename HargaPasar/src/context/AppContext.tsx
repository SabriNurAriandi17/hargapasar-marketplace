import { createContext, useContext, useRef, useState, type ReactNode } from "react";

import {
  AKUN_AWAL,
  KOMODITAS_AWAL,
  PASAR_AWAL,
  TOKO_AWAL,
  buatPengajuanAwal,
  buatPesananAwal,
  buatProdukAwal,
  buatRiwayatHarga,
} from "@/data/seed";
import type {
  Akun,
  ItemKeranjang,
  Komoditas,
  MetodeAmbil,
  MetodeBayar,
  Pasar,
  Pengajuan,
  Pesanan,
  Produk,
  StatusAkun,
  TipeClient,
  TitikHarga,
  Toko,
} from "@/data/types";
import {
  bisaDibatalkan,
  ongkirUntuk,
  statusBerikutnya,
  subtotal,
  tanggalISO,
  validasiProduk,
} from "@/lib/aturan";

export type Hasil = { ok: true; pesan: string } | { ok: false; pesan: string };

const ok = (pesan: string): Hasil => ({ ok: true, pesan });
const gagal = (pesan: string): Hasil => ({ ok: false, pesan });

export interface DataDaftar {
  nama: string;
  email: string;
  password: string;
  tipe: TipeClient;
  namaToko: string;
  pasarId: string;
  lokasi: string;
  jamBuka: string;
}

export interface DataLaporan {
  komoditasId: string;
  pasarId: string;
  lokasi: string;
  harga: number;
  tanggal: string;
  catatan: string;
}

interface AppValue {
  user: Akun | null;
  akun: Akun[];
  komoditas: Komoditas[];
  pasar: Pasar[];
  toko: Toko[];
  produk: Produk[];
  titikHarga: TitikHarga[];
  pengajuan: Pengajuan[];
  pesanan: Pesanan[];
  keranjang: ItemKeranjang[];

  tokoAktif: (tokoId: string) => boolean;
  statusToko: (tokoId: string) => StatusAkun;

  masuk: (email: string, password: string) => Hasil;
  keluar: () => void;
  daftar: (data: DataDaftar) => Hasil;

  ubahStatusAkun: (akunId: string, status: StatusAkun) => Hasil;
  setujuiPengajuan: (id: string) => Hasil;
  tolakPengajuan: (id: string, alasan: string) => Hasil;
  tambahProduk: (data: {
    tokoId: string;
    komoditasId: string;
    harga: number;
    stok: number;
    aktif: boolean;
  }) => Hasil;
  ubahProduk: (id: string, data: { harga: number; stok: number }) => Hasil;
  hapusProduk: (id: string) => Hasil;
  tambahKomoditas: (nama: string, satuan: string) => Hasil;
  hapusKomoditas: (id: string) => Hasil;
  tambahPasar: (nama: string) => Hasil;
  hapusPasar: (id: string) => Hasil;

  ubahProfilToko: (data: {
    nama: string;
    pasarId: string;
    lokasi: string;
    jamBuka: string;
  }) => Hasil;
  ubahStok: (produkId: string, stok: number) => Hasil;
  ajukanHarga: (komoditasId: string, harga: number) => Hasil;
  majukanPesanan: (id: string) => Hasil;

  laporHarga: (data: DataLaporan) => Hasil;
  tambahKeKeranjang: (produkId: string) => Hasil;
  ubahJumlahKeranjang: (produkId: string, jumlah: number) => void;
  hapusDariKeranjang: (produkId: string) => void;
  buatPesanan: (data: { metode: MetodeAmbil; alamat: string; bayar: MetodeBayar }) => Hasil;
  batalkanPesanan: (id: string) => Hasil;
}

const AppContext = createContext<AppValue | null>(null);

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AppProvider({ children }: { children: ReactNode }) {
  const [awal] = useState(() => new Date());
  const [akun, setAkun] = useState<Akun[]>(AKUN_AWAL);
  const [komoditas, setKomoditas] = useState<Komoditas[]>(() =>
    KOMODITAS_AWAL.map(({ id, nama, satuan }) => ({ id, nama, satuan })),
  );
  const [pasar, setPasar] = useState<Pasar[]>(PASAR_AWAL);
  const [toko, setToko] = useState<Toko[]>(TOKO_AWAL);
  const [produk, setProduk] = useState<Produk[]>(() => buatProdukAwal(awal));
  const [titikHarga, setTitikHarga] = useState<TitikHarga[]>(() => buatRiwayatHarga(awal));
  const [pengajuan, setPengajuan] = useState<Pengajuan[]>(() => buatPengajuanAwal(awal));
  const [pesanan, setPesanan] = useState<Pesanan[]>(() => buatPesananAwal(awal));
  const [keranjang, setKeranjang] = useState<ItemKeranjang[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const urut = useRef(0);

  const idBaru = (awalan: string) => {
    urut.current += 1;
    return `${awalan}-${Date.now()}-${urut.current}`;
  };

  const user = akun.find((a) => a.id === userId) ?? null;
  const admin = user?.role === "admin" && user.status === "aktif";
  const pembeliAktif = user?.tipe === "pembeli" && user.status === "aktif";
  const tokoSaya =
    user?.tipe === "penjual" ? (toko.find((t) => t.id === user.tokoId) ?? null) : null;
  const penjualAktif = tokoSaya !== null && user?.status === "aktif";

  const statusToko = (tokoId: string): StatusAkun => {
    const t = toko.find((x) => x.id === tokoId);
    return akun.find((a) => a.id === t?.pemilikId)?.status ?? "nonaktif";
  };
  const tokoAktif = (tokoId: string) => statusToko(tokoId) === "aktif";

  const PESAN_PENJUAL = "Fitur penjual hanya untuk akun penjual yang sudah aktif.";
  const PESAN_ADMIN = "Hanya admin yang dapat melakukan tindakan ini.";
  const PESAN_PEMBELI = "Fitur ini hanya untuk akun pembeli yang aktif.";

  const value: AppValue = {
    user,
    akun,
    komoditas,
    pasar,
    toko,
    produk,
    titikHarga,
    pengajuan,
    pesanan,
    keranjang,
    tokoAktif,
    statusToko,

    masuk(email, password) {
      const a = akun.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
      if (!a || a.password === "" || a.password !== password)
        return gagal("Email atau password salah.");
      setUserId(a.id);
      setKeranjang([]);
      return ok(`Selamat datang, ${a.nama}.`);
    },

    keluar() {
      setUserId(null);
      setKeranjang([]);
    },

    daftar(data) {
      const nama = data.nama.trim();
      const email = data.email.trim().toLowerCase();
      if (nama.length < 3) return gagal("Nama minimal 3 karakter.");
      if (!POLA_EMAIL.test(email)) return gagal("Format email tidak valid.");
      if (data.password.length < 6) return gagal("Password minimal 6 karakter.");
      if (akun.some((a) => a.email.toLowerCase() === email))
        return gagal("Email sudah terdaftar.");
      const akunId = idBaru("akun");
      if (data.tipe === "penjual") {
        if (data.namaToko.trim().length < 3) return gagal("Nama toko minimal 3 karakter.");
        if (!pasar.some((p) => p.id === data.pasarId)) return gagal("Pilih pasar tempat berjualan.");
        if (data.lokasi.trim().length < 3) return gagal("Nama lokasi lapak minimal 3 karakter.");
        if (data.jamBuka.trim().length < 3) return gagal("Jam buka wajib diisi.");
        const tokoId = idBaru("toko");
        setToko((s) => [
          ...s,
          {
            id: tokoId,
            nama: data.namaToko.trim(),
            pasarId: data.pasarId,
            lokasi: data.lokasi.trim(),
            jamBuka: data.jamBuka.trim(),
            pemilikId: akunId,
          },
        ]);
        setAkun((s) => [
          ...s,
          {
            id: akunId,
            nama,
            email,
            password: data.password,
            role: "client",
            tipe: "penjual",
            tokoId,
            status: "menunggu",
          },
        ]);
        setUserId(akunId);
        setKeranjang([]);
        return ok("Pendaftaran berhasil. Toko Anda menunggu verifikasi admin.");
      }
      setAkun((s) => [
        ...s,
        {
          id: akunId,
          nama,
          email,
          password: data.password,
          role: "client",
          tipe: "pembeli",
          tokoId: null,
          status: "aktif",
        },
      ]);
      setUserId(akunId);
      setKeranjang([]);
      return ok("Pendaftaran berhasil. Akun pembeli Anda sudah aktif.");
    },

    ubahStatusAkun(akunId, status) {
      if (!admin) return gagal(PESAN_ADMIN);
      const a = akun.find((x) => x.id === akunId);
      if (!a) return gagal("Akun tidak ditemukan.");
      if (a.role === "admin") return gagal("Status akun admin tidak dapat diubah.");
      setAkun((s) => s.map((x) => (x.id === akunId ? { ...x, status } : x)));
      return ok(`Status akun ${a.nama} diperbarui.`);
    },

    setujuiPengajuan(id) {
      if (!admin) return gagal(PESAN_ADMIN);
      const p = pengajuan.find((x) => x.id === id);
      if (!p || p.status !== "menunggu") return gagal("Pengajuan tidak ditemukan.");
      setPengajuan((s) => s.map((x) => (x.id === id ? { ...x, status: "valid" } : x)));
      setTitikHarga((s) => [
        ...s,
        {
          id: idBaru("titik"),
          komoditasId: p.komoditasId,
          pasarId: p.pasarId,
          harga: p.harga,
          tanggal: p.tanggal,
        },
      ]);
      if (p.sumber === "penjual" && p.tokoId) {
        const tokoId = p.tokoId;
        const sekarang = new Date().toISOString();
        setProduk((s) =>
          s.some((x) => x.tokoId === tokoId && x.komoditasId === p.komoditasId)
            ? s.map((x) =>
                x.tokoId === tokoId && x.komoditasId === p.komoditasId
                  ? { ...x, harga: p.harga, diperbarui: sekarang }
                  : x,
              )
            : [
                ...s,
                {
                  id: idBaru("produk"),
                  tokoId,
                  komoditasId: p.komoditasId,
                  harga: p.harga,
                  stok: 0,
                  aktif: true,
                  diperbarui: sekarang,
                },
              ],
        );
      }
      return ok("Harga disetujui dan masuk ke data harga.");
    },

    tolakPengajuan(id, alasan) {
      if (!admin) return gagal(PESAN_ADMIN);
      if (alasan.trim().length < 3) return gagal("Isi alasan singkat penolakan.");
      const p = pengajuan.find((x) => x.id === id);
      if (!p || p.status !== "menunggu") return gagal("Pengajuan tidak ditemukan.");
      setPengajuan((s) =>
        s.map((x) => (x.id === id ? { ...x, status: "ditolak", alasan: alasan.trim() } : x)),
      );
      return ok("Harga ditolak.");
    },

    tambahProduk(data) {
      if (!admin) return gagal(PESAN_ADMIN);
      if (data.tokoId && !tokoAktif(data.tokoId)) return gagal("Toko harus berstatus aktif.");
      const salah = validasiProduk(produk, data);
      if (salah) return gagal(salah);
      setProduk((s) => [
        ...s,
        { id: idBaru("produk"), ...data, diperbarui: new Date().toISOString() },
      ]);
      return ok("Produk ditambahkan.");
    },

    ubahProduk(id, data) {
      if (!admin) return gagal(PESAN_ADMIN);
      if (!Number.isFinite(data.harga) || data.harga <= 0) return gagal("Harga harus lebih dari 0.");
      if (!Number.isInteger(data.stok) || data.stok < 0)
        return gagal("Stok tidak boleh kurang dari 0.");
      setProduk((s) =>
        s.map((x) =>
          x.id === id
            ? {
                ...x,
                stok: data.stok,
                harga: data.harga,
                diperbarui: x.harga === data.harga ? x.diperbarui : new Date().toISOString(),
              }
            : x,
        ),
      );
      return ok("Produk diperbarui.");
    },

    hapusProduk(id) {
      if (!admin) return gagal(PESAN_ADMIN);
      setProduk((s) => s.filter((x) => x.id !== id));
      setKeranjang((s) => s.filter((x) => x.produkId !== id));
      return ok("Produk dihapus.");
    },

    tambahKomoditas(nama, satuan) {
      if (!admin) return gagal(PESAN_ADMIN);
      const n = nama.trim();
      const st = satuan.trim();
      if (n.length < 3) return gagal("Nama komoditas minimal 3 karakter.");
      if (st.length < 1) return gagal("Satuan wajib diisi.");
      if (komoditas.some((k) => k.nama.toLowerCase() === n.toLowerCase()))
        return gagal("Komoditas dengan nama itu sudah ada.");
      setKomoditas((s) => [...s, { id: idBaru("komoditas"), nama: n, satuan: st }]);
      return ok("Komoditas ditambahkan.");
    },

    hapusKomoditas(id) {
      if (!admin) return gagal(PESAN_ADMIN);
      if (produk.some((p) => p.komoditasId === id))
        return gagal("Komoditas masih dipakai produk. Hapus produknya terlebih dahulu.");
      setKomoditas((s) => s.filter((k) => k.id !== id));
      setTitikHarga((s) => s.filter((t) => t.komoditasId !== id));
      setPengajuan((s) => s.filter((p) => p.komoditasId !== id));
      return ok("Komoditas dihapus.");
    },

    tambahPasar(nama) {
      if (!admin) return gagal(PESAN_ADMIN);
      const n = nama.trim();
      if (n.length < 3) return gagal("Nama pasar minimal 3 karakter.");
      if (pasar.some((p) => p.nama.toLowerCase() === n.toLowerCase()))
        return gagal("Pasar dengan nama itu sudah ada.");
      setPasar((s) => [...s, { id: idBaru("pasar"), nama: n }]);
      return ok("Pasar ditambahkan.");
    },

    hapusPasar(id) {
      if (!admin) return gagal(PESAN_ADMIN);
      if (toko.some((t) => t.pasarId === id))
        return gagal("Pasar masih dipakai toko, tidak dapat dihapus.");
      setPasar((s) => s.filter((p) => p.id !== id));
      setTitikHarga((s) => s.filter((t) => t.pasarId !== id));
      setPengajuan((s) => s.filter((p) => p.pasarId !== id));
      return ok("Pasar dihapus.");
    },

    ubahProfilToko(data) {
      if (!penjualAktif || !tokoSaya) return gagal(PESAN_PENJUAL);
      if (data.nama.trim().length < 3) return gagal("Nama toko minimal 3 karakter.");
      if (!pasar.some((p) => p.id === data.pasarId)) return gagal("Pilih pasar tempat berjualan.");
      if (data.lokasi.trim().length < 3) return gagal("Nama lokasi lapak minimal 3 karakter.");
      if (data.jamBuka.trim().length < 3) return gagal("Jam buka wajib diisi.");
      const id = tokoSaya.id;
      setToko((s) =>
        s.map((t) =>
          t.id === id
            ? {
                ...t,
                nama: data.nama.trim(),
                pasarId: data.pasarId,
                lokasi: data.lokasi.trim(),
                jamBuka: data.jamBuka.trim(),
              }
            : t,
        ),
      );
      return ok("Profil toko disimpan.");
    },

    ubahStok(produkId, stok) {
      if (!penjualAktif || !tokoSaya) return gagal(PESAN_PENJUAL);
      const p = produk.find((x) => x.id === produkId);
      if (!p || p.tokoId !== tokoSaya.id) return gagal("Anda hanya dapat mengubah data toko sendiri.");
      const nilai = Math.max(0, Math.floor(Number.isFinite(stok) ? stok : 0));
      setProduk((s) => s.map((x) => (x.id === produkId ? { ...x, stok: nilai } : x)));
      return ok("Stok diperbarui.");
    },

    ajukanHarga(komoditasId, harga) {
      if (!penjualAktif || !tokoSaya || !user) return gagal(PESAN_PENJUAL);
      if (!komoditas.some((k) => k.id === komoditasId)) return gagal("Komoditas tidak ditemukan.");
      if (!Number.isFinite(harga) || harga <= 0) return gagal("Harga harus lebih dari 0.");
      if (
        pengajuan.some(
          (p) =>
            p.tokoId === tokoSaya.id && p.komoditasId === komoditasId && p.status === "menunggu",
        )
      )
        return gagal("Masih ada pengajuan harga yang menunggu persetujuan admin.");
      const sekarang = new Date();
      setPengajuan((s) => [
        {
          id: idBaru("aju"),
          sumber: "penjual",
          komoditasId,
          pasarId: tokoSaya.pasarId,
          tokoId: tokoSaya.id,
          lokasi: tokoSaya.lokasi,
          harga: Math.round(harga),
          tanggal: tanggalISO(sekarang),
          catatan: "",
          pelaporNama: tokoSaya.nama,
          pelaporId: user.id,
          status: "menunggu",
          alasan: "",
          dibuat: sekarang.toISOString(),
        },
        ...s,
      ]);
      return ok("Harga dikirim dan menunggu persetujuan admin.");
    },

    majukanPesanan(id) {
      if (!penjualAktif || !tokoSaya) return gagal(PESAN_PENJUAL);
      const p = pesanan.find((x) => x.id === id);
      if (!p || p.tokoId !== tokoSaya.id) return gagal("Pesanan bukan milik toko Anda.");
      const berikut = statusBerikutnya(p.status, p.metode);
      if (!berikut) return gagal("Status pesanan sudah tidak dapat diubah.");
      if (p.status === "Menunggu konfirmasi") {
        for (const i of p.item) {
          const pr = produk.find((x) => x.id === i.produkId);
          if (!pr || pr.stok < i.jumlah)
            return gagal(`Stok ${i.nama} tidak cukup untuk mengonfirmasi pesanan.`);
        }
        setProduk((s) =>
          s.map((x) => {
            const i = p.item.find((y) => y.produkId === x.id);
            return i ? { ...x, stok: x.stok - i.jumlah } : x;
          }),
        );
      }
      setPesanan((s) => s.map((x) => (x.id === id ? { ...x, status: berikut } : x)));
      return ok(`Pesanan ${p.kode} kini berstatus ${berikut}.`);
    },

    laporHarga(data) {
      if (!pembeliAktif || !user) return gagal(PESAN_PEMBELI);
      if (!komoditas.some((k) => k.id === data.komoditasId)) return gagal("Pilih komoditas.");
      if (!pasar.some((p) => p.id === data.pasarId)) return gagal("Pilih pasar.");
      if (data.lokasi.trim().length < 3) return gagal("Nama lokasi atau toko minimal 3 karakter.");
      if (!Number.isFinite(data.harga) || data.harga <= 0) return gagal("Harga harus lebih dari 0.");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(data.tanggal)) return gagal("Tanggal wajib diisi.");
      if (data.tanggal > tanggalISO(new Date())) return gagal("Tanggal tidak boleh di masa depan.");
      setPengajuan((s) => [
        {
          id: idBaru("aju"),
          sumber: "warga",
          komoditasId: data.komoditasId,
          pasarId: data.pasarId,
          tokoId: null,
          lokasi: data.lokasi.trim(),
          harga: Math.round(data.harga),
          tanggal: data.tanggal,
          catatan: data.catatan.trim(),
          pelaporNama: user.nama,
          pelaporId: user.id,
          status: "menunggu",
          alasan: "",
          dibuat: new Date().toISOString(),
        },
        ...s,
      ]);
      return ok("Laporan terkirim dan menunggu validasi admin.");
    },

    tambahKeKeranjang(produkId) {
      if (!pembeliAktif) return gagal(PESAN_PEMBELI);
      const p = produk.find((x) => x.id === produkId);
      if (!p || !p.aktif || !tokoAktif(p.tokoId)) return gagal("Produk tidak tersedia.");
      if (p.stok <= 0) return gagal("Stok produk habis.");
      const ada = keranjang.find((x) => x.produkId === produkId);
      if (ada && ada.jumlah >= p.stok) return gagal("Jumlah sudah mencapai stok yang tersedia.");
      setKeranjang((s) =>
        ada
          ? s.map((x) => (x.produkId === produkId ? { ...x, jumlah: x.jumlah + 1 } : x))
          : [...s, { produkId, jumlah: 1 }],
      );
      return ok("Ditambahkan ke keranjang.");
    },

    ubahJumlahKeranjang(produkId, jumlah) {
      const p = produk.find((x) => x.id === produkId);
      const maks = p?.stok ?? 0;
      const nilai = Math.min(maks, Math.max(1, Math.floor(Number.isFinite(jumlah) ? jumlah : 1)));
      setKeranjang((s) => s.map((x) => (x.produkId === produkId ? { ...x, jumlah: nilai } : x)));
    },

    hapusDariKeranjang(produkId) {
      setKeranjang((s) => s.filter((x) => x.produkId !== produkId));
    },

    buatPesanan({ metode, alamat, bayar }) {
      if (!pembeliAktif || !user) return gagal(PESAN_PEMBELI);
      if (keranjang.length === 0) return gagal("Keranjang masih kosong.");
      if (metode === "antar" && alamat.trim().length < 5)
        return gagal("Alamat pengantaran wajib diisi.");
      const perToko = new Map<string, Pesanan["item"]>();
      for (const k of keranjang) {
        const p = produk.find((x) => x.id === k.produkId);
        const km = komoditas.find((x) => x.id === p?.komoditasId);
        if (!p || !km || !p.aktif || !tokoAktif(p.tokoId))
          return gagal("Ada produk di keranjang yang sudah tidak tersedia.");
        if (k.jumlah > p.stok) return gagal(`Jumlah ${km.nama} melebihi stok yang tersedia.`);
        const daftar = perToko.get(p.tokoId) ?? [];
        daftar.push({
          produkId: p.id,
          komoditasId: km.id,
          nama: km.nama,
          satuan: km.satuan,
          harga: p.harga,
          jumlah: k.jumlah,
        });
        perToko.set(p.tokoId, daftar);
      }
      const sekarang = new Date().toISOString();
      const ongkir = ongkirUntuk(metode);
      let nomor = 1001 + pesanan.length;
      const baru: Pesanan[] = [];
      perToko.forEach((item, tokoId) => {
        baru.push({
          id: idBaru("pesanan"),
          kode: `HP-${nomor++}`,
          pembeliId: user.id,
          pembeliNama: user.nama,
          tokoId,
          item,
          metode,
          alamat: metode === "antar" ? alamat.trim() : "",
          bayar,
          ongkir,
          total: subtotal(item) + ongkir,
          status: "Menunggu konfirmasi",
          dibuat: sekarang,
        });
      });
      setPesanan((s) => [...baru, ...s]);
      setKeranjang([]);
      return ok(
        baru.length > 1
          ? `${baru.length} pesanan dibuat, satu untuk setiap toko.`
          : "Pesanan dibuat dan menunggu konfirmasi penjual.",
      );
    },

    batalkanPesanan(id) {
      if (!user) return gagal(PESAN_PEMBELI);
      const p = pesanan.find((x) => x.id === id);
      if (!p || p.pembeliId !== user.id) return gagal("Pesanan tidak ditemukan.");
      if (!bisaDibatalkan(p.status))
        return gagal("Pesanan hanya dapat dibatalkan saat menunggu konfirmasi.");
      setPesanan((s) => s.map((x) => (x.id === id ? { ...x, status: "Dibatalkan" } : x)));
      return ok(`Pesanan ${p.kode} dibatalkan.`);
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppValue {
  const v = useContext(AppContext);
  if (!v) throw new Error("useApp harus dipakai di dalam AppProvider");
  return v;
}
