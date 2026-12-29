import { createFileRoute } from "@tanstack/react-router";

import { Halaman } from "@/components/Halaman";
import { DaftarLapak, HargaHariIni, TrenHarga } from "@/components/halaman/Beranda";
import { JudulHalaman, TabHalaman } from "@/components/umum";
import { bacaTab } from "@/lib/tab";

export const Route = createFileRoute("/")({
  validateSearch: bacaTab,
  head: () => ({
    meta: [
      { title: "Beranda | HargaPasar Makassar" },
      {
        name: "description",
        content:
          "Harga bahan pokok hari ini, tren harga, dan daftar lapak di pasar tradisional Makassar.",
      },
      { property: "og:title", content: "Beranda | HargaPasar Makassar" },
      {
        property: "og:description",
        content: "Cek harga, pilih yang termurah, pesan langsung.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Beranda,
});

function Beranda() {
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <Halaman>
      <JudulHalaman
        judul="Harga Bahan Pokok Makassar"
        deskripsi="Cek harga, pilih yang termurah, pesan langsung."
      />
      <TabHalaman
        aktif={tab}
        onGanti={(v) => void navigate({ to: ".", search: { tab: v }, replace: true })}
        tab={[
          { id: "harga", label: "Harga Hari Ini", isi: <HargaHariIni /> },
          { id: "tren", label: "Tren Harga", isi: <TrenHarga /> },
          { id: "lapak", label: "Daftar Lapak", isi: <DaftarLapak /> },
        ]}
      />
    </Halaman>
  );
}
