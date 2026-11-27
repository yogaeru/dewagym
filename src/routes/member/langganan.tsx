import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import React, { useState } from 'react'
import { getAvailablePackagesForMemberFn, memberSelfSubscribeFn } from '~/server/member';
import { MemberNav } from '~/components/MemberNav';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  QrCode,
  Building,
  Check,
  Copy,
  ArrowRight,
  ShieldCheck,
  Award} from 'lucide-react';
import confetti from 'canvas-confetti'

export const Route = createFileRoute('/member/langganan')({
  loader: async () => {
    return await getAvailablePackagesForMemberFn()
  },
  component: MemberSubscriptionComponent,
})

function MemberSubscriptionComponent() {
  const data = Route.useLoaderData()
  const router = useRouter()
  const { packages, currentMembership, status } = data

  const [selectedPkgId, setSelectedPkgId] = useState<number>(packages[0]?.id || 1)
  const [paymentMethod, setPaymentMethod] = useState<'TRANSFER' | 'QRIS' | 'CASH'>('TRANSFER')
  const [note, setNote] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copiedBank, setCopiedBank] = useState<string | null>(null)
  const [successData, setSuccessData] = useState<{
    orderCode: string
    newEndDate: string
    packageName: string
  } | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const selectedPackage = packages.find((p) => p.id === selectedPkgId) || packages[0]

  const handleCopy = (text: string, bank: string) => {
    navigator.clipboard.writeText(text)
    setCopiedBank(bank)
    setTimeout(() => setCopiedBank(null), 2000)
  }

  const handleSubscribe = async () => {
    if (!selectedPackage) return
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const res = await memberSelfSubscribeFn({
        data: {
          packageId: selectedPackage.id,
          paymentMethod,
          note: note.trim() || undefined,
        },
      })

      if (res.success && res.orderCode && res.newEndDate) {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        })
        setSuccessData({
          orderCode: res.orderCode,
          newEndDate: res.newEndDate,
          packageName: selectedPackage.name,
        })
        router.invalidate()
      } else {
        setErrorMessage(res.error || 'Gagal memproses langganan. Silakan coba lagi.')
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan sistem')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col w-full">
      <MemberNav activeTab="langganan" />

      <div className="py-8 md:py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 text-primary text-xs font-mono font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Fitur Baru: Langganan & Perpanjang Mandiri</span>
            </div>
            <h1 className="text-3xl font-black text-foreground font-mono uppercase tracking-tight">
              Langganan Paket Mandiri
            </h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
              Perpanjang atau aktifkan keanggotaan gym Anda kapan saja tanpa antri di kasir. Pilih paket, bayar via QRIS/Transfer Bank atau tunai saat datang ke gym.
            </p>
          </div>
        </div>

        {/* Status Notice Banner */}
        <div
          className={`p-5 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            status.status === 'ACTIVE'
              ? 'bg-success/20 border-success/30 text-success-foreground'
              : status.status === 'EXPIRING'
              ? 'bg-warning/20 border-primary/30 text-warning-foreground'
              : 'bg-destructive/20 border-destructive/30 text-destructive'
          }`}
        >
          <div className="flex items-start gap-3.5">
            {status.status === 'ACTIVE' ? (
              <CheckCircle2 className="w-6 h-6 text-success shrink-0 mt-0.5" />
            ) : status.status === 'EXPIRING' ? (
              <AlertTriangle className="w-6 h-6 text-primary shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-destructive shrink-0 mt-0.5" />
            )}
            <div>
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider">
                <span>Status Saat Ini: {status.label}</span>
                {status.status === 'EXPIRING' && (
                  <span className="px-2 py-0.5 bg-primary/30 text-primary text-[10px]">
                    Sisa {status.daysRemaining} Hari
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                {currentMembership ? (
                  <>
                    Paket aktif:{' '}
                    <strong className="text-foreground">{currentMembership.packageName}</strong> s/d{' '}
                    <strong className="text-foreground">{currentMembership.endDate}</strong>.{' '}
                    {status.status === 'ACTIVE'
                      ? 'Jika diperpanjang sekarang, masa aktif baru otomatis disambung dari tanggal akhir paket lama tanpa memotong sisa hari!'
                      : 'Segera perpanjang agar rutinitas latihan Anda tidak terputus.'}
                  </>
                ) : (
                  'Anda belum memiliki paket aktif. Pilih paket di bawah untuk mengaktifkan keanggotaan Dewa Gym.'
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Error Notice */}
        {errorMessage && (
          <div className="p-4 bg-destructive/40 border border-destructive text-destructive text-xs flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 text-destructive" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Package Selection (8 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-foreground font-mono uppercase flex items-center gap-2">
              <span className="w-6 h-6 bg-primary text-primary-foreground flex items-center justify-center text-xs font-black">
                1
              </span>
              Pilih Paket Membership
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {packages.map((pkg) => {
                const isSelected = selectedPkgId === pkg.id
                const hasDiscount = pkg.discount > 0

                return (
                  <div
                    key={pkg.id}
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`cursor-pointer p-5 border transition flex flex-col justify-between relative overflow-hidden ${
                      isSelected
                        ? 'bg-primary/10 border-primary shadow-sm shadow-primary ring-1 ring-primary'
                        : 'bg-card border-border hover:border-border'
                    }`}
                  >
                    {hasDiscount && (
                      <span className="absolute top-3 right-3 px-2 py-0.5 bg-destructive/20 text-destructive text-[10px] font-mono font-bold border border-destructive/30">
                        Hemat Rp {pkg.discount.toLocaleString('id-ID')}
                      </span>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
                          {pkg.durationDays} Hari
                        </span>
                        {isSelected && (
                          <div className="w-5 h-5 bg-primary flex items-center justify-center text-primary-foreground">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      <h3 className="text-xl font-black text-foreground font-mono tracking-tight">
                        {pkg.name}
                      </h3>

                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                        {pkg.description || 'Akses penuh ke seluruh fasilitas gym Dewa Gym'}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-border">
                      {hasDiscount && (
                        <div className="text-xs text-muted-foreground line-through font-mono">
                          Rp {pkg.price.toLocaleString('id-ID')}
                        </div>
                      )}
                      <div className="text-2xl font-black text-primary font-mono">
                        Rp {pkg.finalPrice.toLocaleString('id-ID')}
                      </div>
                      {pkg.appliedPromoTitle && (
                        <p className="text-[10px] text-primary font-medium mt-1">
                          Promo: {pkg.appliedPromoTitle}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Benefit Preview */}
            <div className="p-4 bg-card/60 border border-border text-xs text-muted-foreground flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-primary shrink-0" />
                <span>Ingin membandingkan keuntungan seluruh paket?</span>
              </div>
              <Link
                to="/member/benefit"
                className="text-primary hover:text-primary font-bold underline shrink-0"
              >
                Cek Benefit Member →
              </Link>
            </div>
          </div>

          {/* Payment Method & Checkout Summary (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-card border border-border space-y-6">
              <h2 className="text-lg font-bold text-foreground font-mono uppercase flex items-center gap-2">
                <span className="w-6 h-6 bg-primary text-primary-foreground flex items-center justify-center text-xs font-black">
                  2
                </span>
                Metode Pembayaran
              </h2>

              <div className="space-y-3">
                {/* Transfer Bank */}
                <div
                  onClick={() => setPaymentMethod('TRANSFER')}
                  className={`p-3.5 border cursor-pointer transition flex items-center justify-between ${
                    paymentMethod === 'TRANSFER'
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-background/60 border-border text-muted-foreground hover:border-border'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Building className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-sm font-bold">Transfer Bank (BCA / Mandiri)</div>
                      <div className="text-[11px] text-muted-foreground">Verifikasi instan via m-banking</div>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'TRANSFER'}
                    onChange={() => setPaymentMethod('TRANSFER')}
                    className="accent-amber-500 w-4 h-4"
                  />
                </div>

                {/* QRIS */}
                <div
                  onClick={() => setPaymentMethod('QRIS')}
                  className={`p-3.5 border cursor-pointer transition flex items-center justify-between ${
                    paymentMethod === 'QRIS'
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-background/60 border-border text-muted-foreground hover:border-border'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <QrCode className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-sm font-bold">QRIS All Payment</div>
                      <div className="text-[11px] text-muted-foreground">GoPay, OVO, Dana, ShopeePay, BCA</div>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'QRIS'}
                    onChange={() => setPaymentMethod('QRIS')}
                    className="accent-amber-500 w-4 h-4"
                  />
                </div>

                {/* Bayar di Kasir */}
                <div
                  onClick={() => setPaymentMethod('CASH')}
                  className={`p-3.5 border cursor-pointer transition flex items-center justify-between ${
                    paymentMethod === 'CASH'
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-background/60 border-border text-muted-foreground hover:border-border'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-sm font-bold">Bayar di Kasir Saat Latihan</div>
                      <div className="text-[11px] text-muted-foreground">Reservasi mandiri, bayar tunai / debit di resepsionis</div>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'CASH'}
                    onChange={() => setPaymentMethod('CASH')}
                    className="accent-amber-500 w-4 h-4"
                  />
                </div>
              </div>

              {/* Payment Details Drawer */}
              {paymentMethod === 'TRANSFER' && (
                <div className="p-4 bg-background border border-border space-y-3 text-xs">
                  <div className="text-muted-foreground font-mono font-bold uppercase text-[10px]">
                    Rekening Pembayaran Resmi Dewa Gym:
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-card border border-border">
                    <div>
                      <span className="font-bold text-foreground">Bank Central Asia (BCA)</span>
                      <div className="font-mono text-primary font-bold text-sm">882-019-4821</div>
                      <span className="text-[10px] text-muted-foreground">a.n Dewa Gym Official</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('8820194821', 'BCA')}
                      className="px-2.5 py-1.5 bg-muted hover:bg-border text-foreground text-xs flex items-center gap-1 transition"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedBank === 'BCA' ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-card border border-border">
                    <div>
                      <span className="font-bold text-foreground">Bank Mandiri</span>
                      <div className="font-mono text-primary font-bold text-sm">137-00-1928-1112</div>
                      <span className="text-[10px] text-muted-foreground">a.n Dewa Gym Official</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('1370019281112', 'MANDIRI')}
                      className="px-2.5 py-1.5 bg-muted hover:bg-border text-foreground text-xs flex items-center gap-1 transition"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedBank === 'MANDIRI' ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>
                </div>
              )}

              {paymentMethod === 'QRIS' && (
                <div className="p-4 bg-background border border-border text-center space-y-2">
                  <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider block">
                    Scan Kode QRIS Dewa Gym
                  </span>
                  <div className="w-40 h-40 mx-auto bg-foreground p-2 flex items-center justify-center">
                    <QrCode className="w-36 h-36 text-primary-foreground" />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Scan menggunakan aplikasi e-wallet atau mobile banking favorit Anda.
                  </p>
                </div>
              )}

              {/* Note input */}
              <div>
                <label className="block text-xs font-mono font-bold text-muted-foreground uppercase mb-1">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: Perpanjang bulan ini, sudah transfer"
                  className="w-full px-3.5 py-2.5 bg-background border border-border text-foreground text-xs focus:border-primary focus:outline-none"
                />
              </div>

              {/* Order Summary & Submit Button */}
              <div className="pt-4 border-t border-border space-y-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Paket Dipilih</span>
                  <span className="font-bold text-foreground">{selectedPackage?.name}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Durasi Keanggotaan</span>
                  <span className="font-bold text-foreground">{selectedPackage?.durationDays} Hari</span>
                </div>
                {selectedPackage?.discount > 0 && (
                  <div className="flex items-center justify-between text-xs text-destructive">
                    <span>Diskon Promo</span>
                    <span className="font-bold">
                      -Rp {selectedPackage.discount.toLocaleString('id-ID')}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm font-bold text-foreground pt-2 border-t border-border/60 font-mono">
                  <span>Total Tagihan</span>
                  <span className="text-xl text-primary font-black">
                    Rp {selectedPackage?.finalPrice.toLocaleString('id-ID')}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleSubscribe}
                  className="w-full mt-4 py-3.5 bg-primary hover:bg-primary text-primary-foreground font-black text-sm uppercase tracking-wider font-mono shadow-sm shadow-primary transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed hover:scale-[1.02]"
                >
                  {isLoading ? (
                    <span>Memproses...</span>
                  ) : (
                    <>
                      <span>Konfirmasi Langganan Sekarang</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-[10px] text-center text-muted-foreground flex items-center justify-center gap-1 mt-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                  <span>Transaksi aman & langsung tercatat otomatis di sistem Dewa Gym</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {successData && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-primary/40 p-6 sm:p-8 max-w-md w-full shadow-sm text-center space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-primary/20 border border-primary/30 text-primary flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-mono font-bold text-primary uppercase tracking-widest">
                Berhasil Berlangganan
              </span>
              <h3 className="text-2xl font-black text-foreground font-mono mt-1">
                Keanggotaan Aktif!
              </h3>
              <p className="text-xs text-muted-foreground mt-2">
                Terima kasih, paket <strong className="text-foreground">{successData.packageName}</strong> Anda telah berhasil diaktifkan.
              </p>
            </div>

            <div className="p-4 bg-background border border-border text-left space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Kode Transaksi:</span>
                <span className="font-bold text-primary">{successData.orderCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Masa Aktif Baru:</span>
                <span className="font-bold text-success">{successData.newEndDate}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <Link
                to="/member"
                className="w-full py-3 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider block transition"
              >
                Kembali ke Dashboard Member
              </Link>
              <Link
                to="/member/benefit"
                className="w-full py-3 bg-muted hover:bg-border text-foreground font-bold text-xs uppercase tracking-wider block transition"
              >
                Lihat Benefit Keanggotaan Saya
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
