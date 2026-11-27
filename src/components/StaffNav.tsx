import React, { useEffect, useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import {
  UserCheck,
  ShoppingCart,
  Users,
  QrCode,
  TrendingDown,
  LayoutDashboard,
  Percent,
  FileBarChart,
  Settings,
  LogOut,
} from "lucide-react";
import { getCurrentUserFn, logoutFn } from "~/server/auth";

export function StaffNav({ activeTab }: { activeTab?: string }) {
  const [user, setUser] = useState<{
    userId: number;
    name: string;
    role: string;
  } | null>(null);
  const router = useRouter();

  useEffect(() => {
    getCurrentUserFn()
      .then((u) => {
        if (!u || (u.role !== "ADMIN" && u.role !== "STAFF")) {
          router.navigate({ to: "/masuk" });
        } else {
          setUser(u);
        }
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
        <div className="flex items-center justify-between py-2.5 overflow-x-auto gap-4 no-scrollbar">
          {/* Main Staff Links */}
          <div className="flex items-center gap-1.5 shrink-0">
            {user?.role === "ADMIN" && (
              <Link
                to="/admin"
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "admin-dashboard"
                    ? "bg-primary text-primary-foreground font-bold"
                    : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </Link>
            )}

            <Link
              to="/checkin"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "checkin"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Check-in</span>
            </Link>

            <Link
              to="/kasir"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "kasir"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Kasir POS</span>
            </Link>

            <Link
              to="/member-list"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "member-list"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Data Member</span>
            </Link>

            <Link
              to="/absensi-qr"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "absensi-qr"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Layar QR Absensi</span>
            </Link>

            <Link
              to="/pengeluaran"
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "pengeluaran"
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5" />
              <span>Pengeluaran</span>
            </Link>

            {/* Admin Exclusive Tabs */}
            {user?.role === "ADMIN" && (
              <>
                <div className="h-4 w-[1px] bg-border mx-1 shrink-0" />

                <Link
                  to="/admin/promo"
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                    activeTab === "admin-promo"
                      ? "bg-primary text-primary-foreground font-bold"
                      : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Percent className="w-3.5 h-3.5" />
                  <span>Promo & Diskon</span>
                </Link>

                <Link
                  to="/admin/laporan"
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                    activeTab === "admin-laporan"
                      ? "bg-primary text-primary-foreground font-bold"
                      : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <FileBarChart className="w-3.5 h-3.5" />
                  <span>Laporan & Utang</span>
                </Link>

                <Link
                  to="/admin/pengaturan"
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition ${
                    activeTab === "admin-pengaturan"
                      ? "bg-primary text-primary-foreground font-bold"
                      : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Pengaturan CMS</span>
                </Link>
              </>
            )}
          </div>

          {/* User badge */}
          {user && (
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-muted-foreground hidden sm:inline">
                Login sebagai:{" "}
                <strong className="text-primary">{user.name}</strong> (
                {user.role})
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
