import { createFileRoute } from "@tanstack/react-router";

import { Halaman } from "@/components/Halaman";
import { Card, CardContent } from "@/components/ui/card";
import { JudulHalaman } from "@/components/umum";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Panel Admin | HargaPasar Makassar" },
      {
        name: "description",
        content: "Halaman khusus admin HargaPasar Makassar.",
      },
      { property: "og:title", content: "Panel Admin | HargaPasar Makassar" },
      {
        property: "og:description",
        content: "Halaman khusus admin HargaPasar Makassar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PanelAdmin,
});

function PanelAdmin() {
  return (
    <Halaman boleh={(user) => user.role === "admin" && user.status === "aktif"}>
      <JudulHalaman judul="Panel Admin" deskripsi="Halaman khusus admin HargaPasar." />
      <Card>
        <CardContent className="space-y-2 p-6">
          <h2 className="font-semibold">Panel Admin belum lengkap</h2>
          <p className="text-sm text-muted-foreground">
            Validasi Harga, Akun Pengguna, Kelola Produk, Kelola Data, dan Semua Pesanan belum
            tersedia di halaman ini.
          </p>
        </CardContent>
      </Card>
    </Halaman>
  );
}