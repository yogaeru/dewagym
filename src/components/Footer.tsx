import React from "react";
import { Link } from "@tanstack/react-router";
import { Dumbbell, MapPin, Clock, Phone, ShieldCheck } from "lucide-react";

const currentYear = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-background text-sm text-muted-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-black tracking-wider text-foreground font-mono">
                DEWA<span className="text-primary">GYM</span>
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Pusat kebugaran lengkap dan modern untuk transformasi fisik,
              stamina, dan kekuatan tubuh terbaik Anda.
            </p>
            <div className="flex items-center gap-2 text-xs text-success bg-card border border-border px-3 py-1.5 w-fit">
              <ShieldCheck className="w-4 h-4" />
              <span>Peralatan Higienis & Bersertifikat</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-foreground font-semibold text-xs tracking-wider uppercase">
              Menu Cepat
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  to="/paket"
                  className="hover:text-primary transition-colors"
                >
                  Paket & Harga Member
                </Link>
              </li>
              <li>
                <Link
                  to="/promo"
                  className="hover:text-primary transition-colors"
                >
                  Promo Hari Ini
                </Link>
              </li>
              <li>
                <Link
                  to="/panduan-alat"
                  className="hover:text-primary transition-colors"
                >
                  Panduan Cara Pakai Alat
                </Link>
              </li>
              <li>
                <Link
                  to="/fasilitas"
                  className="hover:text-primary transition-colors"
                >
                  Foto & Fasilitas Gym
                </Link>
              </li>
              <li>
                <Link
                  to="/peraturan"
                  className="hover:text-primary transition-colors"
                >
                  Tata Tertib & Peraturan
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Hours */}
          <div className="space-y-3">
            <h4 className="text-foreground font-semibold text-xs tracking-wider uppercase">
              Jam Operasional
            </h4>
            <div className="flex items-start gap-2 text-xs">
              <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-muted-foreground font-medium">
                  Senin - Sabtu
                </p>
                <p className="text-muted-foreground">06.00 - 22.00 WIB</p>
                <p className="text-muted-foreground font-medium mt-1">Minggu</p>
                <p className="text-muted-foreground">07.00 - 18.00 WIB</p>
              </div>
            </div>
          </div>

          {/* Col 4: Contact & Location */}
          <div className="space-y-3">
            <h4 className="text-foreground font-semibold text-xs tracking-wider uppercase">
              Kontak & Lokasi
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <p className="text-muted-foreground leading-relaxed">
                  Jl. Raya Kebugaran No. 88, Pusat Kebugaran Dewa, Indonesia
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-success shrink-0" />
                <a
                  href="https://wa.me/6281234567890"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-success hover:underline font-mono"
                >
                  +62 812-3456-7890 (WhatsApp)
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
          <p>© {currentYear} Dewa Gym. Seluruh hak cipta dilindungi.</p>
          <div className="flex items-center gap-4">
            <Link to="/masuk" className="hover:text-primary transition-colors">
              Portal Login (Member / Staf / Admin)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
