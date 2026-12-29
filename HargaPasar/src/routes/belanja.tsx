import { createFileRoute } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";

import { Halaman } from "@/components/Halaman";
import { Katalog, Keranjang, LaporHarga, PesananSaya } from "@/components/halaman/Belanja";
import { JudulHalaman, Kosong, LABEL_STATUS_AKUN, TabHalaman } from "@/components/umum";
import { useApp } from "@/context/AppContext";
import { bacaTab } from "@/lib/tab";

export const Route = createFileRoute("/belanja")({
  validateSearch: bacaTab,
  head: () => ({
    meta: [
      { title: "Belanja | HargaPasar Makassar" },
      {
        name: "description",
        content:
          "Katalog bahan pokok dari lapak pasar tradisional Makassar: bandingkan harga, isi keranjang, pesan, dan laporkan harga.",
      },
      { property: "og:title", content: "Belanja | HargaPasar Makassar" },
      {
        property: "og:description",
        content: "Bandingkan harga lapak, pesan untuk diantar atau diambil sendiri.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HalamanBelanja,
});

function IsiBelanja() {
  const { user, keranjang } = useApp();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const ganti = (v: string) => void navigate({ to: ".", search: { tab: v }, replace: true });

  if (user && user.status !== "aktif")
    return (
      <Kosong
        ikon={ShieldAlert}
        judul={`Akun Anda berstatus ${LABEL_STATUS_AKUN[user.status]}`}
        deskripsi="Fitur belanja tidak dapat dipakai sampai admin mengaktifkan kembali akun Anda."
      />
    );

  const jumlah = keranjang.reduce((a, i) => a + i.jumlah, 0);
  return (
    <TabHalaman
      aktif={tab}
      onGanti={ganti}
      tab={[
        { id: "katalog", label: "Katalog", isi: <Katalog /> },
        {
          id: "keranjang",
          label: jumlah > 0 ? `Keranjang (${jumlah})` : "Keranjang",
          isi: <Keranjang onSelesai={() => ganti("pesanan")} />,
        },
        { id: "pesanan", label: "Pesanan Saya", isi: <PesananSaya /> },
        { id: "lapor", label: "Lapor Harga", isi: <LaporHarga /> },
      ]}
    />
  );
}

function HalamanBelanja() {
  return (
    <Halaman boleh={(u) => u.tipe === "pembeli"}>
      <JudulHalaman
        judul="Belanja"
        deskripsi="Bandingkan harga antar lapak, lalu pesan untuk diantar atau diambil sendiri."
      />
      <IsiBelanja />
    </Halaman>
  );
}
