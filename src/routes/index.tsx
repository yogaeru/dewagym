import { createFileRoute, Link } from "@tanstack/react-router";
import React, { useState } from "react";
import { getPublicHomeDataFn, submitLeadFn } from "~/server/public";
import {
  Clock,
  MapPin,
  Phone,
  CheckCircle,
  Tag,
  ArrowRight,
  BookOpen,
  Send,
  Flame} from "lucide-react";

export const Route = createFileRoute("/")({
  loader: async () => {
    return await getPublicHomeDataFn();
  },
  component: HomeComponent,
});

function HomeComponent() {
  const data = Route.useLoaderData();
  const { settings, promos, packages, facilities, guides } = data;

  const [leadForm, setLeadForm] = useState({ name: "", phone: "", note: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitMessage(null);
    try {
      const res = await submitLeadFn({ data: leadForm });
      if (res.success) {
        setSubmitMessage(
          res.message || "Terima kasih! Kami akan segera menghubungi Anda.",
        );
        setLeadForm({ name: "", phone: "", note: "" });
      } else {
        setSubmitMessage(res.error || "Terjadi kesalahan.");
      }
    } catch (err: any) {
      setSubmitMessage(err.message || "Gagal mengirim formulir.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-32 bg-background border-b border-border/80">
        <div className="absolute inset-0 bg-primary/[0.04] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/30 text-primary text-xs font-semibold tracking-wide uppercase">
                <Flame className="w-3.5 h-3.5 text-primary animate-pulse" />
                <span>Pusat Kebugaran & Angkat Beban Modern</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-foreground tracking-tight leading-none uppercase font-mono">
                Bentuk Fisik{" "}
                <span className="text-primary underline decoration-primary/40">
                  Terkuatmu
                </span>{" "}
                Bersama Dewa Gym
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
                {settings.description ||
                  "Fasilitas lengkap, alat terawat berstandar tinggi, loker aman, dan atmosfer latihan yang memotivasi bagi pemula hingga binaragawan."}
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href={`https://wa.me/62${settings.whatsappNumber?.replace(/^0/, "")}?text=Halo%20Dewa%20Gym,%20saya%20tertarik%20bergabung%20latihan.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-3.5 bg-success hover:bg-success text-primary-foreground font-bold text-sm shadow-md shadow-success flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                >
                  <Phone className="w-4 h-4 fill-current" />
                  <span>Hubungi via WhatsApp</span>
                </a>

                <Link
                  to="/paket"
                  className="w-full sm:w-auto px-6 py-3.5 bg-card hover:bg-muted border border-border text-foreground font-bold text-sm flex items-center justify-center gap-2 transition"
                >
                  <span>Lihat Paket & Harga</span>
                  <ArrowRight className="w-4 h-4 text-primary" />
                </Link>
              </div>

              {/* Quick Trust Badges */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-border/80 text-left">
                <div>
                  <p className="text-2xl font-black text-primary font-mono">
                    Rp 130rb
                  </p>
                  <p className="text-xs text-muted-foreground font-medium">
                    Bulanan Tanpa Batas
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-black text-foreground font-mono">
                    QR
                  </p>
                  <p className="text-xs text-muted-foreground font-medium">
                    Absensi Cepat & Digital
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-black text-foreground font-mono">
                    100%
                  </p>
                  <p className="text-xs text-muted-foreground font-medium">
                    Panduan Alat Lengkap
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Image / Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative overflow-hidden border border-border shadow-lg group">
                <img
                  src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80"
                  alt="Dewa Gym Area"
                  className="w-full h-80 sm:h-96 object-cover group-hover:scale-[1.01] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 p-4 bg-card/90 border border-border/90 backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-primary font-semibold tracking-wider uppercase font-mono">
                        Lokasi Utama
                      </p>
                      <p className="text-sm font-bold text-foreground">
                        {settings.gymName}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 bg-success/20 text-success text-xs font-bold flex items-center gap-1">
                      <span className="w-2 h-2 bg-success animate-ping" />
                      Buka Hari Ini
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                    {settings.address}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROMO BANNER (IF ACTIVE) */}
      {promos && promos.length > 0 && (
        <section className="bg-primary/10 border-y border-primary/30 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary text-primary-foreground font-bold shrink-0">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-extrabold text-primary uppercase tracking-wider font-mono">
                    Promo Spesial Aktif:
                  </span>
                  <p className="text-sm font-bold text-foreground">
                    {promos[0].title} —{" "}
                    {promos[0].discountType === "FIXED_PRICE"
                      ? `Hanya Rp ${promos[0].discountValue.toLocaleString("id-ID")}`
                      : `Potongan ${promos[0].discountType === "PERCENT" ? `${promos[0].discountValue}%` : `Rp ${promos[0].discountValue.toLocaleString("id-ID")}`}`}
                    !
                  </p>
                </div>
              </div>
              <Link
                to="/promo"
                className="px-4 py-1.5 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs shrink-0 transition"
              >
                Cek Semua Promo →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 3. PAKET & HARGA (LIVE SYNCED DARI KASIR) */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold text-primary uppercase tracking-widest font-mono">
              Pilihan Keanggotaan
            </span>
            <h2 className="text-3xl font-black text-foreground mt-1 uppercase font-mono">
              Paket & Biaya Latihan
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              Harga transparan dan terjangkau. Selalu sinkron secara langsung
              dengan data kasir di gym.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`relative border p-6 flex flex-col justify-between transition-all duration-300 hover:scale-[1.02] ${
                  pkg.durationDays === 30
                    ? "bg-card border-primary/50 shadow-xl shadow-primary"
                    : "bg-card/60 border-border"
                }`}
              >
                {pkg.durationDays === 30 && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-wider">
                    Paling Diminati
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-bold text-foreground">
                    {pkg.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {pkg.description ||
                      `Masa aktif ${pkg.durationDays} hari latihan.`}
                  </p>

                  <div className="my-6">
                    {pkg.hasDiscount ? (
                      <div>
                        <span className="text-xs text-muted-foreground line-through font-mono">
                          Rp {pkg.originalPrice.toLocaleString("id-ID")}
                        </span>
                        <div className="flex items-baseline gap-1 mt-0.5">
                          <span className="text-3xl font-black text-primary font-mono">
                            Rp {pkg.finalPrice.toLocaleString("id-ID")}
                          </span>
                        </div>
                        <span className="inline-block mt-1 px-2 py-0.5 bg-primary/20 text-primary text-[10px] font-bold">
                          Hemat Rp {pkg.discount.toLocaleString("id-ID")} (
                          {pkg.appliedPromoTitle})
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-foreground font-mono">
                          Rp {pkg.price.toLocaleString("id-ID")}
                        </span>
                      </div>
                    )}
                    <span className="text-xs text-muted-foreground">
                      /{" "}
                      {pkg.durationDays === 1
                        ? "hari"
                        : `${pkg.durationDays} hari`}
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-xs text-muted-foreground pt-4 border-t border-border">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-success shrink-0" />
                      <span>Akses seluruh alat gym & kardio</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-success shrink-0" />
                      <span>Scan absensi QR digital di meja kasir</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-success shrink-0" />
                      <span>Akses panduan alat via portal</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4">
                  <a
                    href={`https://wa.me/62${settings.whatsappNumber?.replace(/^0/, "")}?text=Halo%20Dewa%20Gym,%20saya%20mau%20daftar%20${encodeURIComponent(pkg.name)}.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 bg-muted hover:bg-primary hover:text-primary-foreground text-foreground font-bold text-xs text-center transition flex items-center justify-center gap-1.5"
                  >
                    <span>Daftar di Gym</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FASILITAS & FOTO RUANGAN */}
      <section className="py-16 bg-card/60 border-t border-border/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-extrabold text-primary uppercase tracking-widest font-mono">
                Kenyamanan Latihan
              </span>
              <h2 className="text-3xl font-black text-foreground mt-1 uppercase font-mono">
                Fasilitas Dewa Gym
              </h2>
            </div>
            <Link
              to="/fasilitas"
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              Lihat Semua Foto Fasilitas →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {facilities.slice(0, 4).map((f) => (
              <div
                key={f.id}
                className="group relative overflow-hidden border border-border h-64"
              >
                <img
                  src={f.url}
                  alt={f.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-xs font-bold text-foreground">{f.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PANDUAN CARA PAKAI ALAT (FITUR FASE 1 DIBUKA PUBLIK) */}
      <section className="py-16 bg-background border-t border-border/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-extrabold text-primary uppercase tracking-widest font-mono">
                Edukasi & Keselamatan
              </span>
              <h2 className="text-3xl font-black text-foreground mt-1 uppercase font-mono">
                Panduan Alat Gym
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Baru pertama kali ke gym? Pelajari teknik penggunaan alat dan
                posisi tubuh yang benar.
              </p>
            </div>
            <Link
              to="/panduan-alat"
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              Buka Katalog Panduan Lengkap →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {guides.slice(0, 3).map((g) => (
              <div
                key={g.id}
                className="border border-border bg-card/60 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="h-44 overflow-hidden relative">
                    <img
                      src={
                        g.imageUrl ||
                        "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80"
                      }
                      alt={g.toolName}
                      className="w-full h-full object-cover"
                    />
                    {g.category && (
                      <span className="absolute top-3 left-3 px-2 py-0.5 bg-background/80 border border-border text-primary text-[10px] font-bold">
                        Target: {g.category}
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="text-base font-bold text-foreground">
                      {g.toolName}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-3 leading-relaxed whitespace-pre-line">
                      {g.instructions}
                    </p>
                  </div>
                </div>
                <div className="p-5 pt-0">
                  <Link
                    to="/panduan-alat"
                    className="w-full py-2 bg-muted hover:bg-border text-foreground text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-primary" />
                    <span>Baca Langkah & Video</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FORM MINAT & KONTAK / JAM BUKA */}
      <section className="py-16 bg-card/40 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Info Gym */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="text-xs font-extrabold text-primary uppercase tracking-widest font-mono">
                  Hubungi Kami
                </span>
                <h2 className="text-3xl font-black text-foreground mt-1 uppercase font-mono">
                  Lokasi & Jam Buka
                </h2>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3 p-4 bg-card border border-border">
                  <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-foreground">
                      Jam Operasional
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5 whitespace-pre-line">
                      {settings.businessHours}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-card border border-border">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-foreground">
                      Alamat Lengkap
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {settings.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-card border border-border">
                  <Phone className="w-5 h-5 text-success shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-foreground">
                      Layanan WhatsApp
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Pertanyaan pendaftaran, jadwal, atau promo:{" "}
                      {settings.whatsappNumber}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Minat Calon Member */}
            <div className="lg:col-span-6">
              <div className="border border-border bg-card p-6 sm:p-8">
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-foreground font-mono uppercase">
                    Tertarik Bergabung?
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Isi nama dan nomor WhatsApp Anda, staf Dewa Gym akan segera
                    menyapa dan memberikan informasi promo terbaru.
                  </p>
                </div>

                {submitMessage && (
                  <div className="mb-4 p-3 bg-success/10 border border-success/30 text-success text-xs">
                    {submitMessage}
                  </div>
                )}

                <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Rendi Pratama"
                      value={leadForm.name}
                      onChange={(e) =>
                        setLeadForm({ ...leadForm, name: e.target.value })
                      }
                      className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary text-foreground text-sm outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Nomor WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="Contoh: 081234567890"
                      value={leadForm.phone}
                      onChange={(e) =>
                        setLeadForm({ ...leadForm, phone: e.target.value })
                      }
                      className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary text-foreground text-sm outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Catatan / Paket yang Diminati (Opsional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Contoh: Mau tanya paket bulanan untuk pemula"
                      value={leadForm.note}
                      onChange={(e) =>
                        setLeadForm({ ...leadForm, note: e.target.value })
                      }
                      className="w-full px-4 py-2.5 bg-background border border-border focus:border-primary text-foreground text-sm outline-none transition resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 bg-primary hover:bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {submitting ? "Mengirim..." : "Kirim Minat Saya"}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
