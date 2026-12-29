import { describe, expect, it } from "vitest";

import {
  bisaDibatalkan,
  diAtasRataRata,
  hargaWajar,
  ongkirUntuk,
  perluDiperbarui,
  rataRata7Hari,
  statusBerikutnya,
  tanggalISO,
  validasiProduk,
} from "@/lib/aturan";

describe("aturan HargaPasar", () => {
  it("menandai tidak wajar hanya bila selisih lebih dari 20% dari rata-rata 7 hari", () => {
    expect(hargaWajar(60000, 50000)).toBe(true);
    expect(hargaWajar(60100, 50000)).toBe(false);
    expect(hargaWajar(39900, 50000)).toBe(false);
  });

  it("menandai di atas rata-rata hanya bila lebih dari 10% di atasnya", () => {
    expect(diAtasRataRata(11000, 10000)).toBe(false);
    expect(diAtasRataRata(11100, 10000)).toBe(true);
  });

  it("menghitung rata-rata 7 hari hanya dari 7 hari terakhir", () => {
    const hariIni = new Date(2026, 11, 20);
    const titik = [
      { id: "a", komoditasId: "k", pasarId: "p", harga: 10000, tanggal: tanggalISO(hariIni) },
      { id: "b", komoditasId: "k", pasarId: "p", harga: 20000, tanggal: "2026-12-14" },
      { id: "c", komoditasId: "k", pasarId: "p", harga: 90000, tanggal: "2026-12-13" },
    ];
    expect(rataRata7Hari(titik, "k", hariIni)).toBe(15000);
  });

  it("ongkir Rp 8.000 untuk Antar dan gratis untuk Ambil sendiri", () => {
    expect(ongkirUntuk("antar")).toBe(8000);
    expect(ongkirUntuk("ambil")).toBe(0);
  });

  it("pesanan hanya bisa dibatalkan saat Menunggu konfirmasi", () => {
    expect(bisaDibatalkan("Menunggu konfirmasi")).toBe(true);
    expect(bisaDibatalkan("Diproses")).toBe(false);
    expect(bisaDibatalkan("Selesai")).toBe(false);
  });

  it("status pesanan maju bertahap sesuai cara pengambilan", () => {
    expect(statusBerikutnya("Menunggu konfirmasi", "antar")).toBe("Diproses");
    expect(statusBerikutnya("Diproses", "antar")).toBe("Dikirim");
    expect(statusBerikutnya("Diproses", "ambil")).toBe("Siap diambil");
    expect(statusBerikutnya("Siap diambil", "ambil")).toBe("Selesai");
    expect(statusBerikutnya("Selesai", "antar")).toBeNull();
    expect(statusBerikutnya("Dibatalkan", "antar")).toBeNull();
  });

  it("lapak perlu diperbarui bila harga lebih dari 24 jam", () => {
    const sekarang = new Date("2026-12-20T12:00:00Z");
    expect(perluDiperbarui("2026-12-19T12:30:00Z", sekarang)).toBe(false);
    expect(perluDiperbarui("2026-12-19T11:00:00Z", sekarang)).toBe(true);
  });

  it("produk baru: harga > 0, stok >= 0, kombinasi toko dan komoditas tidak ganda", () => {
    const ada = [{ tokoId: "t1", komoditasId: "beras" }];
    const dasar = { tokoId: "t1", komoditasId: "telur", harga: 1000, stok: 0 };
    expect(validasiProduk(ada, dasar)).toBeNull();
    expect(validasiProduk(ada, { ...dasar, harga: 0 })).not.toBeNull();
    expect(validasiProduk(ada, { ...dasar, stok: -1 })).not.toBeNull();
    expect(validasiProduk(ada, { ...dasar, komoditasId: "beras" })).not.toBeNull();
  });
});
