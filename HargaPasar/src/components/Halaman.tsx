import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import type { Akun } from "@/data/types";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-1 text-xl font-extrabold tracking-tight">
      <span className="text-primary-foreground">Harga</span>
      <span className="rounded-md bg-price px-1.5 py-0.5 text-price-foreground">Pasar</span>
    </span>
  );
}

const KELAS_MENU =
  "rounded-full px-3 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover data-[status=active]:bg-primary-hover";

function Header({ user }: { user: Akun }) {
  const { keluar } = useApp();
  const navigate = useNavigate();
  return (
    <header className="bg-primary">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link to="/" aria-label="HargaPasar, ke Beranda" className="shrink-0">
          <Logo />
        </Link>
        <div className="ml-auto flex min-w-0 items-center gap-2 sm:order-3">
          <span className="min-w-0 truncate text-sm font-medium text-primary-foreground">
            {user.nama}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 border-transparent bg-card text-foreground"
            onClick={() => {
              keluar();
              toast.success("Anda telah keluar.");
              void navigate({ to: "/login" });
            }}
          >
            <LogOut aria-hidden />
            Keluar
          </Button>
        </div>
        <nav aria-label="Menu utama" className="flex w-full gap-1 sm:order-2 sm:w-auto">
          <Link to="/" activeOptions={{ exact: true }} className={KELAS_MENU}>
            Beranda
          </Link>
          {user.role === "admin" ? (
            <Link to="/admin" className={KELAS_MENU}>
              Panel Admin
            </Link>
          ) : null}
          {user.tipe === "pembeli" ? (
            <Link to="/belanja" className={KELAS_MENU}>
              Belanja
            </Link>
          ) : null}
          {user.tipe === "penjual" ? (
            <Link to="/toko" className={KELAS_MENU}>
              Toko Saya
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
}

/** Kerangka halaman sekaligus pelindung route per role. */
export function Halaman({
  boleh,
  children,
}: {
  boleh?: (user: Akun) => boolean;
  children: ReactNode;
}) {
  const { user } = useApp();
  const navigate = useNavigate();
  const diizinkan = user !== null && (boleh ? boleh(user) : true);

  useEffect(() => {
    if (!user) {
      void navigate({ to: "/login", replace: true });
    } else if (!diizinkan) {
      toast.error("Anda tidak memiliki akses ke halaman itu.");
      void navigate({ to: "/", replace: true });
    }
  }, [user, diizinkan, navigate]);

  if (!user || !diizinkan) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header user={user} />
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
