import { createFileRoute } from '@tanstack/react-router';
import React, { useState } from 'react'
import { getFinancialReportsFn, getDebtsAdminFn, markDebtAsPaidFn } from '~/server/admin';
import { StaffNav } from '~/components/StaffNav';
import { Download } from 'lucide-react';
import { format, subDays } from 'date-fns';

const initialReportEndDate = new Date()
const initialReportStartDate = subDays(initialReportEndDate, 30)

export const Route = createFileRoute('/admin/laporan')({
  loader: async () => {
    const [reports, debts] = await Promise.all([
      getFinancialReportsFn({ data: {} }),
      getDebtsAdminFn(),
    ])
    return { reports, debts }
  },
  component: AdminLaporanComponent,
})

function AdminLaporanComponent() {
  const { reports: initialReports, debts: initialDebts } = Route.useLoaderData()
  const [reports, setReports] = useState(initialReports)
  const [debts, setDebts] = useState(initialDebts)

  const [startDate, setStartDate] = useState(format(initialReportStartDate, 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(initialReportEndDate, 'yyyy-MM-dd'))
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'finance' | 'debts'>('finance')

  const handleFilter = async () => {
    setLoading(true)
    try {
      const res = await getFinancialReportsFn({ data: { startDate, endDate } })
      setReports(res)
    } finally {
      setLoading(false)
    }
  }

  const handleMarkDebtPaid = async (debtId: number) => {
    if (!confirm('Tandai tunggakan ini sebagai lunas?')) return
    try {
      const res = await markDebtAsPaidFn({ data: { debtId } })
      if (res.success) {
        const updatedDebts = await getDebtsAdminFn()
        setDebts(updatedDebts)
        handleFilter()
      }
    } catch (e: any) {
      alert(e.message)
    }
  }

  // Export to CSV Function
  const exportToCSV = () => {
    const rows = [
      ['ID Transaksi', 'Tanggal', 'Kategori', 'Tipe', 'Pelanggan', 'Metode', 'Status', 'Subtotal', 'Diskon', 'Total', 'Catatan'],
      ...reports.transactions.map((t) => [
        `TRX-${t.id}`,
        format(new Date(t.createdAt), 'yyyy-MM-dd HH:mm'),
        t.category,
        t.type,
        t.userName || 'Umum',
        t.paymentMethod,
        t.paymentStatus,
        t.subtotal,
        t.discountAmount,
        t.total,
        t.note || '',
      ]),
    ]

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `Laporan_Keuangan_DewaGym_${startDate}_sd_${endDate}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="flex-1 flex flex-col w-full">
      <StaffNav activeTab="admin-laporan" />

      <div className="py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
              Laporan Keuangan & Audit
            </span>
            <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
              Laporan Pembukuan Kas Dewa Gym
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Rekapitulasi omzet pemasukan, pengeluaran operasional, laba bersih, dan pengawasan tunggakan.
            </p>
          </div>

          <button
            onClick={exportToCSV}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[var(--radius-lg)] bg-card hover:bg-muted border border-border text-foreground text-xs font-bold transition"
          >
            <Download className="w-4 h-4 text-primary" />
            <span>Ekspor ke CSV / Excel</span>
          </button>
        </div>

        {/* Date Filter Bar */}
        <div className="p-4 rounded-[var(--radius-lg)] bg-card border border-border flex flex-col sm:flex-row items-center gap-4 text-xs">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-muted-foreground font-mono">Dari:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-1.5 rounded-[var(--radius-lg)] bg-background border border-border text-foreground font-mono"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-muted-foreground font-mono">Sampai:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-1.5 rounded-[var(--radius-lg)] bg-background border border-border text-foreground font-mono"
            />
          </div>

          <button
            onClick={handleFilter}
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground font-bold transition disabled:opacity-50"
          >
            {loading ? 'Memuat Data...' : 'Filter Laporan'}
          </button>
        </div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-[var(--radius-lg)] bg-card border border-border space-y-1 shadow-sm">
            <span className="text-[11px] font-mono font-bold text-muted-foreground uppercase">Total Pemasukan</span>
            <p className="text-2xl font-black text-success font-mono">
              Rp {reports.summary.totalIncome.toLocaleString('id-ID')}
            </p>
          </div>

          <div className="p-5 rounded-[var(--radius-lg)] bg-card border border-border space-y-1 shadow-sm">
            <span className="text-[11px] font-mono font-bold text-muted-foreground uppercase">Total Pengeluaran</span>
            <p className="text-2xl font-black text-destructive font-mono">
              Rp {reports.summary.totalExpense.toLocaleString('id-ID')}
            </p>
          </div>

          <div className="p-5 rounded-[var(--radius-lg)] bg-card border border-border space-y-1 shadow-sm">
            <span className="text-[11px] font-mono font-bold text-muted-foreground uppercase">Laba Kotor</span>
            <p className="text-2xl font-black text-primary font-mono">
              Rp {reports.summary.grossProfit.toLocaleString('id-ID')}
            </p>
          </div>

          <div className="p-5 rounded-[var(--radius-lg)] bg-card border border-border space-y-1 shadow-sm">
            <span className="text-[11px] font-mono font-bold text-muted-foreground uppercase">Total Diskon Diberikan</span>
            <p className="text-2xl font-black text-sky-400 font-mono">
              Rp {reports.summary.totalDiscounts.toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        {/* Tab Switcher: Finance Transactions vs Unpaid Debts */}
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <button
            onClick={() => setActiveTab('finance')}
            className={`px-4 py-2 rounded-[var(--radius-lg)] text-xs font-bold transition ${
              activeTab === 'finance'
                ? 'bg-primary text-primary-foreground font-mono'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            Rincian Seluruh Transaksi ({reports.transactions.length})
          </button>

          <button
            onClick={() => setActiveTab('debts')}
            className={`px-4 py-2 rounded-[var(--radius-lg)] text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'debts'
                ? 'bg-destructive text-foreground font-mono'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <span>Daftar Tunggakan / Utang</span>
            <span className="px-1.5 py-0.5 rounded-[var(--radius-lg)] bg-destructive text-destructive text-[10px] font-bold">
              {debts.filter((d) => d.status === 'UNPAID').length}
            </span>
          </button>
        </div>

        {/* Finance Transactions Table */}
        {activeTab === 'finance' && (
          <div className="space-y-6">
            {/* Category Breakdown */}
            <div className="rounded-[var(--radius-lg)] border border-border bg-card p-5">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 font-mono">
                Ringkasan Berdasarkan Kategori:
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {Object.entries(reports.categoryBreakdown).map(([cat, val]) => (
                  <div key={cat} className="p-3 rounded-[var(--radius-lg)] bg-background border border-border/80">
                    <span className="font-bold text-muted-foreground font-mono">{cat}</span>
                    <div className="mt-1 font-mono text-[11px] space-y-0.5">
                      {val.income > 0 && <p className="text-success">+Rp {val.income.toLocaleString('id-ID')}</p>}
                      {val.expense > 0 && <p className="text-destructive">-Rp {val.expense.toLocaleString('id-ID')}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Detailed Transactions Table */}
            <div className="rounded-[var(--radius-lg)] border border-border bg-card overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-background/80 border-b border-border text-muted-foreground font-mono uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="p-4">Tanggal</th>
                      <th className="p-4">Kategori & Keterangan</th>
                      <th className="p-4">Pelanggan</th>
                      <th className="p-4">Metode</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Nominal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/80 font-sans">
                    {reports.transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-muted/30 transition">
                        <td className="p-4 font-mono text-muted-foreground text-[11px]">
                          {format(new Date(tx.createdAt), 'dd MMM yyyy, HH:mm')}
                        </td>
                        <td className="p-4">
                          <p className="font-bold text-foreground font-mono">{tx.category}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">{tx.note || '-'}</p>
                        </td>
                        <td className="p-4 font-mono text-muted-foreground">
                          {tx.userName || 'Pengunjung Umum'}
                        </td>
                        <td className="p-4 font-mono text-muted-foreground">
                          {tx.paymentMethod}
                        </td>
                        <td className="p-4 font-mono">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              tx.paymentStatus === 'PAID'
                                ? 'bg-success/20 text-success'
                                : 'bg-destructive/20 text-destructive'
                            }`}
                          >
                            {tx.paymentStatus}
                          </span>
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-sm">
                          <span className={tx.type === 'INCOME' ? 'text-success' : 'text-destructive'}>
                            {tx.type === 'INCOME' ? '+' : '-'}Rp {tx.total.toLocaleString('id-ID')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Debts Table */}
        {activeTab === 'debts' && (
          <div className="rounded-[var(--radius-lg)] border border-border bg-card overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-background/80 border-b border-border text-muted-foreground font-mono uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-4">Tanggal</th>
                    <th className="p-4">Member</th>
                    <th className="p-4">Catatan Tunggakan</th>
                    <th className="p-4">Nominal Utang</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/80 font-sans">
                  {debts.map((d) => (
                    <tr key={d.id} className="hover:bg-muted/30 transition">
                      <td className="p-4 font-mono text-muted-foreground text-[11px]">
                        {format(new Date(d.createdAt), 'dd MMM yyyy, HH:mm')}
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-foreground">{d.userName}</p>
                        <p className="text-[11px] text-muted-foreground font-mono">{d.userPhone}</p>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {d.note || '-'}
                      </td>
                      <td className="p-4 font-mono font-bold text-primary text-sm">
                        Rp {d.amountDue.toLocaleString('id-ID')}
                      </td>
                      <td className="p-4 font-mono">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            d.status === 'PAID'
                              ? 'bg-success/20 text-success'
                              : 'bg-destructive/20 text-destructive'
                          }`}
                        >
                          {d.status === 'PAID' ? 'LUNAS' : 'BELUM LUNAS'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {d.status === 'UNPAID' ? (
                          <button
                            onClick={() => handleMarkDebtPaid(d.id)}
                            className="px-3 py-1.5 rounded-[var(--radius-lg)] bg-success hover:bg-success text-primary-foreground font-bold text-xs transition"
                          >
                            Tandai Lunas
                          </button>
                        ) : (
                          <span className="text-[10px] text-muted-foreground">Selesai</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {debts.length === 0 && (
              <div className="text-center py-12 text-muted-foreground text-xs">
                Tidak ada data tunggakan.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
