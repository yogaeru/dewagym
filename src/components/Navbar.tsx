import React, { useEffect, useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { Dumbbell, Menu, X, User, LogOut, ChevronRight } from "lucide-react";
import { getCurrentUserFn, logoutFn } from "~/server/auth";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";

const links = [
  ["/", "Beranda"],
  ["/paket", "Paket & Harga"],
  ["/promo", "Promo"],
  ["/panduan-alat", "Panduan Alat"],
  ["/fasilitas", "Fasilitas"],
  ["/peraturan", "Peraturan"],
  ["/kontak", "Kontak"],
] as const;

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<{
    userId: number;
    name: string;
    role: string;
  } | null>(null);
  const router = useRouter();

  useEffect(() => {
    const refreshUser = () => {
      getCurrentUserFn()
        .then(setUser)
        .catch(() => setUser(null));
    };

    refreshUser();
    window.addEventListener("dewagym:auth-changed", refreshUser);

    return () => {
      window.removeEventListener("dewagym:auth-changed", refreshUser);
    };
  }, []);

  const handleLogout = async () => {
    await logoutFn();
    setUser(null);
    window.dispatchEvent(new Event("dewagym:auth-changed"));
    router.navigate({ to: "/masuk" });
  };

  const dashboard = !user
    ? "/masuk"
    : user.role === "ADMIN"
      ? "/admin"
      : user.role === "STAFF"
        ? "/checkin"
        : "/member";
  const linkClass =
    "border-b-2 border-transparent py-5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center border border-primary bg-primary text-primary-foreground">
              <Dumbbell className="h-5 w-5 stroke-[2.5]" />
            </span>
            <span className="font-mono text-lg font-black tracking-[0.18em] text-foreground">
              DEWA<span className="text-primary">GYM</span>
              <span className="ml-2 hidden text-[9px] font-semibold tracking-[0.2em] text-muted-foreground sm:inline">
                FITNESS CLUB
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 lg:flex">
            {links.map(([to, label]) => (
              <Link
                key={to}
                to={to}
                activeOptions={to === "/" ? { exact: true } : undefined}
                activeProps={{
                  className: `${linkClass} border-primary text-foreground`,
                }}
                className={linkClass}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <>
                <Link
                  to={dashboard}
                  className="flex items-center gap-2 border border-border px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <User className="h-4 w-4" />
                  <span>
                    {user.name.split(" ")[0]} ({user.role})
                  </span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleLogout}
                  title="Keluar"
                  className="border-border text-muted-foreground hover:border-destructive hover:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                render={
                  <Link
                    to="/masuk"
                    className="border-primary bg-primary text-primary-foreground hover:bg-primary"
                  />
                }
              >
                <User className="h-4 w-4" /> Masuk Portal
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            {user && (
              <Badge variant="outline" className="border-primary text-primary">
                <Link to={dashboard}>{user.role}</Link>
              </Badge>
            )}
            <Button
              variant="outline"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="border-border text-muted-foreground"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-border bg-background px-4 pb-5 pt-2 md:hidden">
          <nav className="grid gap-1">
            {links.map(([to, label]) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileMenuOpen(false)}
                className="border border-transparent px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:border-border hover:bg-card hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 border-t border-border pt-3">
            {user ? (
              <div className="grid gap-2">
                <Link
                  to={dashboard}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 border border-primary bg-primary py-2.5 text-sm font-bold text-primary-foreground"
                >
                  <User className="h-4 w-4" /> Buka Dashboard ({user.role})
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center justify-center gap-2 border border-border py-2 text-sm font-semibold text-destructive"
                >
                  <LogOut className="h-4 w-4" /> Keluar
                </button>
              </div>
            ) : (
              <Link
                to="/masuk"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 border border-primary bg-primary py-2.5 text-sm font-bold text-primary-foreground"
              >
                <User className="h-4 w-4" /> Masuk Portal
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
