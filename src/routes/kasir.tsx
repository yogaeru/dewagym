import { createFileRoute } from '@tanstack/react-router';
import React, { useState } from 'react'
import { getPosItemsFn, createPosTransactionFn } from '~/server/staff';
import { StaffNav } from '~/components/StaffNav';
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Tag,
  CreditCard,
  Printer,
  CheckCircle2,} from 'lucide-react';
import confetti from 'canvas-confetti'

const initialToday = new Date().toISOString().split('T')[0]
const initialCurrentDay = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'][new Date().getDay()]

function getCurrentDateTime() {
  return new Date()
}

export const Route = createFileRoute('/kasir')({
  loader: async () => {
    return await getPosItemsFn()
  },
  component: KasirComponent,
})

interface CartItem {
  itemType: 'PACKAGE' | 'PRODUCT'
  itemId: number
  itemName: string
  unitPrice: number
  qty: number
}

function KasirComponent() {
  const { packages, products, members, promos } = Route.useLoaderData()

  // Selected Member (null for Umum / non-member)
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER' | 'QRIS'>('CASH')
  const [isDebt, setIsDebt] = useState(false)
  const [note, setNote] = useState('')
  const [processing, setProcessing] = useState(false)

  // Struk / Receipt Modal State
  const [completedTx, setCompletedTx] = useState<{
    id: number
    memberName: string
    items: CartItem[]
    subtotal: number
    discount: number
    total: number
    paymentMethod: string
    isDebt: boolean
    date: string
  } | null>(null)

  // Add Item to Cart
  const addToCart = (type: 'PACKAGE' | 'PRODUCT', id: number, name: string, price: number) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.itemType === type && i.itemId === id)
      if (existing) {
        return prev.map((i) =>
          i.itemType === type && i.itemId === id ? { ...i, qty: i.qty + 1 } : i
        )
      }
      return [...prev, { itemType: type, itemId: id, itemName: name, unitPrice: price, qty: 1 }]
    })
  }

  const updateQty = (index: number, delta: number) => {
    setCart((prev) => {
      const updated = [...prev]
      updated[index].qty += delta
      if (updated[index].qty <= 0) {
        return updated.filter((_, i) => i !== index)
      }
      return updated
    })
  }

  const removeItem = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index))
  }

  // Calculate Subtotal & Best Automatic Promo
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0)

  // Automatic Promo Calculation based on PRD Section 5.4
  let appliedPromo: any | null = null
  let maxDiscount = 0

  const today = initialToday
  const currentDay = initialCurrentDay

  for (const promo of promos) {
    if (promo.status !== 'ACTIVE') continue
    if (promo.startDate && promo.startDate > today) continue
    if (promo.endDate && promo.endDate < today) continue
    if (promo.daysOfWeek) {
      try {
        const days = JSON.parse(promo.daysOfWeek) as string[]
        if (Array.isArray(days) && days.length > 0 && !days.includes(currentDay)) {
          continue
        }
      } catch {}
    }

    // Check discount amount across matching cart items
    let candidateDiscount = 0

    for (const item of cart) {
      if (promo.appliesTo === 'PACKAGE' && item.itemType !== 'PACKAGE') continue
      if (promo.appliesTo === 'PRODUCT' && item.itemType !== 'PRODUCT') continue

      if (promo.discountType === 'PERCENT') {
        candidateDiscount += Math.round((item.unitPrice * item.qty * promo.discountValue) / 100)
      } else if (promo.discountType === 'AMOUNT') {
        candidateDiscount += promo.discountValue
      } else if (promo.discountType === 'FIXED_PRICE') {
        // e.g. Rp 130.000 down to Rp 120.000 for package
        if (item.unitPrice > promo.discountValue) {
          candidateDiscount += (item.unitPrice - promo.discountValue) * item.qty
        }
      }
    }

    if (candidateDiscount > maxDiscount) {
      maxDiscount = candidateDiscount
      appliedPromo = promo
    }
  }

  const discountAmount = Math.min(subtotal, maxDiscount)
  const total = Math.max(0, subtotal - discountAmount)

  // Submit Checkout
  const handleCheckout = async () => {
    if (cart.length === 0) return
    setProcessing(true)

    try {
      const selectedMember = members.find((m) => m.id === selectedUserId)
      const res = await createPosTransactionFn({
        data: {
          userId: selectedUserId,
          paymentMethod,
          isDebt,
          items: cart.map((i) => ({
            ...i,
            subtotal: i.unitPrice * i.qty,
          })),
          promoId: appliedPromo?.id || null,
          discountAmount,
          note: note.trim() || undefined,
        },
      })

      if (res.success && res.transactionId) {
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } })
        setCompletedTx({
          id: res.transactionId,
          memberName: selectedMember ? selectedMember.name : 'Pengunjung Umum',
          items: [...cart],
          subtotal,
          discount: discountAmount,
          total,
          paymentMethod,
          isDebt,
          date: getCurrentDateTime().toLocaleString('id-ID'),
        })
        // Clear cart
        setCart([])
        setNote('')
        setIsDebt(false)
      } else {
        alert(res.error || 'Gagal menyimpan transaksi')
      }
    } catch (err: any) {
      alert(err.message || 'Terjadi kesalahan sistem')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col w-full">
      <StaffNav activeTab="kasir" />

      <div className="py-6 md:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div>
          <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
            Point of Sale (POS)
          </span>
          <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
            Kasir & Transaksi Gym
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Pilih paket keanggotaan, sewa loker, sandal, atau minuman/suplemen. Diskon promo dihitung otomatis.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Item Catalog (Packages & Products) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Packages Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider font-mono">
                Paket Keanggotaan:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {packages.map((pkg) => (
                  <button
                    key={pkg.id}
                    onClick={() => addToCart('PACKAGE', pkg.id, pkg.name, pkg.price)}
                    className="p-4 rounded-[var(--radius-lg)] bg-card border border-border hover:border-primary/60 text-left transition flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-sm font-bold text-foreground group-hover:text-primary transition font-mono">
                          {pkg.name}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold">
                          {pkg.durationDays} hari
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1 line-clamp-1">{pkg.description}</p>
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/80">
                      <span className="text-base font-black text-primary font-mono">
                        Rp {pkg.price.toLocaleString('id-ID')}
                      </span>
                      <span className="p-1 rounded-[var(--radius-lg)] bg-muted group-hover:bg-primary group-hover:text-primary-foreground transition">
                        <Plus className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Products & Services Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider font-mono">
                Layanan & Produk Tambahan (Loker, Sendal, Suplemen):
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {products.map((prod) => (
                  <button
                    key={prod.id}
                    onClick={() => addToCart('PRODUCT', prod.id, prod.name, prod.price)}
                    className="p-3.5 rounded-[var(--radius-lg)] bg-card border border-border hover:border-primary/60 text-left transition flex flex-col justify-between group"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-primary/80 uppercase tracking-wider">
                        {prod.category}
                      </span>
                      <h4 className="text-xs font-bold text-foreground mt-0.5 line-clamp-2">
                        {prod.name}
                      </h4>
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/60">
                      <span className="text-sm font-black text-foreground font-mono">
                        Rp {prod.price.toLocaleString('id-ID')}
                      </span>
                      <span className="p-1 rounded-[var(--radius-lg)] bg-muted group-hover:bg-primary group-hover:text-primary-foreground transition">
                        <Plus className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Cart & Checkout Form */}
          <div className="lg:col-span-5 rounded-[var(--radius-lg)] border border-border bg-card p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-primary" />
                <h3 className="text-base font-bold text-foreground font-mono uppercase">Keranjang Kasir</h3>
              </div>
              <span className="text-xs text-muted-foreground font-mono font-bold">
                {cart.reduce((s, i) => s + i.qty, 0)} Item
              </span>
            </div>

            {/* Select Customer */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 font-mono">
                Pilih Member Pelanggan:
              </label>
              <select
                value={selectedUserId || ''}
                onChange={(e) => setSelectedUserId(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-3 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs focus:border-primary outline-none"
              >
                <option value="">-- Pengunjung Umum (Non-Member) --</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.phone})
                  </option>
                ))}
              </select>
            </div>

            {/* Cart Items List */}
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {cart.map((item, idx) => (
                <div
                  key={`${item.itemType}-${item.itemId}`}
                  className="p-3 rounded-[var(--radius-lg)] bg-background border border-border/80 flex items-center justify-between text-xs"
                >
                  <div className="flex-1 pr-2">
                    <p className="font-bold text-foreground">{item.itemName}</p>
                    <p className="text-[11px] text-primary font-mono">
                      @ Rp {item.unitPrice.toLocaleString('id-ID')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center border border-border rounded-[var(--radius-lg)] overflow-hidden bg-card">
                      <button
                        onClick={() => updateQty(idx, -1)}
                        className="p-1 hover:bg-muted text-muted-foreground"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 font-mono font-bold text-foreground text-xs">{item.qty}</span>
                      <button
                        onClick={() => updateQty(idx, 1)}
                        className="p-1 hover:bg-muted text-muted-foreground"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(idx)}
                      className="p-1 text-muted-foreground hover:text-destructive transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {cart.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-xs">
                  Keranjang masih kosong. Klik paket atau produk di samping untuk menambahkan.
                </div>
              )}
            </div>

            {/* Promo Banner if applied */}
            {appliedPromo && discountAmount > 0 && (
              <div className="p-3 rounded-[var(--radius-lg)] bg-primary/10 border border-primary/30 text-xs text-primary flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-primary shrink-0" />
                  <span className="line-clamp-1">{appliedPromo.title}</span>
                </div>
                <span className="font-mono font-black text-primary shrink-0">
                  -Rp {discountAmount.toLocaleString('id-ID')}
                </span>
              </div>
            )}

            {/* Summary Totals */}
            <div className="pt-3 border-t border-border text-xs space-y-1.5 font-mono">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal:</span>
                <span>Rp {subtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-success">
                <span>Diskon Promo:</span>
                <span>-Rp {discountAmount.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-foreground text-base font-black pt-1 border-t border-border">
                <span>Total Bayar:</span>
                <span className="text-primary">Rp {total.toLocaleString('id-ID')}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider font-mono">
                Metode Pembayaran:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['CASH', 'TRANSFER', 'QRIS'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-2 rounded-[var(--radius-lg)] text-xs font-bold transition border ${
                      paymentMethod === method
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-muted-foreground border-border hover:text-foreground'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {/* Debt / Belum Lunas Option */}
            <div className="p-3 rounded-[var(--radius-lg)] bg-background border border-border flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-bold text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDebt}
                  onChange={(e) => setIsDebt(e.target.checked)}
                  className="rounded accent-amber-500 w-4 h-4"
                />
                <span>Tandai sebagai Tunggakan (Belum Lunas)</span>
              </label>
            </div>

            {/* Note */}
            <div>
              <input
                type="text"
                placeholder="Catatan transaksi (opsional)..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3 py-2 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs focus:border-primary outline-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="button"
              disabled={processing || cart.length === 0}
              onClick={handleCheckout}
              className="w-full py-3.5 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground font-bold text-sm shadow-sm shadow-primary flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              <CreditCard className="w-4 h-4" />
              <span>{processing ? 'Menyimpan Transaksi...' : `Bayar Rp ${total.toLocaleString('id-ID')}`}</span>
            </button>
          </div>
        </div>

        {/* Digital Receipt Modal */}
        {completedTx && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
            <div className="relative w-full max-w-sm rounded-[var(--radius-lg)] bg-card border border-border p-6 shadow-sm space-y-4">
              <div className="text-center space-y-1">
                <div className="w-10 h-10 rounded-[var(--radius-lg)] bg-success/20 text-success flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-foreground font-mono">TRANSAKSI BERHASIL</h3>
                <p className="text-[11px] text-muted-foreground">Dewa Gym Management</p>
                <p className="text-[10px] text-muted-foreground font-mono">No. TRX-{completedTx.id} • {completedTx.date}</p>
              </div>

              <div className="p-4 rounded-[var(--radius-lg)] bg-background border border-border text-xs space-y-2 font-mono">
                <div className="flex justify-between border-b border-border pb-1.5 font-bold">
                  <span className="text-muted-foreground">Pelanggan:</span>
                  <span className="text-foreground">{completedTx.memberName}</span>
                </div>

                <div className="space-y-1 py-1">
                  {completedTx.items.map((i, idx) => (
                    <div key={idx} className="flex justify-between text-muted-foreground">
                      <span>{i.qty}x {i.itemName}</span>
                      <span>Rp {(i.unitPrice * i.qty).toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-2 space-y-1">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal:</span>
                    <span>Rp {completedTx.subtotal.toLocaleString('id-ID')}</span>
                  </div>
                  {completedTx.discount > 0 && (
                    <div className="flex justify-between text-success">
                      <span>Diskon:</span>
                      <span>-Rp {completedTx.discount.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-primary font-black text-sm pt-1 border-t border-border">
                    <span>TOTAL:</span>
                    <span>Rp {completedTx.total.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-muted-foreground pt-1">
                    <span>Metode / Status:</span>
                    <span className="text-foreground">
                      {completedTx.paymentMethod} ({completedTx.isDebt ? 'UTANG' : 'LUNAS'})
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2 rounded-[var(--radius-lg)] bg-muted hover:bg-border text-foreground text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Struk</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCompletedTx(null)}
                  className="flex-1 py-2 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground text-xs font-bold transition"
                >
                  Selesai
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
