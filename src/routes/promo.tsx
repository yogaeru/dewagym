import { createFileRoute} from '@tanstack/react-router';
import React from 'react'
import { getPublicHomeDataFn } from '~/server/public';
import { Tag, Calendar, Sparkles } from 'lucide-react';

export const Route = createFileRoute('/promo')({
  loader: async () => {
    return await getPublicHomeDataFn()
  },
  component: PromoComponent,
})

function PromoComponent() {
  const { promos, settings } = Route.useLoaderData()

  return (
    <div className="py-12 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="text-xs font-extrabold text-primary uppercase tracking-widest font-mono">
          Penawaran Terbatas
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-foreground uppercase font-mono mt-2">
          Promo & Diskon Aktif
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-3 leading-relaxed">
          Nikmati potongan harga spesial untuk pendaftaran paket dan produk keanggotaan Dewa Gym.
        </p>
      </div>

      {promos && promos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {promos.map((p) => {
            let daysLabel = 'Setiap Hari'
            if (p.daysOfWeek) {
              try {
                const days = JSON.parse(p.daysOfWeek) as string[]
                if (days.length > 0) {
                  const dayMap: Record<string, string> = {
                    MONDAY: 'Senin',
                    TUESDAY: 'Selasa',
                    WEDNESDAY: 'Rabu',
                    THURSDAY: 'Kamis',
                    FRIDAY: 'Jumat',
                    SATURDAY: 'Sabtu',
                    SUNDAY: 'Minggu',
                  }
                  daysLabel = days.map((d) => dayMap[d] || d).join(', ')
                }
              } catch {}
            }

            return (
              <div
                key={p.id}
                className="border border-primary/30 bg-card p-6 sm:p-8 relative overflow-hidden shadow-xl"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <Sparkles className="w-32 h-32 text-primary" />
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <span className="px-3 py-1 bg-primary/20 border border-primary/40 text-primary text-xs font-bold font-mono">
                    PROMO UMUM
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1 font-mono">
                    <Calendar className="w-3.5 h-3.5" />
                    {daysLabel}
                  </span>
                </div>

                <h2 className="text-2xl font-black text-foreground font-mono">{p.title}</h2>

                <div className="my-4 p-4 bg-background/80 border border-border">
                  <span className="text-xs text-muted-foreground uppercase font-medium">Bentuk Potongan:</span>
                  <p className="text-xl font-black text-primary font-mono mt-0.5">
                    {p.discountType === 'PERCENT' && `Diskon ${p.discountValue}%`}
                    {p.discountType === 'AMOUNT' && `Potongan Rp ${p.discountValue.toLocaleString('id-ID')}`}
                    {p.discountType === 'FIXED_PRICE' && `Harga Spesial Rp ${p.discountValue.toLocaleString('id-ID')} (Khusus Paket Bulanan)`}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Berlaku untuk:{' '}
                    <strong className="text-foreground">
                      {p.appliesTo === 'ALL' ? 'Seluruh Paket & Produk' : p.appliesTo === 'PACKAGE' ? 'Paket Keanggotaan' : 'Produk Kasir'}
                    </strong>
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border text-xs">
                  <span className="text-muted-foreground">
                    Periode: {p.startDate || 'Sekarang'} s/d {p.endDate || 'Seterusnya'}
                  </span>
                  <a
                    href={`https://wa.me/62${settings.whatsappNumber?.replace(/^0/, '')}?text=Halo%20Dewa%20Gym,%20saya%20ingin%20ambil%20promo%20${encodeURIComponent(p.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-primary text-primary-foreground font-bold hover:bg-primary transition"
                  >
                    Klaim Promo →
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16 p-8 bg-card border border-border max-w-md mx-auto">
          <Tag className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-base font-bold text-muted-foreground">Belum Ada Promo Aktif</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Nantikan promo hari besar nasional dan penawaran diskon spesial lainnya di Dewa Gym!
          </p>
        </div>
      )}
    </div>
  )
}
