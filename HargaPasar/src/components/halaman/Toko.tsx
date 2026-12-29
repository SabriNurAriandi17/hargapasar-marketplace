import { ClipboardList, PackageOpen } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Kosong,
  LABEL_STATUS_AKUN,
  LABEL_STATUS_PENGAJUAN,
  Pilih,
  StatusBadge,
  angka,
  kabari,
} from "@/components/umum";
import { useApp } from "@/context/AppContext";
import type { Komoditas, Pengajuan, Produk, Toko } from "@/data/types";
import { formatWaktu, rupiah, statusBerikutnya } from "@/lib/aturan";

export function ProfilToko({ toko }: { toko: Toko }) {
  const { user, pasar, ubahProfilToko } = useApp();
  const [nama, setNama] = useState(toko.nama);
  const [pasarId, setPasarId] = useState(toko.pasarId);
  const [lokasi, setLokasi] = useState(toko.lokasi);
  const [jamBuka, setJamBuka] = useState(toko.jamBuka);

  const kirim = (e: FormEvent) => {
    e.preventDefault();
    kabari(ubahProfilToko({ nama, pasarId, lokasi, jamBuka }));
  };

  return (
    <Card className="max-w-xl">
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Profil dan lokasi lapak</h2>
          {user ? <StatusBadge status={LABEL_STATUS_AKUN[user.status]} /> : null}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Status verifikasi ditentukan oleh admin.</p>
        <form onSubmit={kirim} className="mt-4 space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="toko-nama">Nama toko</Label>
            <Input id="toko-nama" value={nama} onChange={(e) => setNama(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="toko-pasar">Pasar</Label>
            <Pilih
              id="toko-pasar"
              label="Pasar"
              value={pasarId}
              onChange={setPasarId}
              opsi={pasar.map((p) => ({ value: p.id, label: p.nama }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="toko-lokasi">Nama lokasi lapak</Label>
            <Input id="toko-lokasi" value={lokasi} onChange={(e) => setLokasi(e.target.value)} />
            <p className="text-xs text-muted-foreground">Minimal 3 karakter, misalnya blok dan nomor los.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="toko-jam">Jam buka</Label>
            <Input id="toko-jam" value={jamBuka} onChange={(e) => setJamBuka(e.target.value)} />
          </div>
          <Button type="submit">Simpan profil</Button>
        </form>
      </CardContent>
    </Card>
  );
}

function BarisHarga({
  komoditas,
  produk,
  terakhir,
}: {
  komoditas: Komoditas;
  produk: Produk | undefined;
  terakhir: Pengajuan | undefined;
}) {
  const { ajukanHarga, ubahStok } = useApp();
  const [harga, setHarga] = useState("");
  const [stok, setStok] = useState(produk ? String(produk.stok) : "");
  const menunggu = terakhir?.status === "menunggu";

  return (
    <TableRow data-testid={`baris-harga-${komoditas.id}`}>
      <TableCell className="font-semibold">
        {komoditas.nama}
        <span className="block text-xs font-normal text-muted-foreground">per {komoditas.satuan}</span>
      </TableCell>
      <TableCell className="whitespace-nowrap">
        {produk ? rupiah(produk.harga) : <span className="text-muted-foreground">Belum ada</span>}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Input
            aria-label={`Harga baru ${komoditas.nama}`}
            className="h-8 w-28"
            inputMode="numeric"
            placeholder="Harga baru"
            value={harga}
            onChange={(e) => setHarga(e.target.value)}
          />
          <Button
            size="sm"
            disabled={menunggu || harga.trim() === ""}
            onClick={() => {
              if (kabari(ajukanHarga(komoditas.id, angka(harga)))) setHarga("");
            }}
          >
            Kirim harga
          </Button>
        </div>
      </TableCell>
      <TableCell>
        {produk ? (
          <div className="flex items-center gap-2">
            <Input
              aria-label={`Stok ${komoditas.nama}`}
              className="h-8 w-20"
              inputMode="numeric"
              value={stok}
              onChange={(e) => setStok(e.target.value)}
            />
            <Button
              size="sm"
              variant="outline"
              disabled={stok.trim() === "" || Number(stok) === produk.stok}
              onClick={() => {
                const nilai = angka(stok);
                if (kabari(ubahStok(produk.id, nilai)))
                  setStok(String(Math.max(0, Number.isFinite(nilai) ? nilai : 0)));
              }}
            >
              Simpan stok
            </Button>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Tersedia setelah harga disetujui</span>
        )}
      </TableCell>
      <TableCell>
        {terakhir ? (
          <>
            <StatusBadge status={LABEL_STATUS_PENGAJUAN[terakhir.status]} />
            <span className="mt-1 block whitespace-nowrap text-xs text-muted-foreground">
              {rupiah(terakhir.harga)}
            </span>
            {terakhir.status === "ditolak" && terakhir.alasan ? (
              <span className="block text-xs text-muted-foreground">Alasan: {terakhir.alasan}</span>
            ) : null}
          </>
        ) : (
          <span className="text-xs text-muted-foreground">Belum ada pengajuan</span>
        )}
      </TableCell>
    </TableRow>
  );
}

export function HargaDanStok({ toko }: { toko: Toko }) {
  const { komoditas, produk, pengajuan } = useApp();

  if (komoditas.length === 0)
    return (
      <Kosong
        ikon={PackageOpen}
        judul="Belum ada komoditas"
        deskripsi="Admin belum menambahkan komoditas yang bisa dijual."
      />
    );

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Harga baru berstatus Menunggu sampai disetujui admin. Selama menunggu, harga lama tetap
        tampil ke pembeli. Stok dapat diubah langsung.
      </p>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Komoditas</TableHead>
                <TableHead>Harga disetujui</TableHead>
                <TableHead>Harga baru</TableHead>
                <TableHead>Stok</TableHead>
                <TableHead>Status pengajuan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {komoditas.map((k) => {
                const pr = produk.find((p) => p.tokoId === toko.id && p.komoditasId === k.id);
                return (
                  <BarisHarga
                    key={`${k.id}-${pr?.id ?? "kosong"}-${pr?.stok ?? 0}`}
                    komoditas={k}
                    produk={pr}
                    terakhir={pengajuan.find((p) => p.tokoId === toko.id && p.komoditasId === k.id)}
                  />
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

const LABEL_AKSI: Record<string, string> = {
  Diproses: "Konfirmasi pesanan",
  Dikirim: "Tandai dikirim",
  "Siap diambil": "Tandai siap diambil",
  Selesai: "Tandai selesai",
};

export function PesananMasuk({ toko }: { toko: Toko }) {
  const { pesanan, majukanPesanan } = useApp();
  const masuk = pesanan.filter((p) => p.tokoId === toko.id);

  if (masuk.length === 0)
    return (
      <Kosong
        ikon={ClipboardList}
        judul="Belum ada pesanan masuk"
        deskripsi="Pesanan dari pembeli untuk toko Anda akan muncul di sini."
      />
    );

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {masuk.map((p) => {
        const berikut = statusBerikutnya(p.status, p.metode);
        return (
          <Card key={p.id} data-testid="kartu-pesanan-masuk">
            <CardContent className="space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold">{p.kode}</p>
                  <p className="truncate text-sm text-muted-foreground">{p.pembeliNama}</p>
                  <p className="text-xs text-muted-foreground">{formatWaktu(p.dibuat)}</p>
                </div>
                <StatusBadge status={p.status} />
              </div>
              <ul className="space-y-1 text-sm">
                {p.item.map((i) => (
                  <li key={i.produkId} className="flex justify-between gap-2">
                    <span>
                      {i.nama} x {i.jumlah} {i.satuan}
                    </span>
                    <span>{rupiah(i.harga * i.jumlah)}</span>
                  </li>
                ))}
              </ul>
              <div className="space-y-1 border-t pt-2 text-sm">
                <p>
                  {p.metode === "antar" ? `Antar ke ${p.alamat}` : "Ambil sendiri di lapak"}, bayar{" "}
                  {p.bayar}
                </p>
                <p className="flex justify-between font-bold">
                  <span>Total</span>
                  <span>{rupiah(p.total)}</span>
                </p>
              </div>
              {berikut ? (
                <Button size="sm" onClick={() => kabari(majukanPesanan(p.id))}>
                  {LABEL_AKSI[berikut] ?? berikut}
                </Button>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
