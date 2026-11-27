import React, { useEffect, useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import {
  CreditCard,
  QrCode,
  Tag,
  BookOpen,
  Clock,
  User,
  LogOut,
  Sparkles,
  Award,
  ShoppingBag,
} from "lucide-react";
import { getCurrentUserFn, logoutFn } from "~/server/auth";

export function MemberNav({ activeTab }: { activeTab?: string }) {
  const [user, setUser] = useState<{
    userId: number;
    name: string;
    role: string;
  } | null>(null);
  const router = useRouter();

  useEffect(() => {
    getCurrentUserFn()
      .then((u) => {
        if (!u) router.navigate({ to: "/masuk" });
        else setUser(u);
      })
      .catch(() => router.navigate({ to: "/masuk" }));
  }, [router]);

  const handleLogout = async () => {
    await logoutFn();
    router.navigate({ to: "/masuk" });
  };

  return (
    <div className="sticky top-16 z-40 w-full border-b border-border bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-2 overflow-x-auto gap-2 no-scrollbar">
          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              to="/member"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "card"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Kartu Member</span>
            </Link>

            <Link
              to="/member/langganan"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "langganan"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-primary border border-border hover:bg-muted"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Langganan Mandiri</span>
            </Link>

            <Link
              to="/member/benefit"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "benefit"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Award className="w-3.5 h-3.5 text-primary" />
              <span>Benefit Saya</span>
            </Link>

            <Link
              to="/member/layanan"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "layanan"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-success" />
              <span>Beli & Ambil Kasir</span>
            </Link>

            <Link
              to="/member/absen"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "absen"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Scan Absen</span>
            </Link>

            <Link
              to="/member/promo"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "promo"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Promo Saya</span>
            </Link>

            <Link
              to="/member/panduan-alat"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "panduan"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Panduan Alat</span>
            </Link>

            <Link
              to="/member/riwayat"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "riwayat"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Riwayat</span>
            </Link>

            <Link
              to="/member/profil"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "profil"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profil</span>
            </Link>
          </div>

          {user && (
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-muted-foreground hidden sm:inline">
                Halo,{" "}
                <strong className="text-primary">
                  {user.name.split(" ")[0]}
                </strong>
              </span>
              <button
                onClick={handleLogout}
                className="p-1 text-muted-foreground hover:text-destructive hover:bg-muted transition"
                title="Keluar"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
