import { createFileRoute, Link } from '@tanstack/react-router';
import React from 'react'
import { getAdminDashboardFn } from '~/server/admin';
import { StaffNav } from '~/components/StaffNav';
import {
  Users,
  UserCheck,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Tag,
  Phone,
  ShoppingCart} from 'lucide-react';

export const Route = createFileRoute('/admin/')({
  loader: async () => {
    return await getAdminDashboardFn()
  },
  component: AdminDashboardComponent,
})

function AdminDashboardComponent() {
  const { metrics, expiringSoonList, activePromos, chartDays } = Route.useLoaderData()

  // Calculate maximum for chart scale
  const maxBar = Math.max(...chartDays.map((d) => Math.max(d.income, d.expense)), 500000)

  return (
    <div className="flex-1 flex flex-col w-full">
      <StaffNav activeTab="admin-dashboard" />

      <div className="py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
              Executive Overview
            </span>
            <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
              Dashboard Pemilik Dewa Gym
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Ringkasan real-time keanggotaan aktif, check-in harian, dan pembukuan kas otomatis.
            </p>
          </div>

          {/* Quick Action Shortcuts */}
          <div className="flex items-center gap-2">
            <Link
              to="/checkin"
              className="px-4 py-2 rounded-[var(--radius-lg)] bg-card hover:bg-muted border border-border text-foreground text-xs font-bold transition flex items-center gap-1.5"
            >
              <UserCheck className="w-4 h-4 text-success" />
              <span>Check-in</span>
            </Link>
            <Link
              to="/kasir"
              className="px-4 py-2 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground text-xs font-bold transition flex items-center gap-1.5"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Kasir POS</span>
            </Link>
          </div>
        </div>

        {/* 4 Big Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Active Members */}
          <div className="p-5 sm:p-6 rounded-[var(--radius-lg)] bg-card border border-border space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-mono font-bold uppercase">Member Aktif</span>
              <Users className="w-4 h-4 text-success" />
            </div>
            <p className="text-3xl font-black text-foreground font-mono">
              {metrics.activeMembersCount}
            </p>
            <p className="text-[11px] text-muted-foreground">Total member berstatus aktif hari ini</p>
          </div>

          {/* Check-ins Today */}
          <div className="p-5 sm:p-6 rounded-[var(--radius-lg)] bg-card border border-border space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-mono font-bold uppercase">Kunjungan Hari Ini</span>
              <UserCheck className="w-4 h-4 text-primary" />
            </div>
            <p className="text-3xl font-black text-foreground font-mono">
              {metrics.checkinsTodayCount}
            </p>
            <p className="text-[11px] text-muted-foreground">Absensi QR & manual meja kasir</p>
          </div>

          {/* Income Today */}
          <div className="p-5 sm:p-6 rounded-[var(--radius-lg)] bg-card border border-border space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-mono font-bold uppercase">Pemasukan Hari Ini</span>
              <TrendingUp className="w-4 h-4 text-success" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-success font-mono">
              Rp {metrics.incomeToday.toLocaleString('id-ID')}
            </p>
            <p className="text-[11px] text-muted-foreground">Dari paket member & produk</p>
          </div>

          {/* Net Profit Today */}
          <div className="p-5 sm:p-6 rounded-[var(--radius-lg)] bg-card border border-border space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-mono font-bold uppercase">Laba Bersih Hari Ini</span>
              <DollarSign className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-primary font-mono">
              Rp {metrics.profitToday.toLocaleString('id-ID')}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Biaya Keluar: Rp {metrics.expenseToday.toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        {/* 7-DAY REVENUE BAR CHART */}
        <div className="p-6 rounded-[var(--radius-lg)] border border-border bg-card space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <h3 className="text-sm font-bold text-foreground font-mono uppercase tracking-wider">
                Tren Pemasukan vs Pengeluaran (7 Hari Terakhir)
              </h3>
              <p className="text-xs text-muted-foreground">
                Visualisasi arus kas masuk dan operasional gym per hari
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono font-semibold">
              <span className="flex items-center gap-1.5 text-success">
                <span className="w-3 h-3 rounded bg-success" />
                Pemasukan
              </span>
              <span className="flex items-center gap-1.5 text-destructive">
                <span className="w-3 h-3 rounded bg-destructive" />
                Pengeluaran
              </span>
            </div>
          </div>

          {/* Responsive CSS Bar Chart */}
          <div className="pt-4 grid grid-cols-7 gap-2 sm:gap-4 items-end h-48">
            {chartDays.map((d, idx) => {
              const incomeHeight = Math.min(100, Math.max(8, (d.income / maxBar) * 100))
              const expenseHeight = Math.min(100, Math.max(6, (d.expense / maxBar) * 100))

              return (
                <div key={idx} className="flex flex-col items-center h-full justify-end group">
                  <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-36">
                    {/* Income Bar */}
                    <div
                      style={{ height: `${incomeHeight}%` }}
                      title={`Pemasukan: Rp ${d.income.toLocaleString('id-ID')}`}
                      className="w-1/2 max-w-[24px] rounded-[var(--radius-lg)] bg-success transition-all group-hover:brightness-110"
                    />
                    {/* Expense Bar */}
                    <div
                      style={{ height: `${expenseHeight}%` }}
                      title={`Pengeluaran: Rp ${d.expense.toLocaleString('id-ID')}`}
                      className="w-1/2 max-w-[24px] rounded-[var(--radius-lg)] bg-destructive transition-all group-hover:brightness-110"
                    />
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground mt-2 truncate max-w-full">
                    {d.date}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* 2 Panels: Expiring Soon & Active Promos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Panel Segera Kedaluwarsa (<= 7 Hari) */}
          <div className="lg:col-span-7 rounded-[var(--radius-lg)] border border-border bg-card p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-primary" />
                <h3 className="text-sm font-bold text-foreground font-mono uppercase tracking-wider">
                  Member Segera Kedaluwarsa ({expiringSoonList.length})
                </h3>
              </div>
              <span className="text-[11px] text-primary font-mono">
                7 Hari ke Depan
              </span>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {expiringSoonList.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-[var(--radius-lg)] bg-background border border-border flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-foreground">{m.name}</p>
                    <p className="text-[11px] text-muted-foreground font-mono">{m.phone}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded bg-primary/20 text-primary text-[10px] font-bold font-mono">
                      Habis dalam {m.daysRemaining} hari ({m.endDate})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`https://wa.me/62${m.phone.replace(/^0/, '')}?text=Halo%20kak%20${encodeURIComponent(m.name)},%20mengingatkan%20paket%20keanggotaan%20Dewa%20Gym%20kakak%20akan%20berakhir%20dalam%20${m.daysRemaining}%20hari.%20Yuk%20perpanjang%20untuk%20menjaga%20konsistensi%20latihan!`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-[var(--radius-lg)] bg-success hover:bg-success text-primary-foreground font-bold text-[11px] flex items-center gap-1 transition"
                      title="Kirim pengingat WhatsApp"
                    >
                      <Phone className="w-3.5 h-3.5 fill-current" />
                      <span>Ingatkan WA</span>
                    </a>
                    <Link
                      to="/kasir"
                      className="px-3 py-1.5 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground font-bold text-[11px] transition"
                    >
                      Perpanjang
                    </Link>
                  </div>
                </div>
              ))}

              {expiringSoonList.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-xs">
                  Tidak ada member yang akan kedaluwarsa dalam 7 hari ke depan.
                </div>
              )}
            </div>
          </div>

          {/* Panel Promo Aktif Hari Ini & Tunggakan */}
          <div className="lg:col-span-5 space-y-6">
            {/* Promo Aktif */}
            <div className="rounded-[var(--radius-lg)] border border-border bg-card p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <Tag className="w-5 h-5 text-primary" />
                  <h3 className="text-sm font-bold text-foreground font-mono uppercase tracking-wider">
                    Promo Aktif ({activePromos.length})
                  </h3>
                </div>
                <Link to="/admin/promo" className="text-xs text-primary font-bold hover:underline">
                  Kelola →
                </Link>
              </div>

              <div className="space-y-2">
                {activePromos.map((p) => (
                  <div key={p.id} className="p-3 rounded-[var(--radius-lg)] bg-background border border-border text-xs">
                    <div className="flex justify-between items-start">
                      <p className="font-bold text-foreground">{p.title}</p>
                      <span className="px-2 py-0.5 rounded bg-success/20 text-success text-[10px] font-bold font-mono">
                        AKTIF
                      </span>
                    </div>
                    <p className="text-primary font-mono font-bold mt-1">
                      {p.discountType === 'PERCENT' && `Diskon ${p.discountValue}%`}
                      {p.discountType === 'AMOUNT' && `Potongan Rp ${p.discountValue.toLocaleString('id-ID')}`}
                      {p.discountType === 'FIXED_PRICE' && `Harga Promo Rp ${p.discountValue.toLocaleString('id-ID')}`}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Unpaid Debts Banner */}
            {metrics.unpaidDebtsCount > 0 && (
              <div className="p-5 rounded-[var(--radius-lg)] bg-destructive/30 border border-destructive/40 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-destructive uppercase font-mono tracking-wider">
                    ⚠️ Ada Tunggakan Kasir
                  </span>
                  <Link to="/admin/laporan" className="text-destructive hover:underline font-bold">
                    Cek Detail →
                  </Link>
                </div>
                <p className="text-muted-foreground">
                  Terdapat <strong className="text-foreground">{metrics.unpaidDebtsCount} transaksi belum lunas</strong> dengan total tunggakan{' '}
                  <strong className="text-primary font-mono">Rp {metrics.totalDebtAmount.toLocaleString('id-ID')}</strong>.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
