import { ClipboardList, MapPin, Minus, Plus, ShoppingBasket, ShoppingCart, Store, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  Kosong,
  LABEL_STATUS_PENGAJUAN,
  LabelHarga,
  Lencana,
  Pilih,
  StatusBadge,
  angka,
  kabari,
} from "@/components/umum";
import { useApp } from "@/context/AppContext";
import type { MetodeAmbil, MetodeBayar } from "@/data/types";
import {
  ONGKIR,
  bisaDibatalkan,
  diAtasRataRata,
  formatTanggal,
  formatWaktu,
  ongkirUntuk,
  rataRata7Hari,
  rataRataHarga,
  rupiah,
  tanggalISO,
} from "@/lib/aturan";

export function Katalog() {
  const { produk, toko, pasar, komoditas, titikHarga, tokoAktif, tambahKeKeranjang } = useApp();
  const [komoditasId, setKomoditasId] = useState("semua");
  const [pasarId, setPasarId] = useState("semua");
  const [cari, setCari] = useState("");
  const sekarang = new Date();
  const kata = cari.trim().toLowerCase();

  const tersedia = produk.filter((p) => p.aktif && tokoAktif(p.tokoId));
  const termurah = new Map<string, number>();
  const jumlahPerKomoditas = new Map<string, number>();
  for (const p of tersedia) {
    termurah.set(p.komoditasId, Math.min(termurah.get(p.komoditasId) ?? p.harga, p.harga));
    jumlahPerKomoditas.set(p.komoditasId, (jumlahPerKomoditas.get(p.komoditasId) ?? 0) + 1);
  }

  const daftar = tersedia
    .map((p) => ({
      p,
      t: toko.find((x) => x.id === p.tokoId),
      k: komoditas.find((x) => x.id === p.komoditasId),
    }))
    .filter(({ p, t, k }) => {
      if (!t || !k) return false;
      if (komoditasId !== "semua" && p.komoditasId !== komoditasId) return false;
      if (pasarId !== "semua" && t.pasarId !== pasarId) return false;
      return kata === "" || `${k.nama} ${t.nama} ${t.lokasi}`.toLowerCase().includes(kata);
    })
    .sort((a, b) => (a.k?.nama ?? "").localeCompare(b.k?.nama ?? "") || a.p.harga - b.p.harga);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Input
          aria-label="Cari produk"
          placeholder="Cari produk atau toko"
          className="bg-card"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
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
        <Pilih
          label="Filter pasar"
          value={pasarId}
          onChange={setPasarId}
          opsi={[{ value: "semua", label: "Semua pasar" }, ...pasar.map((p) => ({ value: p.id, label: p.nama }))]}
        />
      </div>

      {daftar.length === 0 ? (
        <Kosong
          ikon={ShoppingBasket}
          judul="Produk tidak ditemukan"
          deskripsi="Tidak ada produk yang cocok. Ubah kata pencarian atau filter."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {daftar.map(({ p, t, k }) => {
            const rata =
              rataRataHarga(titikHarga, p.komoditasId, [tanggalISO(sekarang)]) ??
              rataRata7Hari(titikHarga, p.komoditasId, sekarang);
            const murah =
              (jumlahPerKomoditas.get(p.komoditasId) ?? 0) > 1 &&
              termurah.get(p.komoditasId) === p.harga;
            return (
              <Card key={p.id} data-testid="kartu-produk">
                <CardContent className="flex h-full flex-col gap-3 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-bold leading-tight">{k?.nama}</h3>
                    <div className="flex flex-wrap gap-1">
                      {murah ? <Lencana nada="hijau">Termurah</Lencana> : null}
                      {diAtasRataRata(p.harga, rata) ? (
                        <Lencana nada="oranye">Di atas rata-rata</Lencana>
                      ) : null}
                    </div>
                  </div>
                  <div>
                    <LabelHarga harga={p.harga} satuan={k?.satuan ?? ""} besar />
                  </div>
                  <div className="space-y-1 text-sm">
                    <p className="flex items-start gap-2">
                      <Store className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                      {t?.nama}
                    </p>
                    <p className="flex items-start gap-2 text-muted-foreground">
                      <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
                      {pasar.find((x) => x.id === t?.pasarId)?.nama}, {t?.lokasi}
                    </p>
                    <p className={p.stok === 0 ? "font-semibold text-destructive" : ""}>
                      {p.stok === 0 ? "Stok habis" : `Stok ${p.stok} ${k?.satuan ?? ""}`}
                    </p>
                  </div>
                  <Button
                    className="mt-auto w-full"
                    disabled={p.stok === 0}
                    onClick={() => kabari(tambahKeKeranjang(p.id))}
                  >
                    <ShoppingCart aria-hidden />
                    {p.stok === 0 ? "Stok habis" : "Tambah ke keranjang"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Keranjang({ onSelesai }: { onSelesai: () => void }) {
  const {
    keranjang,
    produk,
    toko,
    komoditas,
    ubahJumlahKeranjang,
    hapusDariKeranjang,
    buatPesanan,
  } = useApp();
  const [metode, setMetode] = useState<MetodeAmbil>("antar");
  const [alamat, setAlamat] = useState("");
  const [bayar, setBayar] = useState<MetodeBayar>("COD");

  const baris = keranjang.flatMap((i) => {
    const p = produk.find((x) => x.id === i.produkId);
    const k = komoditas.find((x) => x.id === p?.komoditasId);
    const t = toko.find((x) => x.id === p?.tokoId);
    return p && k && t ? [{ i, p, k, t }] : [];
  });

  if (baris.length === 0)
    return (
      <Kosong
        ikon={ShoppingCart}
        judul="Keranjang masih kosong"
        deskripsi="Buka tab Katalog lalu tambahkan produk yang ingin dipesan."
      />
    );

  const jumlahToko = new Set(baris.map((b) => b.t.id)).size;
  const sub = baris.reduce((a, b) => a + b.p.harga * b.i.jumlah, 0);
  const ongkir = ongkirUntuk(metode) * jumlahToko;

  const pesan = () => {
    if (kabari(buatPesanan({ metode, alamat, bayar }))) onSelesai();
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Card>
        <CardContent className="divide-y p-0">
          {baris.map(({ i, p, k, t }) => (
            <div key={p.id} className="space-y-2 p-4" data-testid="item-keranjang">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{k.nama}</p>
                  <p className="truncate text-sm text-muted-foreground">{t.nama}</p>
                  <p className="text-sm">
                    {rupiah(p.harga)}/{k.satuan}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Hapus ${k.nama} dari keranjang`}
                  onClick={() => hapusDariKeranjang(p.id)}
                >
                  <Trash2 aria-hidden />
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Kurangi jumlah ${k.nama}`}
                    disabled={i.jumlah <= 1}
                    onClick={() => ubahJumlahKeranjang(p.id, i.jumlah - 1)}
                  >
                    <Minus aria-hidden />
                  </Button>
                  <Input
                    aria-label={`Jumlah ${k.nama}`}
                    className="h-8 w-16 text-center"
                    inputMode="numeric"
                    value={i.jumlah}
                    onChange={(e) => ubahJumlahKeranjang(p.id, angka(e.target.value))}
                  />
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Tambah jumlah ${k.nama}`}
                    disabled={i.jumlah >= p.stok}
                    onClick={() => ubahJumlahKeranjang(p.id, i.jumlah + 1)}
                  >
                    <Plus aria-hidden />
                  </Button>
                  <span className="ml-1 text-xs text-muted-foreground">Maks {p.stok}</span>
                </div>
                <p className="font-bold">{rupiah(p.harga * i.jumlah)}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-4">
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Cara menerima</legend>
            <RadioGroup
              value={metode}
              onValueChange={(v) => setMetode(v === "ambil" ? "ambil" : "antar")}
            >
              <Label htmlFor="metode-antar" className="flex cursor-pointer items-center gap-2">
                <RadioGroupItem id="metode-antar" value="antar" />
                Antar (ongkir {rupiah(ONGKIR)})
              </Label>
              <Label htmlFor="metode-ambil" className="flex cursor-pointer items-center gap-2">
                <RadioGroupItem id="metode-ambil" value="ambil" />
                Ambil sendiri (gratis)
              </Label>
            </RadioGroup>
          </fieldset>
          {metode === "antar" ? (
            <div className="space-y-1.5">
              <Label htmlFor="alamat">Alamat pengantaran</Label>
              <Textarea
                id="alamat"
                placeholder="Contoh: Jl. Perintis Kemerdekaan, Tamalanrea, Makassar"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
              />
            </div>
          ) : null}
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Pembayaran (simulasi)</legend>
            <RadioGroup
              value={bayar}
              onValueChange={(v) =>
                setBayar(v === "Transfer" ? "Transfer" : v === "QRIS" ? "QRIS" : "COD")
              }
            >
              {(["COD", "Transfer", "QRIS"] as const).map((b) => (
                <Label key={b} htmlFor={`bayar-${b}`} className="flex cursor-pointer items-center gap-2">
                  <RadioGroupItem id={`bayar-${b}`} value={b} />
                  {b === "COD" ? "COD (bayar di tempat)" : b}
                </Label>
              ))}
            </RadioGroup>
          </fieldset>
          <dl className="space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{rupiah(sub)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Ongkir{metode === "antar" && jumlahToko > 1 ? ` (${jumlahToko} toko)` : ""}</dt>
              <dd>{ongkir === 0 ? "Gratis" : rupiah(ongkir)}</dd>
            </div>
            <div className="flex justify-between text-base font-bold">
              <dt>Total</dt>
              <dd data-testid="total-keranjang">{rupiah(sub + ongkir)}</dd>
            </div>
          </dl>
          {jumlahToko > 1 ? (
            <p className="text-xs text-muted-foreground">
              Produk dari {jumlahToko} toko akan dibuat menjadi {jumlahToko} pesanan terpisah.
            </p>
          ) : null}
          <Button className="w-full" onClick={pesan}>
            Pesan
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export function PesananSaya() {
  const { user, pesanan, toko, batalkanPesanan } = useApp();
  const milik = pesanan.filter((p) => p.pembeliId === user?.id);

  if (milik.length === 0)
    return (
      <Kosong
        ikon={ClipboardList}
        judul="Belum ada pesanan"
        deskripsi="Pesanan yang Anda buat dari keranjang akan muncul di sini."
      />
    );

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {milik.map((p) => (
        <Card key={p.id} data-testid="kartu-pesanan">
          <CardContent className="space-y-3 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold">{p.kode}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {toko.find((t) => t.id === p.tokoId)?.nama ?? "Toko"}
                </p>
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
                <span>Total{p.ongkir > 0 ? ` (termasuk ongkir ${rupiah(p.ongkir)})` : ""}</span>
                <span>{rupiah(p.total)}</span>
              </p>
            </div>
            {bisaDibatalkan(p.status) ? (
              <Button
                variant="outline"
                size="sm"
                className="text-destructive"
                onClick={() => kabari(batalkanPesanan(p.id))}
              >
                Batalkan pesanan
              </Button>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function LaporHarga() {
  const { user, komoditas, pasar, pengajuan, laporHarga } = useApp();
  const [komoditasId, setKomoditasId] = useState("");
  const [pasarId, setPasarId] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [harga, setHarga] = useState("");
  const [tanggal, setTanggal] = useState(() => tanggalISO(new Date()));
  const [catatan, setCatatan] = useState("");

  const riwayat = pengajuan.filter((p) => p.sumber === "warga" && p.pelaporId === user?.id);

  const kirim = (e: FormEvent) => {
    e.preventDefault();
    const hasil = laporHarga({ komoditasId, pasarId, lokasi, harga: angka(harga), tanggal, catatan });
    if (kabari(hasil)) {
      setLokasi("");
      setHarga("");
      setCatatan("");
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
      <Card>
        <CardContent className="p-4">
          <h2 className="font-bold">Laporkan harga</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Laporan berstatus Menunggu sampai disetujui admin.
          </p>
          <form onSubmit={kirim} className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="lapor-komoditas">Komoditas</Label>
              <Pilih
                id="lapor-komoditas"
                label="Komoditas"
                placeholder="Pilih komoditas"
                value={komoditasId}
                onChange={setKomoditasId}
                opsi={komoditas.map((k) => ({ value: k.id, label: `${k.nama} (${k.satuan})` }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lapor-pasar">Pasar</Label>
              <Pilih
                id="lapor-pasar"
                label="Pasar"
                placeholder="Pilih pasar"
                value={pasarId}
                onChange={setPasarId}
                opsi={pasar.map((p) => ({ value: p.id, label: p.nama }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lapor-lokasi">Lokasi atau nama toko</Label>
              <Input id="lapor-lokasi" value={lokasi} onChange={(e) => setLokasi(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lapor-harga">Harga (Rp)</Label>
              <Input
                id="lapor-harga"
                inputMode="numeric"
                value={harga}
                onChange={(e) => setHarga(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lapor-tanggal">Tanggal</Label>
              <Input
                id="lapor-tanggal"
                type="date"
                max={tanggalISO(new Date())}
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lapor-catatan">Catatan (opsional)</Label>
              <Textarea
                id="lapor-catatan"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full">
              Kirim laporan
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="font-bold">Riwayat laporan saya</h2>
        {riwayat.length === 0 ? (
          <Kosong
            ikon={ClipboardList}
            judul="Belum ada laporan"
            deskripsi="Laporan harga yang Anda kirim beserta statusnya akan muncul di sini."
          />
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Komoditas</TableHead>
                    <TableHead>Lokasi</TableHead>
                    <TableHead>Harga</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {riwayat.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-semibold">
                        {komoditas.find((k) => k.id === r.komoditasId)?.nama ?? "-"}
                      </TableCell>
                      <TableCell>
                        {pasar.find((p) => p.id === r.pasarId)?.nama ?? "-"}
                        <span className="block text-xs text-muted-foreground">{r.lokasi}</span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{rupiah(r.harga)}</TableCell>
                      <TableCell className="whitespace-nowrap">{formatTanggal(r.tanggal)}</TableCell>
                      <TableCell>
                        <StatusBadge status={LABEL_STATUS_PENGAJUAN[r.status]} />
                        {r.status === "ditolak" && r.alasan ? (
                          <span className="mt-1 block text-xs text-muted-foreground">
                            Alasan: {r.alasan}
                          </span>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
