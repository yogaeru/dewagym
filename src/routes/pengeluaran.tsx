import { createFileRoute } from '@tanstack/react-router';
import React, { useState } from 'react'
import { getExpensesFn, createExpenseFn } from '~/server/staff';
import { StaffNav } from '~/components/StaffNav';
import { TrendingDown, CheckCircle, AlertTriangle} from 'lucide-react';
import { format } from 'date-fns';

export const Route = createFileRoute('/pengeluaran')({
  loader: async () => {
    return await getExpensesFn()
  },
  component: PengeluaranComponent,
})

const CATEGORIES = [
  'LISTRIK',
  'MAINTENANCE',
  'GAJI',
  'SUPLEMEN',
  'KEBERSIHAN',
  'SEWA_TEMPAT',
  'LAINNYA',
]

function PengeluaranComponent() {
  const initialExpenses = Route.useLoaderData()
  const [expenses, setExpenses] = useState(initialExpenses)
  const [category, setCategory] = useState('LISTRIK')
  const [amount, setAmount] = useState<number | ''>('')
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER' | 'QRIS'>('CASH')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleRefresh = async () => {
    const list = await getExpensesFn()
    setExpenses(list)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || Number(amount) <= 0) return

    setLoading(true)
    setMsg(null)

    try {
      const res = await createExpenseFn({
        data: {
          category,
          amount: Number(amount),
          paymentMethod,
          note: note.trim() || undefined,
        },
      })

      if (res.success) {
        setMsg({ type: 'success', text: res.message || 'Pengeluaran berhasil dicatat!' })
        setAmount('')
        setNote('')
        handleRefresh()
      } else {
        setMsg({ type: 'error', text: res.error || 'Gagal menyimpan pengeluaran.' })
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Terjadi kesalahan sistem.' })
    } finally {
      setLoading(false)
    }
  }

  const totalExpenseSum = expenses.reduce((sum, e) => sum + e.total, 0)

  return (
    <div className="flex-1 flex flex-col w-full">
      <StaffNav activeTab="pengeluaran" />

      <div className="py-8 md:py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div>
          <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
            Buku Kas Operasional
          </span>
          <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
            Pencatatan Pengeluaran Harian
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Catat biaya listrik PLN, pemeliharaan alat gym, gaji staf, atau restock suplemen.
          </p>
        </div>

        {msg && (
          <div
            className={`p-4 rounded-[var(--radius-lg)] text-xs flex items-center gap-2 ${
              msg.type === 'success'
                ? 'bg-success/10 border border-success/30 text-success'
                : 'bg-destructive/10 border border-destructive/30 text-destructive'
            }`}
          >
            {msg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
            <span>{msg.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Quick Expense Form */}
          <div className="lg:col-span-5 rounded-[var(--radius-lg)] border border-border bg-card p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <TrendingDown className="w-5 h-5 text-destructive" />
              <h3 className="text-sm font-bold text-foreground font-mono uppercase">
                + Catat Pengeluaran Baru
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                  Kategori Pengeluaran *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs focus:border-primary outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                  Jumlah Nominal (Rp) *
                </label>
                <input
                  type="number"
                  required
                  min={1000}
                  step={1000}
                  placeholder="Contoh: 150000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border text-primary text-sm font-mono focus:border-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                  Metode Bayar
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs focus:border-primary outline-none"
                >
                  <option value="CASH">Tunai (Kas Kasir)</option>
                  <option value="TRANSFER">Transfer Bank</option>
                  <option value="QRIS">QRIS</option>
                </select>
              </div>

              <div>
                <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                  Keterangan / Catatan
                </label>
                <textarea
                  rows={2}
                  placeholder="Contoh: Beli oli pelumas kabel katrol mesin smith"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs focus:border-primary outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-[var(--radius-lg)] bg-destructive hover:bg-destructive text-foreground font-bold text-xs shadow-sm transition disabled:opacity-50"
              >
                {loading ? 'Menyimpan...' : 'Simpan Pengeluaran'}
              </button>
            </form>
          </div>

          {/* Expenses History List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider font-mono">
                Riwayat Pengeluaran ({expenses.length})
              </span>
              <span className="text-xs text-destructive font-mono font-bold">
                Total: Rp {totalExpenseSum.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-border bg-card overflow-hidden divide-y divide-border">
              {expenses.map((e) => (
                <div key={e.id} className="p-4 flex items-center justify-between text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-destructive/20 text-destructive font-bold font-mono text-[10px]">
                        {e.category}
                      </span>
                      <span className="text-muted-foreground text-[11px] font-mono">({e.paymentMethod})</span>
                    </div>
                    <p className="text-foreground mt-1">{e.note || 'Pengeluaran operasional'}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {format(new Date(e.createdAt), 'dd MMM yyyy, HH:mm')} WIB
                    </p>
                  </div>

                  <span className="text-sm font-black text-destructive font-mono shrink-0">
                    -Rp {e.total.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}

              {expenses.length === 0 && (
                <div className="text-center py-12 text-muted-foreground text-xs">
                  Belum ada catatan pengeluaran.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
