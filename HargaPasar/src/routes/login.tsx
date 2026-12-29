import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { Logo } from "@/components/Halaman";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Pilih, TabHalaman, kabari } from "@/components/umum";
import { useApp } from "@/context/AppContext";
import { AKUN_DEMO } from "@/data/seed";
import type { TipeClient } from "@/data/types";
import { bacaTab } from "@/lib/tab";

export const Route = createFileRoute("/login")({
  validateSearch: bacaTab,
  head: () => ({
    meta: [
      { title: "Masuk atau Daftar | HargaPasar" },
      {
        name: "description",
        content:
          "Masuk ke HargaPasar sebagai admin, pembeli, atau penjual, atau daftar akun baru untuk mulai belanja di pasar tradisional Makassar.",
      },
      { property: "og:title", content: "Masuk atau Daftar | HargaPasar" },
      {
        property: "og:description",
        content: "Masuk atau daftar untuk cek harga dan belanja di pasar tradisional Makassar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HalamanLogin,
});

function FormMasuk() {
  const { masuk } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const kirim = (e: FormEvent) => {
    e.preventDefault();
    kabari(masuk(email, password));
  };

  const demo = [
    { label: "Admin", ...AKUN_DEMO.admin },
    { label: "Pembeli", ...AKUN_DEMO.pembeli },
    { label: "Penjual", ...AKUN_DEMO.penjual },
  ];

  return (
    <form onSubmit={kirim} className="space-y-4">
      <div className="rounded-lg bg-muted p-3">
        <p className="text-sm font-semibold">Akun demo</p>
        <p className="text-xs text-muted-foreground">
          Ketuk salah satu untuk mengisi email dan password otomatis.
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {demo.map((d) => (
            <Button
              key={d.label}
              type="button"
              variant="outline"
              size="sm"
              className="bg-card"
              onClick={() => {
                setEmail(d.email);
                setPassword(d.password);
              }}
            >
              {d.label}
            </Button>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="masuk-email">Email</Label>
        <Input
          id="masuk-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="masuk-password">Password</Label>
        <Input
          id="masuk-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <Button type="submit" className="w-full">
        Masuk
      </Button>
    </form>
  );
}

function FormDaftar() {
  const { daftar, pasar } = useApp();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tipe, setTipe] = useState<TipeClient>("pembeli");
  const [namaToko, setNamaToko] = useState("");
  const [pasarId, setPasarId] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [jamBuka, setJamBuka] = useState("05.00-15.00");

  const kirim = (e: FormEvent) => {
    e.preventDefault();
    kabari(daftar({ nama, email, password, tipe, namaToko, pasarId, lokasi, jamBuka }));
  };

  return (
    <form onSubmit={kirim} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="daftar-nama">Nama lengkap</Label>
        <Input id="daftar-nama" value={nama} onChange={(e) => setNama(e.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="daftar-email">Email</Label>
        <Input
          id="daftar-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="daftar-password">Password</Label>
        <Input
          id="daftar-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <p className="text-xs text-muted-foreground">Minimal 6 karakter.</p>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Daftar sebagai</legend>
        <RadioGroup
          value={tipe}
          onValueChange={(v) => setTipe(v === "penjual" ? "penjual" : "pembeli")}
          className="grid grid-cols-2 gap-2"
        >
          {(["pembeli", "penjual"] as const).map((t) => (
            <Label
              key={t}
              htmlFor={`tipe-${t}`}
              className="flex cursor-pointer items-center gap-2 rounded-lg border bg-card p-3"
            >
              <RadioGroupItem id={`tipe-${t}`} value={t} />
              {t === "pembeli" ? "Pembeli" : "Penjual"}
            </Label>
          ))}
        </RadioGroup>
      </fieldset>
      {tipe === "penjual" ? (
        <div className="space-y-4 rounded-lg border bg-muted p-3">
          <p className="text-sm text-muted-foreground">
            Toko baru berstatus Menunggu verifikasi sampai disetujui admin.
          </p>
          <div className="space-y-1.5">
            <Label htmlFor="daftar-toko">Nama toko</Label>
            <Input
              id="daftar-toko"
              className="bg-card"
              value={namaToko}
              onChange={(e) => setNamaToko(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="daftar-pasar">Pasar</Label>
            <Pilih
              id="daftar-pasar"
              label="Pasar"
              placeholder="Pilih pasar"
              value={pasarId}
              onChange={setPasarId}
              opsi={pasar.map((p) => ({ value: p.id, label: p.nama }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="daftar-lokasi">Nama lokasi lapak</Label>
            <Input
              id="daftar-lokasi"
              className="bg-card"
              placeholder="Contoh: Los Sembako Blok A-12"
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="daftar-jam">Jam buka</Label>
            <Input
              id="daftar-jam"
              className="bg-card"
              value={jamBuka}
              onChange={(e) => setJamBuka(e.target.value)}
            />
          </div>
        </div>
      ) : null}
      <Button type="submit" className="w-full">
        Daftar
      </Button>
    </form>
  );
}

function HalamanLogin() {
  const { user } = useApp();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const pindah = useNavigate();

  useEffect(() => {
    if (user) void pindah({ to: "/", replace: true });
  }, [user, pindah]);

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-3">
          <Logo />
        </div>
      </header>
      <main className="mx-auto max-w-md px-4 py-8">
        <h1 className="text-2xl font-bold leading-tight tracking-tight">
          HargaPasar: Sistem Informasi Harga Bahan Pokok dan Belanja Online Pasar Tradisional
          Makassar
        </h1>
        <p className="mt-2 text-muted-foreground">Cek harga, pilih yang termurah, pesan langsung.</p>
        <Card className="mt-6">
          <CardContent className="p-4 sm:p-6">
            <TabHalaman
              aktif={tab}
              onGanti={(v) => void navigate({ to: ".", search: { tab: v }, replace: true })}
              tab={[
                { id: "masuk", label: "Masuk", isi: <FormMasuk /> },
                { id: "daftar", label: "Daftar", isi: <FormDaftar /> },
              ]}
            />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
