import { createFileRoute } from '@tanstack/react-router';
import React from 'react'
import { getMemberPromosFn } from '~/server/member';
import { MemberNav } from '~/components/MemberNav';
import { Tag, Calendar} from 'lucide-react';

export const Route = createFileRoute('/member/promo')({
  loader: async () => {
    return await getMemberPromosFn()
  },
  component: MemberPromoComponent,
})

function MemberPromoComponent() {
  const promos = Route.useLoaderData()

  return (
    <div className="flex-1 flex flex-col w-full">
      <MemberNav activeTab="promo" />

      <div className="py-8 md:py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div>
          <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
            Benefit Eksklusif
          </span>
          <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
            Promo Spesial Untukku
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Daftar promo dan potongan diskon yang berlaku untuk akun keanggotaan Anda hari ini.
          </p>
        </div>

        {promos && promos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  className="bg-card border border-primary/30 p-6 space-y-3 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 bg-primary/20 text-primary text-[10px] font-bold font-mono">
                      {p.target === 'SELECTED' ? 'KHUSUS ANDA' : 'SEMUA MEMBER'}
                    </span>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      {daysLabel}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-foreground font-mono">{p.title}</h3>

                  <div className="p-3 bg-background border border-border">
                    <span className="text-[10px] text-muted-foreground uppercase font-medium">Potongan Diskon:</span>
                    <p className="text-lg font-black text-primary font-mono">
                      {p.discountType === 'PERCENT' && `Diskon ${p.discountValue}%`}
                      {p.discountType === 'AMOUNT' && `Potongan Rp ${p.discountValue.toLocaleString('id-ID')}`}
                      {p.discountType === 'FIXED_PRICE' && `Harga Spesial Rp ${p.discountValue.toLocaleString('id-ID')}`}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Berlaku untuk: {p.appliesTo === 'ALL' ? 'Semua Item Kasir' : p.appliesTo === 'PACKAGE' ? 'Perpanjangan Paket' : 'Produk Kasir'}
                    </p>
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    Diskon otomatis terpotong di keranjang kasir saat Anda memperpanjang paket di meja depan Dewa Gym.
                  </p>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-16 p-8 bg-card border border-border">
            <Tag className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
            <h3 className="text-sm font-bold text-muted-foreground">Belum Ada Promo Hari Ini</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Promo hari besar dan diskon spesial akan muncul otomatis di halaman ini.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
