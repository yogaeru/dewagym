import { createFileRoute, useRouter } from '@tanstack/react-router';
import React, { useState } from 'react'
import {
  getMemberStoreCatalogFn,
  getMemberPickupOrdersFn,
  createMemberPickupOrderFn} from '~/server/member';
import { MemberNav } from '~/components/MemberNav';
import {
  ShoppingBag,
  Plus,
  Minus,
  ShoppingCart,
  Trash2,
  CreditCard,
  QrCode,
  Building,
  CheckCircle2,
  AlertTriangle,
  X,
  ArrowRight,
  Package,
  Clock,
  Copy,
  Eye} from 'lucide-react';
import confetti from 'canvas-confetti'

type CartItem = {
  productId: number
  productName: string
  unitPrice: number
  qty: number
}

export const Route = createFileRoute('/member/layanan')({
  loader: async () => {
    const [catalog, orders] = await Promise.all([
      getMemberStoreCatalogFn(),
      getMemberPickupOrdersFn(),
    ])
    return { catalog, orders }
  },
  component: MemberServiceComponent,
})

function MemberServiceComponent() {
  const data = Route.useLoaderData()
  const router = useRouter()
  const { catalog, orders } = data

  const [activeTab, setActiveTab] = useState<'store' | 'orders'>('store')
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCartDrawer, setShowCartDrawer] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER' | 'QRIS'>('CASH')
  const [isLoading, setIsLoading] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [successData, setSuccessData] = useState<{
    orderCode: string
    total: number
  } | null>(null)
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const addToCart = (product: { id: number; name: string; price: number }) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === product.id)
      if (existing) {
        return prev.map((c) =>
          c.productId === product.id ? { ...c, qty: c.qty + 1 } : c
        )
      }
      return [...prev, { productId: product.id, productName: product.name, unitPrice: product.price, qty: 1 }]
    })
  }

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId))
  }

  const updateQty = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.productId === productId ? { ...c, qty: Math.max(0, c.qty + delta) } : c
        )
        .filter((c) => c.qty > 0)
    )
  }

  const cartTotal = cart.reduce((sum, c) => sum + c.unitPrice * c.qty, 0)
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0)

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedCode(text)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const handleCheckout = async () => {
    if (cart.length === 0) return
    setIsLoading(true)
    setErrorMsg(null)

    try {
      const res = await createMemberPickupOrderFn({
        data: {
          paymentMethod,
          items: cart,
        },
      })

      if (res.success && res.orderCode) {
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } })
        setSuccessData({ orderCode: res.orderCode, total: res.total })
        setCart([])
        setShowCartDrawer(false)
        router.invalidate()
      } else {
        setErrorMsg(res.error || 'Gagal membuat pesanan')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan')
    } finally {
      setIsLoading(false)
    }
  }

  const pendingOrders = orders.filter((o) => o.pickupStatus === 'READY')
  const completedOrders = orders.filter((o) => o.pickupStatus === 'PICKED_UP')

  return (
    <div className="flex-1 flex flex-col w-full">
      <MemberNav activeTab="layanan" />

      <div className="py-8 md:py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        {/* Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-success/10 border border-success/20 text-success text-xs font-mono font-bold mb-2">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Beli Online, Ambil di Kasir</span>
            </div>
            <h1 className="text-3xl font-black text-foreground font-mono uppercase tracking-tight">
              Layanan & Produk Gym
            </h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
              Pesan suplemen, sewa loker, beli minuman dan lainnya secara online. Ambil pesanan Anda dengan menunjukkan kode pickup ke staf kasir.
            </p>
          </div>

          {/* Cart Float Button */}
          <button
            type="button"
            onClick={() => setShowCartDrawer(true)}
            className="relative px-5 py-3 bg-primary hover:bg-primary text-primary-foreground font-bold text-sm flex items-center gap-2 transition shrink-0"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Keranjang</span>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-foreground text-[10px] font-bold flex items-center justify-center ring-2 ring-background">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 bg-card p-1 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('store')}
            className={`px-4 py-2 text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'store'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Katalog Produk</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'orders'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Pesanan Saya</span>
            {pendingOrders.length > 0 && (
              <span className="w-5 h-5 bg-primary/20 text-primary text-[10px] font-bold flex items-center justify-center">
                {pendingOrders.length}
              </span>
            )}
          </button>
        </div>

        {/* Error */}
        {errorMsg && (
          <div className="p-4 bg-destructive/40 border border-destructive text-destructive text-xs flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 text-destructive" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tab: Store Catalog */}
        {activeTab === 'store' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {catalog.map((product) => {
              const inCart = cart.find((c) => c.productId === product.id)

              return (
                <div
                  key={product.id}
                  className="bg-card border border-border p-4 flex flex-col justify-between hover:border-primary/30 transition group"
                >
                  <div>
                    {/* Product Placeholder Icon */}
                    <div className="w-full h-24 bg-muted/60 border border-border/50 flex items-center justify-center mb-3 group-hover:bg-primary/5 transition">
                      <ShoppingBag className="w-8 h-8 text-muted-foreground group-hover:text-primary transition" />
                    </div>

                    <h3 className="text-sm font-bold text-foreground truncate">{product.name}</h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
                      {product.category || 'Produk Gym'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/80 flex items-center justify-between">
                    <span className="text-base font-black text-primary font-mono">
                      Rp {product.price.toLocaleString('id-ID')}
                    </span>

                    {inCart ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, -1)}
                          className="w-7 h-7 bg-muted text-foreground hover:bg-destructive/20 hover:text-destructive flex items-center justify-center transition"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold text-foreground w-5 text-center font-mono">
                          {inCart.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, 1)}
                          className="w-7 h-7 bg-primary/20 text-primary hover:bg-primary/40 flex items-center justify-center transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({ id: product.id, name: product.name, price: product.price })
                        }
                        className="px-3 py-1.5 bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 text-xs font-bold transition flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah</span>
                      </button>
                    )}
                  </div>
                </div>
              )
            })}

            {catalog.length === 0 && (
              <div className="col-span-full text-center py-12 text-muted-foreground text-sm">
                Belum ada produk yang tersedia saat ini.
              </div>
            )}
          </div>
        )}

        {/* Tab: Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* Pending Orders */}
            {pendingOrders.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-primary font-mono uppercase flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Siap Diambil ({pendingOrders.length})
                </h3>
                {pendingOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    isExpanded={expandedOrder === order.id}
                    onToggle={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                    onCopy={handleCopy}
                    copiedCode={copiedCode}
                    isPending
                  />
                ))}
              </div>
            )}

            {/* Completed Orders */}
            {completedOrders.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-muted-foreground font-mono uppercase flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  Sudah Diambil ({completedOrders.length})
                </h3>
                {completedOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    isExpanded={expandedOrder === order.id}
                    onToggle={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                    onCopy={handleCopy}
                    copiedCode={copiedCode}
                    isPending={false}
                  />
                ))}
              </div>
            )}

            {orders.length === 0 && (
              <div className="text-center py-16 text-muted-foreground space-y-4">
                <ShoppingBag className="w-12 h-12 mx-auto text-muted-foreground" />
                <div>
                  <p className="font-bold text-muted-foreground">Belum ada pesanan</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Mulai pesan suplemen, sewa loker, atau beli minuman dari katalog produk.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('store')}
                  className="px-5 py-2.5 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs transition"
                >
                  Lihat Katalog Produk
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Cart Drawer Overlay */}
      {showCartDrawer && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-card border-l border-border h-full flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="p-5 border-b border-border flex items-center justify-between shrink-0">
              <h3 className="text-lg font-black text-foreground font-mono flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-primary" />
                Keranjang ({cartCount})
              </h3>
              <button
                type="button"
                onClick={() => setShowCartDrawer(false)}
                className="w-8 h-8 bg-muted hover:bg-border text-muted-foreground flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground text-sm">
                  Keranjang masih kosong. Tambahkan produk dari katalog.
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.productId}
                    className="p-3.5 bg-background border border-border flex items-center justify-between"
                  >
                    <div className="flex-1 min-w-0 mr-3">
                      <h4 className="text-sm font-bold text-foreground truncate">
                        {item.productName}
                      </h4>
                      <span className="text-xs font-mono text-primary font-bold">
                        Rp {item.unitPrice.toLocaleString('id-ID')} × {item.qty}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, -1)}
                        className="w-7 h-7 bg-muted hover:bg-destructive/20 text-muted-foreground hover:text-destructive flex items-center justify-center transition"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-foreground font-mono">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, 1)}
                        className="w-7 h-7 bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary flex items-center justify-center transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="w-7 h-7 bg-muted hover:bg-destructive/20 text-muted-foreground hover:text-destructive flex items-center justify-center transition ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Payment & Checkout */}
            {cart.length > 0 && (
              <div className="p-5 border-t border-border space-y-4 shrink-0">
                <div className="text-xs font-mono font-bold text-muted-foreground uppercase mb-2">
                  Metode Pembayaran
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'CASH' as const, label: 'Tunai', icon: CreditCard },
                    { key: 'TRANSFER' as const, label: 'Transfer', icon: Building },
                    { key: 'QRIS' as const, label: 'QRIS', icon: QrCode },
                  ].map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPaymentMethod(key)}
                      className={`p-2.5 border text-xs font-bold flex flex-col items-center gap-1 transition ${
                        paymentMethod === key
                          ? 'bg-primary/10 border-primary text-primary'
                          : 'bg-background border-border text-muted-foreground hover:border-border'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>

                <div className="pt-3 border-t border-border">
                  <div className="flex items-center justify-between text-sm font-mono font-bold">
                    <span className="text-muted-foreground">Total</span>
                    <span className="text-xl text-primary font-black">
                      Rp {cartTotal.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleCheckout}
                  className="w-full py-3.5 bg-primary hover:bg-primary text-primary-foreground font-black text-sm uppercase tracking-wider font-mono shadow-sm shadow-primary transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <span>Memproses...</span>
                  ) : (
                    <>
                      <span>Pesan & Dapatkan Kode Pickup</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-[10px] text-center text-muted-foreground">
                  Setelah checkout, tunjukkan kode PKP ke staf kasir untuk mengambil pesanan.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Success Modal */}
      {successData && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-primary/40 p-6 sm:p-8 max-w-md w-full shadow-sm text-center space-y-5">
            <div className="w-16 h-16 bg-success/20 border border-success/30 text-success flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-mono font-bold text-success uppercase tracking-widest">
                Pesanan Berhasil Dibuat
              </span>
              <h3 className="text-2xl font-black text-foreground font-mono mt-1">
                Kode Pickup Anda
              </h3>
            </div>

            <div className="p-5 bg-background border border-primary/30 flex items-center justify-center gap-3">
              <span className="text-3xl font-black text-primary font-mono tracking-[0.15em]">
                {successData.orderCode}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(successData.orderCode)}
                className="p-2 bg-muted hover:bg-border text-muted-foreground transition"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Tunjukkan kode di atas ke staf kasir saat mengambil pesanan Anda di meja resepsionis gym. Total: <strong className="text-foreground">Rp {successData.total.toLocaleString('id-ID')}</strong>
            </p>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSuccessData(null)
                  setActiveTab('orders')
                }}
                className="w-full py-3 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider transition"
              >
                Lihat Pesanan Saya
              </button>
              <button
                type="button"
                onClick={() => setSuccessData(null)}
                className="w-full py-3 bg-muted hover:bg-border text-foreground font-bold text-xs uppercase tracking-wider transition"
              >
                Lanjut Belanja
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ====================================================================
   Sub-component: Order Card (reusable for pending / completed)
   ==================================================================== */
function OrderCard({
  order,
  isExpanded,
  onToggle,
  onCopy,
  copiedCode,
  isPending,
}: {
  order: any
  isExpanded: boolean
  onToggle: () => void
  onCopy: (text: string) => void
  copiedCode: string | null
  isPending: boolean
}) {
  const createdDate = new Date(order.createdAt)
  const formattedDate = `${createdDate.getDate().toString().padStart(2, '0')}/${(createdDate.getMonth() + 1).toString().padStart(2, '0')}/${createdDate.getFullYear()}, ${createdDate.getHours().toString().padStart(2, '0')}:${createdDate.getMinutes().toString().padStart(2, '0')}`

  return (
    <div
      className={`border overflow-hidden transition ${
        isPending
          ? 'bg-warning/10 border-primary/30'
          : 'bg-card border-border'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="w-full p-4 flex items-center justify-between text-left"
      >
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div
            className={`w-10 h-10 flex items-center justify-center shrink-0 ${
              isPending
                ? 'bg-primary/20 text-primary'
                : 'bg-success/10 text-success'
            }`}
          >
            {isPending ? <Clock className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-black text-primary font-mono">
                {order.orderCode}
              </span>
              <span
                className={`px-2 py-0.5 text-[10px] font-mono font-bold ${
                  isPending
                    ? 'bg-primary/20 text-primary'
                    : 'bg-success/20 text-success'
                }`}
              >
                {isPending ? 'SIAP DIAMBIL' : 'SUDAH DIAMBIL'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formattedDate} • {order.items?.length || 0} item • Rp{' '}
              {order.total.toLocaleString('id-ID')}
            </p>
          </div>
        </div>
        <Eye className="w-4 h-4 text-muted-foreground shrink-0" />
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-border/60 pt-3">
          {/* QR Code for pickup */}
          {isPending && order.qrDataUrl && (
            <div className="flex flex-col items-center gap-2 py-2">
              <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider">
                Tunjukkan ke Kasir
              </span>
              <img
                src={order.qrDataUrl}
                alt={`QR ${order.orderCode}`}
                className="w-36 h-36 "
              />
              <button
                type="button"
                onClick={() => onCopy(order.orderCode)}
                className="px-3 py-1.5 bg-muted hover:bg-border text-muted-foreground text-xs flex items-center gap-1 transition"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedCode === order.orderCode ? 'Tersalin!' : 'Salin Kode'}</span>
              </button>
            </div>
          )}

          {/* Items List */}
          <div className="space-y-1.5">
            {order.items?.map((item: any, idx: number) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs p-2 bg-background/60"
              >
                <span className="text-muted-foreground">{item.productName} × {item.qty}</span>
                <span className="font-mono font-bold text-foreground">
                  Rp {item.subtotal.toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs font-bold border-t border-border pt-2">
            <span className="text-muted-foreground">Total</span>
            <span className="font-mono text-primary">
              Rp {order.total.toLocaleString('id-ID')}
            </span>
          </div>

          <div className="text-[10px] text-muted-foreground flex items-center gap-2">
            <span>Pembayaran: {order.paymentMethod}</span>
            <span>•</span>
            <span
              className={`font-bold ${
                order.paymentStatus === 'PAID' ? 'text-success' : 'text-primary'
              }`}
            >
              {order.paymentStatus === 'PAID' ? 'Lunas' : 'Bayar di Kasir'}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
