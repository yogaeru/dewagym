import { createFileRoute, Link } from '@tanstack/react-router';
import React from 'react'
import { getMemberBenefitsFn } from '~/server/member';
import { MemberNav } from '~/components/MemberNav';
import {
  Award,
  CheckCircle2,
  Lock,
  Dumbbell,
  Heart,
  QrCode,
  Droplet,
  BookOpen,
  Tag,
  ShoppingBag,
  PauseCircle,
  Sparkles,
  ArrowUpRight,
  ArrowRight,
  Crown,
  Shield} from 'lucide-react';

// Icon lookup for dynamic rendering
const iconMap: Record<string, React.ElementType> = {
  Dumbbell,
  Heart,
  QrCode,
  Droplet,
  BookOpen,
  Tag,
  ShoppingBag,
  Lock,
  PauseCircle,
  Award,
}

// Category color map
const categoryColors: Record<string, string> = {
  Fasilitas: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  Teknologi: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  Edukasi: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  Promo: 'text-primary bg-primary/10 border-primary/20',
  Layanan: 'text-success bg-success/10 border-success/20',
  VIP: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  Fleksibilitas: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
  'VIP Komplit': 'text-warning bg-warning/10 border-warning/20',
}

// Tier order for comparison table
const TIER_ORDER = ['Harian', 'Bulanan', '3 Bulan', '1 Tahun']
const tierBadgeColors: Record<string, string> = {
  Harian: 'bg-border text-foreground',
  Bulanan: 'bg-blue-500/20 text-blue-300',
  '3 Bulan': 'bg-primary/20 text-primary',
  '1 Tahun': 'bg-primary/30 text-warning-foreground ring-1 ring-primary',
}

export const Route = createFileRoute('/member/benefit')({
  loader: async () => {
    return await getMemberBenefitsFn()
  },
  component: MemberBenefitComponent,
})

function MemberBenefitComponent() {
  const data = Route.useLoaderData()
  const { currentMembership, status, activePerks, lockedPerks, allPerks } = data

  return (
    <div className="flex-1 flex flex-col w-full">
      <MemberNav activeTab="benefit" />

      <div className="py-8 md:py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        {/* Title */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 text-primary text-xs font-mono font-bold mb-2">
            <Award className="w-3.5 h-3.5" />
            <span>Benefit & Keuntungan Keanggotaan</span>
          </div>
          <h1 className="text-3xl font-black text-foreground font-mono uppercase tracking-tight">
            Benefit Saya
          </h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            Lihat seluruh keuntungan dan fasilitas yang bisa Anda nikmati sebagai member Dewa Gym.
          </p>
        </div>

        {/* Current Membership Card */}
        <div className="p-5 bg-card border border-primary/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary/20 border border-primary/30 flex items-center justify-center text-primary shrink-0">
              <Crown className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs font-mono font-bold text-primary uppercase tracking-wider flex items-center gap-2">
                Tier Anda Saat Ini
                <span
                  className={`px-2 py-0.5 text-[10px] font-mono font-black ${
                    status.status === 'ACTIVE'
                      ? 'bg-success/20 text-success'
                      : status.status === 'EXPIRING'
                      ? 'bg-primary/20 text-primary'
                      : 'bg-destructive/20 text-destructive'
                  }`}
                >
                  {status.label}
                </span>
              </div>
              <h2 className="text-xl font-black text-foreground font-mono tracking-tight mt-0.5">
                {currentMembership?.packageName || 'Non-Member'}
              </h2>
              {currentMembership && (
                <p className="text-xs text-muted-foreground mt-1">
                  Berlaku s/d{' '}
                  <strong className="text-foreground">{currentMembership.endDate}</strong> •{' '}
                  Harga Paket Rp {currentMembership.price?.toLocaleString('id-ID') || '-'}
                </p>
              )}
            </div>
          </div>

          {(status.status === 'EXPIRING' || status.status === 'EXPIRED' || !currentMembership) && (
            <Link
              to="/member/langganan"
              className="px-5 py-2.5 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider transition shrink-0 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{currentMembership ? 'Perpanjang Mandiri' : 'Aktivasi Sekarang'}</span>
            </Link>
          )}
        </div>

        {/* Active Perks */}
        {activePerks.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-foreground font-mono uppercase flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-success" />
              Benefit Aktif Anda ({activePerks.length})
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activePerks.map((perk, i) => {
                const IconComp = iconMap[perk.icon] || Award
                const catColor = categoryColors[perk.category] || 'text-muted-foreground bg-muted/50 border-border'

                return (
                  <div
                    key={i}
                    className="p-4 bg-card border border-border flex items-start gap-3.5 hover:border-success/30 transition"
                  >
                    <div className="w-10 h-10 bg-success/10 border border-success/20 flex items-center justify-center shrink-0">
                      <IconComp className="w-5 h-5 text-success" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <h3 className="text-sm font-bold text-foreground truncate">{perk.title}</h3>
                        <span
                          className={`px-2 py-0.5 border text-[10px] font-mono font-bold shrink-0 ${catColor}`}
                        >
                          {perk.category}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{perk.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Locked Perks */}
        {lockedPerks.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-foreground font-mono uppercase flex items-center gap-2">
              <Lock className="w-5 h-5 text-muted-foreground" />
              Benefit Belum Terbuka ({lockedPerks.length})
            </h2>

            <p className="text-xs text-muted-foreground">
              Upgrade paket keanggotaan Anda ke tier yang lebih tinggi untuk membuka benefit tambahan berikut ini.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {lockedPerks.map((perk, i) => {
                const IconComp = iconMap[perk.icon] || Award
                const catColor = categoryColors[perk.category] || 'text-muted-foreground bg-muted/50 border-border'

                return (
                  <div
                    key={i}
                    className="p-4 bg-background/50 border border-border/60 flex items-start gap-3.5 opacity-70"
                  >
                    <div className="w-10 h-10 bg-muted/60 border border-border/50 flex items-center justify-center shrink-0">
                      <IconComp className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <h3 className="text-sm font-bold text-muted-foreground truncate">{perk.title}</h3>
                        <span
                          className={`px-2 py-0.5 border text-[10px] font-mono font-bold shrink-0 ${catColor}`}
                        >
                          {perk.category}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{perk.desc}</p>
                      <p className="text-[10px] text-primary font-bold mt-1">
                        Tersedia di: {perk.includedIn.join(', ')}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            <Link
              to="/member/langganan"
              className="inline-flex items-center gap-2 px-5 py-3 bg-primary hover:bg-primary text-primary-foreground font-bold text-sm shadow-sm shadow-primary transition hover:scale-105"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Upgrade Paket untuk Buka Semua Benefit</span>
            </Link>
          </div>
        )}

        {/* Tier Comparison Table */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-foreground font-mono uppercase flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Perbandingan Tier Keanggotaan
          </h2>

          <div className="overflow-x-auto -mx-4 px-4">
            <table className="w-full min-w-[600px] text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-muted-foreground font-mono font-bold uppercase">
                    Benefit
                  </th>
                  {TIER_ORDER.map((tier) => {
                    const isCurrentTier =
                      currentMembership?.packageName?.toLowerCase().includes(tier.toLowerCase())

                    return (
                      <th key={tier} className="text-center p-3">
                        <span
                          className={`px-3 py-1 text-[10px] font-mono font-black uppercase inline-flex items-center gap-1 ${
                            tierBadgeColors[tier]
                          } ${isCurrentTier ? 'ring-2 ring-primary ring-offset-2 ring-offset-slate-950' : ''}`}
                        >
                          {isCurrentTier && <Crown className="w-3 h-3" />}
                          {tier}
                        </span>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {allPerks.map((perk, i) => (
                  <tr
                    key={i}
                    className="border-b border-border/40 hover:bg-card/50 transition"
                  >
                    <td className="p-3 text-foreground font-medium max-w-[200px]">
                      {perk.title}
                    </td>
                    {TIER_ORDER.map((tier) => {
                      const included = perk.includedIn.some(
                        (t) => t.toLowerCase() === tier.toLowerCase()
                      )
                      return (
                        <td key={tier} className="text-center p-3">
                          {included ? (
                            <CheckCircle2 className="w-5 h-5 text-success mx-auto" />
                          ) : (
                            <span className="w-5 h-5 bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                              –
                            </span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CTA Footer */}
        <div className="p-5 bg-card border border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <h3 className="text-sm font-bold text-foreground font-mono">
              Ingin semua benefit premium?
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Paket 1 Tahun memberikan semua benefit eksklusif termasuk diskon suplemen, freeze membership, dan merchandise gratis.
            </p>
          </div>
          <Link
            to="/member/langganan"
            className="px-5 py-3 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider transition shrink-0 flex items-center gap-2"
          >
            <span>Lihat Paket & Harga</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
