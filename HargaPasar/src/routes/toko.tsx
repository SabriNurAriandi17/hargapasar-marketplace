import { createFileRoute } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";

import { Halaman } from "@/components/Halaman";
import { HargaDanStok, PesananMasuk, ProfilToko } from "@/components/halaman/Toko";
import { JudulHalaman, Kosong, LABEL_STATUS_AKUN, TabHalaman } from "@/components/umum";
import { useApp } from "@/context/AppContext";
import type { StatusAkun } from "@/data/types";
import { bacaTab } from "@/lib/tab";

export const Route = createFileRoute("/toko")({
  validateSearch: bacaTab,
  head: () => ({
    meta: [
      { title: "Toko Saya | HargaPasar Makassar" },
      {
        name: "description",
        content:
          "Kelola profil lapak, ajukan harga, atur stok, dan proses pesanan masuk di HargaPasar.",
      },
      { property: "og:title", content: "Toko Saya | HargaPasar Makassar" },
      {
        property: "og:description",
        content: "Kelola lapak, harga, stok, dan pesanan masuk Anda.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HalamanToko,
});

const PESAN_STATUS: Record<Exclude<StatusAkun, "aktif">, string> = {
  menunggu:
    "Pendaftaran toko Anda sedang menunggu verifikasi admin. Fitur penjual bisa dipakai setelah disetujui.",
  nonaktif: "Akun Anda dinonaktifkan oleh admin. Fitur penjual tidak dapat dipakai sampai diaktifkan kembali.",
  ditangguhkan:
    "Akun Anda ditangguhkan oleh admin. Fitur penjual tidak dapat dipakai sampai penangguhan dicabut.",
  ditolak: "Pendaftaran toko Anda ditolak oleh admin. Fitur penjual tidak dapat dipakai.",
};

function IsiToko() {
  const { user, toko } = useApp();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const tokoSaya = toko.find((t) => t.id === user?.tokoId);

  if (!user || !tokoSaya)
    return (
      <Kosong
        ikon={ShieldAlert}
        judul="Toko tidak ditemukan"
        deskripsi="Akun ini belum terhubung dengan toko mana pun."
      />
    );

  if (user.status !== "aktif")
    return (
      <Kosong
        ikon={ShieldAlert}
        judul={`${tokoSaya.nama}: ${LABEL_STATUS_AKUN[user.status]}`}
        deskripsi={PESAN_STATUS[user.status]}
      />
    );

  return (
    <TabHalaman
      aktif={tab}
      onGanti={(v) => void navigate({ to: ".", search: { tab: v }, replace: true })}
      tab={[
        { id: "profil", label: "Profil dan Lokasi", isi: <ProfilToko toko={tokoSaya} /> },
        { id: "harga", label: "Harga dan Stok", isi: <HargaDanStok toko={tokoSaya} /> },
        { id: "pesanan", label: "Pesanan Masuk", isi: <PesananMasuk toko={tokoSaya} /> },
      ]}
    />
  );
}

function HalamanToko() {
  return (
    <Halaman boleh={(u) => u.tipe === "penjual"}>
      <JudulHalaman
        judul="Toko Saya"
        deskripsi="Kelola profil lapak, harga, stok, dan pesanan masuk."
      />
      <IsiToko />
    </Halaman>
  );
}
