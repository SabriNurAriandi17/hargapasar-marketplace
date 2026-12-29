import { Clock, LineChart as IkonGrafik, MapPin, Minus, Store, TrendingDown, TrendingUp } from "lucide-react";
import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Kosong, LabelHarga, Lencana, Pilih } from "@/components/umum";
import { useApp } from "@/context/AppContext";
import {
  formatTanggalPendek,
  formatWaktu,
  hariLalu,
  perluDiperbarui,
  persen,
  rataRataHarga,
  rentangTanggal,
  rupiah,
  selisihPersen,
  tanggalISO,
} from "@/lib/aturan";

function Perubahan({ nilai }: { nilai: number | null }) {
  if (nilai === null) return <span className="text-muted-foreground">Belum ada data</span>;
  if (Math.abs(nilai) < 0.05)
    return (
      <span className="inline-flex items-center gap-1 text-muted-foreground">
        <Minus className="size-4" aria-hidden />
        Stabil
      </span>
    );
  const naik = nilai > 0;
  const Ikon = naik ? TrendingUp : TrendingDown;
  return (
    <span className={`inline-flex items-center gap-1 font-semibold ${naik ? "text-up" : "text-down"}`}>
      <Ikon className="size-4" aria-hidden />
      {naik ? "Naik" : "Turun"} {persen(nilai)}
    </span>
  );
}

export function HargaHariIni() {
  const { komoditas, pasar, toko, titikHarga, tokoAktif } = useApp();
  const sekarang = new Date();
  const hariIni = tanggalISO(sekarang);
  const kemarin = tanggalISO(hariLalu(sekarang, 1));

  const baris = komoditas.map((k) => {
    const kini = rataRataHarga(titikHarga, k.id, [hariIni]);
    const lalu = rataRataHarga(titikHarga, k.id, [kemarin]);
    return { k, kini, lalu, ubah: kini === null ? null : selisihPersen(kini, lalu) };
  });
  const tertinggi = baris
    .filter((b) => b.ubah !== null && b.ubah > 0.05)
    .sort((a, b) => (b.ubah ?? 0) - (a.ubah ?? 0))[0];
  const lapakAktif = toko.filter((t) => tokoAktif(t.id)).length;

  const statistik = [
    { label: "Komoditas dipantau", nilai: String(komoditas.length), ket: "bahan pokok" },
    { label: "Pasar terpantau", nilai: String(pasar.length), ket: "pasar tradisional" },
    { label: "Lapak aktif", nilai: String(lapakAktif), ket: "siap melayani pesanan" },
    {
      label: "Kenaikan tertinggi",
      nilai: tertinggi ? tertinggi.k.nama : "Tidak ada",
      ket: tertinggi?.ubah != null ? `${persen(tertinggi.ubah)} dari kemarin` : "harga naik hari ini",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statistik.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
              <p className="mt-1 text-xl font-bold leading-tight">{s.nilai}</p>
              <p className="mt-1 text-xs text-muted-foreground">{s.ket}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {baris.length === 0 ? (
        <Kosong
          ikon={IkonGrafik}
          judul="Belum ada komoditas"
          deskripsi="Admin belum menambahkan komoditas yang dipantau."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Komoditas</TableHead>
                  <TableHead>Rata-rata hari ini</TableHead>
                  <TableHead>Kemarin</TableHead>
                  <TableHead>Perubahan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {baris.map(({ k, kini, lalu, ubah }) => (
                  <TableRow key={k.id}>
                    <TableCell className="font-semibold">
                      {k.nama}
                      <span className="block text-xs font-normal text-muted-foreground">
                        per {k.satuan}
                      </span>
                    </TableCell>
                    <TableCell>
                      {kini === null ? (
                        <span className="text-muted-foreground">Belum ada data</span>
                      ) : (
                        <LabelHarga harga={kini} />
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {lalu === null ? "-" : rupiah(lalu)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Perubahan nilai={ubah} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
      <p className="text-xs text-muted-foreground">
        Rata-rata hanya dihitung dari harga yang sudah disetujui admin.
      </p>
    </div>
  );
}

export function TrenHarga() {
  const { komoditas, pasar, titikHarga } = useApp();
  const [komoditasId, setKomoditasId] = useState(komoditas[0]?.id ?? "");
  const [pasarId, setPasarId] = useState("semua");
  const [hari, setHari] = useState("7");

  const terpilih = komoditas.find((k) => k.id === komoditasId) ?? komoditas[0];
  const data = terpilih
    ? rentangTanggal(new Date(), Number(hari)).map((t) => ({
        tanggal: formatTanggalPendek(t),
        harga: rataRataHarga(titikHarga, terpilih.id, [t], pasarId === "semua" ? undefined : pasarId),
      }))
    : [];
  const adaData = data.some((d) => d.harga !== null);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Pilih
          label="Komoditas"
          value={terpilih?.id ?? ""}
          onChange={setKomoditasId}
          opsi={komoditas.map((k) => ({ value: k.id, label: k.nama }))}
        />
        <Pilih
          label="Pasar"
          value={pasarId}
          onChange={setPasarId}
          opsi={[{ value: "semua", label: "Semua pasar" }, ...pasar.map((p) => ({ value: p.id, label: p.nama }))]}
        />
        <Pilih
          label="Rentang waktu"
          value={hari}
          onChange={setHari}
          opsi={[
            { value: "7", label: "7 hari terakhir" },
            { value: "14", label: "14 hari terakhir" },
          ]}
        />
      </div>
      {!terpilih || !adaData ? (
        <Kosong
          ikon={IkonGrafik}
          judul="Belum ada data tren"
          deskripsi="Belum ada harga yang disetujui untuk pilihan ini. Coba komoditas atau pasar lain."
        />
      ) : (
        <Card>
          <CardContent className="p-4">
            <p className="font-semibold">
              {terpilih.nama}
              <span className="font-normal text-muted-foreground"> per {terpilih.satuan}</span>
            </p>
            <div className="mt-4 h-72 w-full" data-testid="grafik-tren">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="tanggal" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                  <YAxis
                    width={64}
                    tick={{ fontSize: 12 }}
                    stroke="var(--muted-foreground)"
                    domain={["auto", "auto"]}
                    tickFormatter={(v: number) => v.toLocaleString("id-ID")}
                  />
                  <Tooltip
                    formatter={(v) => [rupiah(Number(v)), "Rata-rata"]}
                    contentStyle={{ borderRadius: 12, borderColor: "var(--border)" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="harga"
                    stroke="var(--primary-hover)"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "var(--info)", stroke: "var(--info)" }}
                    connectNulls
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function DaftarLapak() {
  const { toko, pasar, komoditas, produk, tokoAktif } = useApp();
  const [pasarId, setPasarId] = useState("semua");
  const [komoditasId, setKomoditasId] = useState("semua");
  const [cari, setCari] = useState("");
  const sekarang = new Date();
  const kata = cari.trim().toLowerCase();

  const daftar = toko
    .filter((t) => tokoAktif(t.id))
    .map((t) => ({
      t,
      dagangan: produk.filter((p) => p.tokoId === t.id && p.aktif),
    }))
    .filter(({ t, dagangan }) => {
      if (pasarId !== "semua" && t.pasarId !== pasarId) return false;
      if (komoditasId !== "semua" && !dagangan.some((p) => p.komoditasId === komoditasId))
        return false;
      return kata === "" || `${t.nama} ${t.lokasi}`.toLowerCase().includes(kata);
    });

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Input
          aria-label="Cari lapak"
          placeholder="Cari nama toko atau lokasi"
          className="bg-card"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
        />
        <Pilih
          label="Filter pasar"
          value={pasarId}
          onChange={setPasarId}
          opsi={[{ value: "semua", label: "Semua pasar" }, ...pasar.map((p) => ({ value: p.id, label: p.nama }))]}
        />
        <Pilih
          label="Filter komoditas"
          value={komoditasId}
          onChange={setKomoditasId}
          opsi={[
            { value: "semua", label: "Semua komoditas" },
            ...komoditas.map((k) => ({ value: k.id, label: k.nama })),
          ]}
        />
      </div>

      {daftar.length === 0 ? (
        <Kosong
          ikon={Store}
          judul="Lapak tidak ditemukan"
          deskripsi="Tidak ada lapak aktif yang cocok. Ubah kata pencarian atau filter."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {daftar.map(({ t, dagangan }) => {
            const terbaru = dagangan
              .map((p) => p.diperbarui)
              .sort()
              .at(-1);
            return (
              <Card key={t.id} data-testid="kartu-lapak">
                <CardContent className="space-y-3 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-bold leading-tight">{t.nama}</h3>
                      <p className="text-sm text-muted-foreground">
                        {pasar.find((p) => p.id === t.pasarId)?.nama ?? "Pasar tidak diketahui"}
                      </p>
                    </div>
                    {terbaru && perluDiperbarui(terbaru, sekarang) ? (
                      <Lencana nada="oranye">Perlu diperbarui</Lencana>
                    ) : null}
                  </div>
                  <div className="space-y-1 text-sm">
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                      {t.lokasi}
                    </p>
                    <p className="flex items-start gap-2">
                      <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                      Buka {t.jamBuka}
                    </p>
                  </div>
                  {dagangan.length === 0 ? (
                    <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                      Belum ada harga dagangan yang disetujui.
                    </p>
                  ) : (
                    <ul className="divide-y rounded-md border">
                      {dagangan.map((p) => {
                        const k = komoditas.find((x) => x.id === p.komoditasId);
                        return (
                          <li key={p.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                            <span className="min-w-0 truncate">{k?.nama ?? "Komoditas"}</span>
                            <LabelHarga harga={p.harga} satuan={k?.satuan ?? ""} />
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {terbaru ? `Harga diperbarui ${formatWaktu(terbaru)}` : "Belum ada pembaruan harga"}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
