import { createFileRoute, Link } from '@tanstack/react-router';
import React, { useState } from 'react'
import { searchMemberCheckinFn, recordManualCheckinFn, adminOverrideCheckinFn } from '~/server/staff';
import { StaffNav } from '~/components/StaffNav';
import {
  UserCheck,
  Search,
  CheckCircle,
  AlertTriangle,
  CreditCard,
  Tag,
  ShieldAlert,
  Clock} from 'lucide-react';
import confetti from 'canvas-confetti'

export const Route = createFileRoute('/checkin')({
  component: CheckinComponent,
})

function CheckinComponent() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [searching, setSearching] = useState(false)
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Admin Override Modal State
  const [overrideModal, setOverrideModal] = useState<{
    userId: number
    userName: string
    reason: string
    chargeDebt: boolean
    debtAmount: number
  } | null>(null)

  const handleSearch = async (q: string) => {
    setSearchQuery(q)
    if (!q.trim()) {
      setSearchResults([])
      return
    }

    setSearching(true)
    try {
      const res = await searchMemberCheckinFn({ data: q.trim() })
      setSearchResults(res || [])
    } catch (err: any) {
      console.error(err)
    } finally {
      setSearching(false)
    }
  }

  const handleCheckin = async (userId: number, userName: string) => {
    setActionMessage(null)
    try {
      const res = await recordManualCheckinFn({ data: { userId } })
      if (res.success) {
        setActionMessage({ type: 'success', text: `Check-in berhasil untuk ${userName}!` })
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } })
        // Refresh search
        handleSearch(searchQuery)
      } else {
        setActionMessage({ type: 'error', text: res.error || 'Check-in ditolak.' })
      }
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Gagal memproses check-in.' })
    }
  }

  const handleAdminOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!overrideModal) return
    setActionMessage(null)

    try {
      const res = await adminOverrideCheckinFn({
        data: {
          userId: overrideModal.userId,
          reason: overrideModal.reason,
          chargeDebt: overrideModal.chargeDebt,
          debtAmount: overrideModal.debtAmount,
        },
      })

      if (res.success) {
        setActionMessage({ type: 'success', text: res.message || 'Izin sementara diberikan!' })
        setOverrideModal(null)
        handleSearch(searchQuery)
      } else {
        setActionMessage({ type: 'error', text: res.error || 'Gagal memberikan izin.' })
      }
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Terjadi kesalahan sistem.' })
    }
  }

  return (
    <div className="flex-1 flex flex-col w-full">
      <StaffNav activeTab="checkin" />

      <div className="py-8 md:py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div>
          <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
            Meja Kasir / Front Desk
          </span>
          <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
            Pencarian & Validasi Check-in Member
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Ketik nama, nomor HP, atau tempelkan scan barcode kartu anggota. Status keaktifan dihitung otomatis dari tanggal kedaluwarsa.
          </p>
        </div>

        {/* Global Action Message */}
        {actionMessage && (
          <div
            className={`p-4 rounded-[var(--radius-lg)] text-xs flex items-center gap-2 shadow-sm ${
              actionMessage.type === 'success'
                ? 'bg-success/10 border border-success/30 text-success'
                : 'bg-destructive/10 border border-destructive/30 text-destructive'
            }`}
          >
            {actionMessage.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
            <span className="font-medium text-sm">{actionMessage.text}</span>
          </div>
        )}

        {/* Giant Search Bar */}
        <div className="relative">
          <Search className="w-6 h-6 text-primary absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            autoFocus
            placeholder="Cari Nama Member, No HP (contoh: 081234...), atau Scan Barcode Kartu..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-13 pr-24 py-4 rounded-[var(--radius-lg)] bg-card border-2 border-border focus:border-primary text-foreground placeholder-slate-500 text-base outline-none shadow-sm transition font-sans"
          />
          {searching && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-primary font-mono animate-pulse">
              Mencari...
            </span>
          )}
        </div>

        {/* Search Results Cards */}
        {searchResults.length > 0 ? (
          <div className="space-y-4">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider font-mono">
              Ditemukan {searchResults.length} Member:
            </span>

            <div className="grid grid-cols-1 gap-4">
              {searchResults.map((item) => {
                const { user, membership, status, applicablePromo, alreadyCheckedInToday, checkedInTime } = item
                const isExpired = status.status === 'EXPIRED' || status.status === 'NONE'

                return (
                  <div
                    key={user.id}
                    className={`rounded-[var(--radius-lg)] border p-5 sm:p-6 transition shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                      status.status === 'ACTIVE'
                        ? 'bg-card/90 border-success/40'
                        : status.status === 'EXPIRING'
                        ? 'bg-card/90 border-primary/50'
                        : 'bg-destructive/20 border-destructive/40'
                    }`}
                  >
                    {/* Left: User & Membership Info */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-[var(--radius-lg)] bg-background border border-border flex items-center justify-center text-primary font-mono font-bold text-lg">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-foreground font-mono">{user.name}</h3>
                            <span className="text-xs text-muted-foreground font-mono">
                              (DGW-{user.id.toString().padStart(4, '0')})
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground font-mono">{user.phone}</p>
                        </div>
                      </div>

                      {/* Big Color-coded Status Badge */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-[var(--radius-lg)] text-xs font-black font-mono tracking-wide border uppercase ${status.badgeColor}`}
                        >
                          ● {status.label}
                        </span>

                        <span className="text-xs text-muted-foreground font-medium">
                          {membership
                            ? `Paket: ${membership.packageName} (Berakhir ${membership.endDate})`
                            : 'Belum terdaftar paket'}
                        </span>
                      </div>

                      {/* Promo entitlement small banner */}
                      {applicablePromo && (
                        <div className="p-2.5 rounded-[var(--radius-lg)] bg-primary/10 border border-primary/30 text-primary text-xs flex items-center gap-2">
                          <Tag className="w-4 h-4 text-primary shrink-0" />
                          <span>
                            Member ini berhak promo hari ini: <strong>{applicablePromo.title}</strong>!
                          </span>
                        </div>
                      )}

                      {alreadyCheckedInToday && (
                        <div className="text-xs text-success flex items-center gap-1.5 font-medium">
                          <Clock className="w-4 h-4" />
                          <span>Sudah tercatat hadir hari ini (pukul {checkedInTime} WIB)</span>
                        </div>
                      )}
                    </div>

                    {/* Right: Action Buttons */}
                    <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0 md:w-56">
                      {!isExpired ? (
                        <button
                          type="button"
                          onClick={() => handleCheckin(user.id, user.name)}
                          className="w-full py-3 rounded-[var(--radius-lg)] bg-success hover:bg-success text-primary-foreground font-bold text-xs flex items-center justify-center gap-2 shadow-sm shadow-success transition"
                        >
                          <UserCheck className="w-4 h-4" />
                          <span>{alreadyCheckedInToday ? 'Catat Kunjungan Ulang' : 'Catat Kunjungan (Hadir)'}</span>
                        </button>
                      ) : (
                        <div className="space-y-2 w-full">
                          <div className="p-2 rounded-[var(--radius-lg)] bg-destructive/10 border border-destructive/20 text-destructive text-[11px] text-center font-bold">
                            ⚠️ Check-in Diblokir: Paket Kedaluwarsa
                          </div>
                          <Link
                            to="/kasir"
                            className="w-full py-2.5 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center gap-1.5 transition text-center"
                          >
                            <CreditCard className="w-4 h-4" />
                            <span>Perpanjang Sekarang</span>
                          </Link>
                          {/* Admin Exception Override */}
                          <button
                            type="button"
                            onClick={() =>
                              setOverrideModal({
                                userId: user.id,
                                userName: user.name,
                                reason: '',
                                chargeDebt: true,
                                debtAmount: 20000,
                              })
                            }
                            className="w-full py-2 rounded-[var(--radius-lg)] bg-muted hover:bg-border text-primary font-semibold text-xs flex items-center justify-center gap-1.5 border border-border transition"
                          >
                            <ShieldAlert className="w-4 h-4" />
                            <span>Beri Izin Sementara (Admin)</span>
                          </button>
                        </div>
                      )}

                      <Link
                        to="/kasir"
                        className="w-full py-2 rounded-[var(--radius-lg)] bg-muted hover:bg-border text-muted-foreground text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                      >
                        <CreditCard className="w-3.5 h-3.5 text-primary" />
                        <span>Buka Kasir / Beli Item</span>
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : searchQuery.trim() && !searching ? (
          <div className="text-center py-12 p-6 rounded-[var(--radius-lg)] bg-card border border-border text-muted-foreground text-xs space-y-3">
            <p>Tidak ada member yang cocok dengan kata kunci "{searchQuery}".</p>
            <Link
              to="/member-list"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius-lg)] bg-primary text-primary-foreground font-bold text-xs"
            >
              <span>+ Daftarkan Sebagai Member Baru</span>
            </Link>
          </div>
        ) : (
          <div className="p-8 rounded-[var(--radius-lg)] bg-card/60 border border-border text-center space-y-2">
            <UserCheck className="w-10 h-10 text-muted-foreground mx-auto" />
            <p className="text-sm font-bold text-muted-foreground">Siap Melakukan Pengecekan</p>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Ketik nama member atau nomor HP di kolom pencarian atas untuk memeriksa masa aktif keanggotaan.
            </p>
          </div>
        )}

        {/* Admin Override Exception Modal */}
        {overrideModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
            <div className="relative w-full max-w-md rounded-[var(--radius-lg)] bg-card border border-border p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <ShieldAlert className="w-6 h-6" />
                <h3 className="text-lg font-bold font-mono">Izin Masuk Sementara (Admin)</h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Member <strong className="text-foreground">{overrideModal.userName}</strong> kedaluwarsa. Admin dapat mengizinkan latihan hari ini dengan alasan tercatat di audit log.
              </p>

              <form onSubmit={handleAdminOverrideSubmit} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1 font-mono">
                    Alasan Izin Masuk Sementara *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Dompet tertinggal, bayar besok lusa"
                    value={overrideModal.reason}
                    onChange={(e) =>
                      setOverrideModal({ ...overrideModal, reason: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs focus:border-primary outline-none"
                  />
                </div>

                <div className="p-3 rounded-[var(--radius-lg)] bg-background border border-border space-y-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={overrideModal.chargeDebt}
                      onChange={(e) =>
                        setOverrideModal({ ...overrideModal, chargeDebt: e.target.checked })
                      }
                      className="rounded accent-amber-500"
                    />
                    <span>Catat sebagai Tunggakan (Utang)</span>
                  </label>

                  {overrideModal.chargeDebt && (
                    <div>
                      <label className="block text-[11px] text-muted-foreground mb-1">Nominal Tunggakan (Rp):</label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={overrideModal.debtAmount}
                        onChange={(e) =>
                          setOverrideModal({ ...overrideModal, debtAmount: Number(e.target.value) })
                        }
                        className="w-full px-3 py-1.5 rounded-[var(--radius-lg)] bg-card border border-border text-xs font-mono text-primary"
                      />
                    </div>
                  )}
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setOverrideModal(null)}
                    className="px-4 py-2 rounded-[var(--radius-lg)] bg-muted text-muted-foreground text-xs font-bold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground text-xs font-bold"
                  >
                    Konfirmasi Izin Masuk
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
