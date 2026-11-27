import { createFileRoute} from '@tanstack/react-router';
import React from 'react'
import { getPublicPackagesFn } from '~/server/public';
import { CheckCircle, ArrowRight} from 'lucide-react';

export const Route = createFileRoute('/paket')({
  loader: async () => {
    return await getPublicPackagesFn()
  },
  component: PaketComponent,
})

function PaketComponent() {
  const { packages } = Route.useLoaderData()

  return (
    <div className="py-12 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-xs font-extrabold text-primary uppercase tracking-widest font-mono">
          Transparan & Tanpa Biaya Tersembunyi
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-foreground uppercase font-mono mt-2">
          Paket & Harga Member
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-3 leading-relaxed">
          Pilih paket latihan yang sesuai dengan target kebugaran Anda. Seluruh harga di halaman ini selalu sama dengan harga di kasir meja depan Dewa Gym.
        </p>
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className={`border p-6 flex flex-col justify-between transition relative ${
              pkg.durationDays === 30
                ? 'bg-card border-primary/50 shadow-xl shadow-primary scale-[1.02]'
                : 'bg-card/60 border-border'
            }`}
          >
            {pkg.durationDays === 30 && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-wider font-mono">
                Paling Populer
              </span>
            )}

            <div>
              <h2 className="text-xl font-bold text-foreground">{pkg.name}</h2>
              <p className="text-xs text-muted-foreground mt-1 min-h-[32px]">{pkg.description}</p>

              <div className="my-6 pt-4 border-t border-border/80">
                {pkg.hasDiscount ? (
                  <div>
                    <span className="text-xs text-muted-foreground line-through font-mono">
                      Rp {pkg.originalPrice.toLocaleString('id-ID')}
                    </span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-3xl font-black text-primary font-mono">
                        Rp {pkg.finalPrice.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <span className="inline-block mt-1 px-2 py-0.5 bg-primary/20 text-primary text-[10px] font-bold">
                      Diskon: {pkg.appliedPromoTitle}
                    </span>
                  </div>
                ) : (
                  <div>
                    <span className="text-3xl font-black text-foreground font-mono">
                      Rp {pkg.price.toLocaleString('id-ID')}
                    </span>
                  </div>
                )}
                <span className="text-xs text-muted-foreground">/ {pkg.durationDays === 1 ? 'kunjungan' : `${pkg.durationDays} hari kalender`}</span>
              </div>

              <ul className="space-y-3 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0" />
                  <span>Akses seluruh fasilitas alat & kardio</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0" />
                  <span>Kartu member digital & scan QR absensi</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0" />
                  <span>Akses panduan alat via portal</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success shrink-0" />
                  <span>Free air isi ulang / water station</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-border">
              <a
                href={`https://wa.me/6281234567890?text=Halo%20Dewa%20Gym,%20saya%20tertarik%20daftar%20${encodeURIComponent(pkg.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs text-center transition flex items-center justify-center gap-2"
              >
                <span>Daftar Sekarang via Staf</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <p className="text-[10px] text-muted-foreground text-center mt-2">
                Pendaftaran & pembayaran diproses langsung oleh staf di gym
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Additional note about products */}
      <div className="mt-16 p-6 bg-card/60 border border-border">
        <h3 className="text-sm font-bold text-foreground uppercase tracking-wider font-mono">
          Layanan Tambahan di Meja Kasir:
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 text-xs">
          <div className="p-3 bg-background border border-border">
            <span className="text-muted-foreground">Sewa Loker Pribadi</span>
            <p className="text-primary font-bold font-mono mt-1">Rp 5.000 / hari</p>
          </div>
          <div className="p-3 bg-background border border-border">
            <span className="text-muted-foreground">Sewa Sendal Gym Bersih</span>
            <p className="text-primary font-bold font-mono mt-1">Rp 3.000 / hari</p>
          </div>
          <div className="p-3 bg-background border border-border">
            <span className="text-muted-foreground">Air Mineral Dingin</span>
            <p className="text-primary font-bold font-mono mt-1">Rp 5.000</p>
          </div>
          <div className="p-3 bg-background border border-border">
            <span className="text-muted-foreground">Whey Protein Shake</span>
            <p className="text-primary font-bold font-mono mt-1">Rp 25.000 / cup</p>
          </div>
        </div>
      </div>
    </div>
  )
}
