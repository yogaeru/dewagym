import { createFileRoute } from '@tanstack/react-router';
import React, { useState } from 'react'
import { getPromosAdminFn, createPromoAdminFn, togglePromoStatusFn } from '~/server/admin';
import { StaffNav } from '~/components/StaffNav';
import {
  Plus,
  CheckCircle,
  AlertTriangle,
  Eye,} from 'lucide-react';

  const initialPromoStartDate = new Date().toISOString().split('T')[0]

export const Route = createFileRoute('/admin/promo')({
  loader: async () => {
    return await getPromosAdminFn()
  },
  component: AdminPromoComponent,
})

const DAYS = [
  { id: 'MONDAY', label: 'Senin' },
  { id: 'TUESDAY', label: 'Selasa' },
  { id: 'WEDNESDAY', label: 'Rabu' },
  { id: 'THURSDAY', label: 'Kamis' },
  { id: 'FRIDAY', label: 'Jumat' },
  { id: 'SATURDAY', label: 'Sabtu' },
  { id: 'SUNDAY', label: 'Minggu' },
]

function AdminPromoComponent() {
  const { promos: initialPromos, members } = Route.useLoaderData()
  const [promos, setPromos] = useState(initialPromos)
  const [showAddForm, setShowAddForm] = useState(false)

  // Form State
  const [title, setTitle] = useState('')
  const [discountType, setDiscountType] = useState<'PERCENT' | 'AMOUNT' | 'FIXED_PRICE'>('PERCENT')
  const [discountValue, setDiscountValue] = useState<number | ''>(10)
  const [appliesTo, setAppliesTo] = useState<'ALL' | 'PACKAGE' | 'PRODUCT'>('PACKAGE')
  const [target, setTarget] = useState<'ALL' | 'SELECTED'>('ALL')
  const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([])
  const [selectedDays, setSelectedDays] = useState<string[]>([])
  const [startDate, setStartDate] = useState(initialPromoStartDate)
  const [endDate, setEndDate] = useState('')
  const [isPublic, setIsPublic] = useState(true)

  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleRefresh = async () => {
    const res = await getPromosAdminFn()
    setPromos(res.promos)
  }

  const toggleDay = (dayId: string) => {
    setSelectedDays((prev) =>
      prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId]
    )
  }

  const toggleMemberSelection = (id: number) => {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    )
  }

  const handleToggleStatus = async (promoId: number, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    try {
      await togglePromoStatusFn({ data: { promoId, status: newStatus } })
      handleRefresh()
    } catch (e: any) {
      alert(e.message)
    }
  }

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !discountValue) return

    setLoading(true)
    setMsg(null)

    try {
      const res = await createPromoAdminFn({
        data: {
          title: title.trim(),
          discountType,
          discountValue: Number(discountValue),
          appliesTo,
          target,
          daysOfWeek: selectedDays.length > 0 ? selectedDays : null,
          startDate: startDate || null,
          endDate: endDate || null,
          isPublic,
          selectedMemberIds: target === 'SELECTED' ? selectedMemberIds : undefined,
        },
      })

      if (res.success) {
        setMsg({ type: 'success', text: res.message || 'Promo berhasil dibuat!' })
        setShowAddForm(false)
        setTitle('')
        setDiscountValue(10)
        setSelectedDays([])
        setSelectedMemberIds([])
        handleRefresh()
      } else {
        setMsg({ type: 'error', text: res.error || 'Gagal membuat promo.' })
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Terjadi kesalahan.' })
    } finally {
      setLoading(false)
    }
  }

  // Generate dynamic live preview text
  const previewText = `Potongan ${
    discountType === 'PERCENT'
      ? `${discountValue || 0}%`
      : discountType === 'AMOUNT'
      ? `Rp ${(discountValue || 0).toLocaleString('id-ID')}`
      : `Harga Promo Rp ${(discountValue || 0).toLocaleString('id-ID')}`
  } untuk ${
    appliesTo === 'ALL'
      ? 'seluruh item'
      : appliesTo === 'PACKAGE'
      ? 'paket keanggotaan'
      : 'produk kasir'
  }, ${
    selectedDays.length > 0
      ? `setiap hari ${selectedDays.map((d) => DAYS.find((day) => day.id === d)?.label).join(', ')}`
      : 'setiap hari'
  }, untuk ${
    target === 'ALL'
      ? 'semua member'
      : `member terpilih (${selectedMemberIds.length} orang)`
  }.`

  return (
    <div className="flex-1 flex flex-col w-full">
      <StaffNav activeTab="admin-promo" />

      <div className="py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
              Manajemen Diskon & Promosi
            </span>
            <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
              Aturan Promo & Diskon Gym
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Admin mengatur diskon hari besar (17 Agustus, Sumpah Pemuda), diskon hari tertentu (Selasa Hemat), atau member terpilih.
            </p>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground font-bold text-xs shadow-sm shadow-primary transition"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddForm ? 'Tutup Formulir' : '+ Buat Promo Baru'}</span>
          </button>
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

        {/* Create Promo Collapsible Form */}
        {showAddForm && (
          <div className="p-6 sm:p-8 rounded-[var(--radius-lg)] border-2 border-primary/40 bg-card shadow-sm space-y-6">
            <div className="border-b border-border pb-3">
              <h2 className="text-lg font-bold text-foreground font-mono uppercase">
                Formulir Aturan Diskon Baru
              </h2>
              <p className="text-xs text-muted-foreground">
                Diskon akan otomatis diterapkan di keranjang kasir saat member atau paket yang sesuai dipilih.
              </p>
            </div>

            <form onSubmit={handleCreatePromo} className="space-y-6 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Promo Title */}
                <div>
                  <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                    Nama Promo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Promo Kemerdekaan / Selasa Hemat"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border focus:border-primary text-foreground text-sm outline-none"
                  />
                </div>

                {/* Discount Type & Value */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                      Jenis Potongan
                    </label>
                    <select
                      value={discountType}
                      onChange={(e) => setDiscountType(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs focus:border-primary outline-none"
                    >
                      <option value="PERCENT">Persentase (%)</option>
                      <option value="AMOUNT">Nominal Potongan (Rp)</option>
                      <option value="FIXED_PRICE">Harga Tetap Promo (Rp)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                      Nilai Potongan *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      placeholder={discountType === 'PERCENT' ? '10' : '120000'}
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value ? Number(e.target.value) : '')}
                      className="w-full px-3 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border text-primary font-mono font-bold text-sm focus:border-primary outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Applies To & Target */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                    Berlaku Untuk:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['PACKAGE', 'PRODUCT', 'ALL'] as const).map((app) => (
                      <button
                        key={app}
                        type="button"
                        onClick={() => setAppliesTo(app)}
                        className={`py-2 rounded-[var(--radius-lg)] text-xs font-bold transition border ${
                          appliesTo === app
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-background text-muted-foreground border-border hover:text-foreground'
                        }`}
                      >
                        {app === 'PACKAGE' ? 'Paket Member' : app === 'PRODUCT' ? 'Produk Kasir' : 'Semua Item'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                    Penerima Promo:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['ALL', 'SELECTED'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTarget(t)}
                        className={`py-2 rounded-[var(--radius-lg)] text-xs font-bold transition border ${
                          target === t
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-background text-muted-foreground border-border hover:text-foreground'
                        }`}
                      >
                        {t === 'ALL' ? 'Semua Member' : 'Pilih Member Tertentu'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Selected Member picker (if target = SELECTED) */}
              {target === 'SELECTED' && (
                <div className="p-4 rounded-[var(--radius-lg)] bg-background border border-border space-y-2">
                  <span className="text-xs font-bold text-muted-foreground font-mono uppercase">
                    Pilih Member Penerima Diskon ({selectedMemberIds.length} dipilih):
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1">
                    {members.map((m) => (
                      <label
                        key={m.id}
                        className={`p-2 rounded-[var(--radius-lg)] border text-xs cursor-pointer flex items-center gap-2 transition ${
                          selectedMemberIds.includes(m.id)
                            ? 'bg-primary/10 border-primary/40 text-primary'
                            : 'bg-card border-border text-muted-foreground'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedMemberIds.includes(m.id)}
                          onChange={() => toggleMemberSelection(m.id)}
                          className="rounded accent-amber-500"
                        />
                        <span className="truncate">{m.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Days of Week selection */}
              <div>
                <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-2 font-mono">
                  Pilihan Hari Dalam Seminggu (Kosongkan jika berlaku setiap hari):
                </label>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => toggleDay(d.id)}
                      className={`px-3.5 py-1.5 rounded-[var(--radius-lg)] text-xs font-bold transition border ${
                        selectedDays.includes(d.id)
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background text-muted-foreground border-border hover:text-foreground'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Range and Public Switch */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                    Tanggal Mulai Berlaku
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                    Tanggal Selesai (Opsional)
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs font-mono"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={isPublic}
                      onChange={(e) => setIsPublic(e.target.checked)}
                      className="rounded accent-amber-500 w-4 h-4"
                    />
                    <span>Tampilkan di Website Publik</span>
                  </label>
                </div>
              </div>

              {/* Live Preview Text Box */}
              <div className="p-4 rounded-[var(--radius-lg)] bg-background border border-border">
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest block font-mono">
                  Pratinjau Aturan Diskon:
                </span>
                <p className="text-sm font-semibold text-foreground mt-1">"{previewText}"</p>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 rounded-[var(--radius-lg)] bg-muted text-muted-foreground font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground font-bold transition disabled:opacity-50"
                >
                  {loading ? 'Menyimpan...' : 'Simpan & Aktifkan Promo'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Promos Table */}
        <div className="rounded-[var(--radius-lg)] border border-border bg-card overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-background/80 border-b border-border text-muted-foreground font-mono uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">Nama Promo</th>
                  <th className="p-4">Nilai Diskon</th>
                  <th className="p-4">Berlaku Untuk</th>
                  <th className="p-4">Target Penerima</th>
                  <th className="p-4">Pemakaian</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80">
                {promos.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/40 transition">
                    <td className="p-4">
                      <div>
                        <p className="font-bold text-foreground text-sm font-mono">{p.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                          {p.isPublic && (
                            <span className="text-primary flex items-center gap-0.5">
                              <Eye className="w-3 h-3" /> Publik
                            </span>
                          )}
                          <span>Periode: {p.startDate || 'Sekarang'} s/d {p.endDate || 'Seterusnya'}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 font-mono font-bold text-primary text-sm">
                      {p.discountType === 'PERCENT' && `${p.discountValue}%`}
                      {p.discountType === 'AMOUNT' && `Rp ${p.discountValue.toLocaleString('id-ID')}`}
                      {p.discountType === 'FIXED_PRICE' && `Rp ${p.discountValue.toLocaleString('id-ID')} (Harga Tetap)`}
                    </td>

                    <td className="p-4 font-medium text-muted-foreground">
                      {p.appliesTo === 'PACKAGE' ? 'Paket Member' : p.appliesTo === 'PRODUCT' ? 'Produk' : 'Semua'}
                    </td>

                    <td className="p-4">
                      {p.target === 'ALL' ? (
                        <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground font-mono text-[10px]">
                          Semua Member
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-mono text-[10px]">
                          {p.targetMemberNames.length} Member Terpilih
                        </span>
                      )}
                    </td>

                    <td className="p-4 font-mono">
                      <p className="font-bold text-foreground">{p.totalUsageCount}x dipakai</p>
                      <p className="text-[10px] text-success">
                        Diskon: Rp {p.totalDiscountGiven.toLocaleString('id-ID')}
                      </p>
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-[var(--radius-lg)] text-[10px] font-bold font-mono border ${
                          p.status === 'ACTIVE'
                            ? 'bg-success/20 text-success border-success/40'
                            : 'bg-muted text-muted-foreground border-border'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleToggleStatus(p.id, p.status)}
                        className={`px-3 py-1 rounded-[var(--radius-lg)] text-xs font-bold transition ${
                          p.status === 'ACTIVE'
                            ? 'bg-muted hover:bg-destructive/20 text-destructive'
                            : 'bg-success/20 hover:bg-success text-success hover:text-primary-foreground'
                        }`}
                      >
                        {p.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
