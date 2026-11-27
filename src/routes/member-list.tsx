import { createFileRoute } from '@tanstack/react-router';
import React, { useState } from 'react'
import { getMembersListFn, createNewMemberFn } from '~/server/staff';
import { getPosItemsFn } from '~/server/staff';
import { StaffNav } from '~/components/StaffNav';
import {
  UserPlus,
  Search,
  CheckCircle,
  AlertTriangle,
  X} from 'lucide-react';

  const initialStartDate = new Date().toISOString().split('T')[0]

export const Route = createFileRoute('/member-list')({
  loader: async () => {
    const [members, pos] = await Promise.all([
      getMembersListFn({ data: {} }),
      getPosItemsFn(),
    ])
    return { members, packages: pos.packages }
  },
  component: MemberListComponent,
})

function MemberListComponent() {
  const { members: initialMembers, packages } = Route.useLoaderData()
  const [members, setMembers] = useState(initialMembers)
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'EXPIRING' | 'EXPIRED'>('ALL')
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)

  // New Member Form State
  const [form, setForm] = useState({
    name: '',
    phone: '',
    packageId: packages[1]?.id || packages[0]?.id || 1,
    startDate: initialStartDate,
    initialPassword: 'member123',
    paymentMethod: 'CASH' as 'CASH' | 'TRANSFER' | 'QRIS',
    isDebt: false,
  })
  const [submitting, setSubmitting] = useState(false)
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleRefresh = async () => {
    const res = await getMembersListFn({ data: { filter, search } })
    setMembers(res)
  }

  const handleFilterChange = async (f: 'ALL' | 'ACTIVE' | 'EXPIRING' | 'EXPIRED') => {
    setFilter(f)
    const res = await getMembersListFn({ data: { filter: f, search } })
    setMembers(res)
  }

  const handleSearchChange = async (q: string) => {
    setSearch(q)
    const res = await getMembersListFn({ data: { filter, search: q } })
    setMembers(res)
  }

  const handleAddMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setAlertMsg(null)

    try {
      const res = await createNewMemberFn({
        data: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          packageId: Number(form.packageId),
          startDate: form.startDate,
          initialPassword: form.initialPassword,
          paymentMethod: form.paymentMethod,
          isDebt: form.isDebt,
        },
      })

      if (res.success) {
        setAlertMsg({ type: 'success', text: res.message || 'Member baru berhasil didaftarkan!' })
        setShowAddModal(false)
        setForm({
          name: '',
          phone: '',
          packageId: packages[1]?.id || 1,
          startDate: new Date().toISOString().split('T')[0],
          initialPassword: 'member123',
          paymentMethod: 'CASH',
          isDebt: false,
        })
        handleRefresh()
      } else {
        setAlertMsg({ type: 'error', text: res.error || 'Gagal mendaftar.' })
      }
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: err.message || 'Terjadi kesalahan sistem.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col w-full">
      <StaffNav activeTab="member-list" />

      <div className="py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
              Database Anggota
            </span>
            <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
              Data & Pendaftaran Member
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Total {members.length} member terdaftar dalam sistem digital Dewa Gym.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground font-bold text-xs shadow-sm shadow-primary transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Tambah Member Baru</span>
          </button>
        </div>

        {alertMsg && (
          <div
            className={`p-4 rounded-[var(--radius-lg)] text-xs flex items-center gap-2 ${
              alertMsg.type === 'success'
                ? 'bg-success/10 border border-success/30 text-success'
                : 'bg-destructive/10 border border-destructive/30 text-destructive'
            }`}
          >
            {alertMsg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
            <span>{alertMsg.text}</span>
          </div>
        )}

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-card p-4 rounded-[var(--radius-lg)] border border-border">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto no-scrollbar">
            {(['ALL', 'ACTIVE', 'EXPIRING', 'EXPIRED'] as const).map((f) => (
              <button
                key={f}
                onClick={() => handleFilterChange(f)}
                className={`px-3 py-1.5 rounded-[var(--radius-lg)] text-xs font-bold transition whitespace-nowrap ${
                  filter === f
                    ? 'bg-primary text-primary-foreground font-mono'
                    : 'bg-background text-muted-foreground border border-border hover:text-foreground'
                }`}
              >
                {f === 'ALL'
                  ? 'Semua Member'
                  : f === 'ACTIVE'
                  ? 'Aktif (Hijau)'
                  : f === 'EXPIRING'
                  ? 'Hampir Habis (Kuning)'
                  : 'Kedaluwarsa (Merah)'}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama atau No HP..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-[var(--radius-lg)] bg-background border border-border text-xs text-foreground placeholder-slate-500 outline-none focus:border-primary transition"
            />
          </div>
        </div>

        {/* Member Table */}
        <div className="rounded-[var(--radius-lg)] border border-border bg-card overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-background/80 border-b border-border text-muted-foreground font-mono uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">Member</th>
                  <th className="p-4">Paket Aktif</th>
                  <th className="p-4">Masa Berlaku</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Tunggakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80 font-sans">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-muted/40 transition">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-[var(--radius-lg)] bg-primary/10 border border-primary/20 text-primary font-mono font-bold flex items-center justify-center">
                          {m.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-foreground">{m.name}</p>
                          <p className="text-[11px] text-muted-foreground font-mono">{m.phone}</p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      {m.membership ? (
                        <div>
                          <span className="font-bold text-foreground">{m.membership.packageName}</span>
                          <p className="text-[10px] text-muted-foreground">{m.membership.packageDuration} Hari</p>
                        </div>
                      ) : (
                        <span className="text-muted-foreground italic">Belum ada paket</span>
                      )}
                    </td>

                    <td className="p-4 font-mono text-muted-foreground">
                      {m.membership ? m.membership.endDate : '-'}
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-[var(--radius-lg)] text-[10px] font-bold font-mono border ${m.status.badgeColor}`}
                      >
                        {m.status.label}
                      </span>
                    </td>

                    <td className="p-4 font-mono">
                      {m.hasDebt ? (
                        <span className="px-2 py-0.5 rounded bg-destructive/20 text-destructive font-bold text-[10px]">
                          Utang Rp {m.totalDebt.toLocaleString('id-ID')}
                        </span>
                      ) : (
                        <span className="text-success text-[10px] font-bold">Lunas</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {members.length === 0 && (
            <div className="text-center py-12 text-muted-foreground text-xs">
              Tidak ada data member yang sesuai filter.
            </div>
          )}
        </div>

        {/* Modal Register New Member */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
            <div className="relative w-full max-w-lg rounded-[var(--radius-lg)] bg-card border border-border p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-primary" />
                  <h3 className="text-base font-bold text-foreground font-mono uppercase">
                    Pendaftaran Member Baru
                  </h3>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddMemberSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                    Nama Lengkap Member *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-[var(--radius-lg)] bg-background border border-border focus:border-primary text-foreground text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                    Nomor WhatsApp / HP *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Contoh: 081234567890"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-[var(--radius-lg)] bg-background border border-border focus:border-primary text-foreground text-xs outline-none font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                      Pilihan Paket *
                    </label>
                    <select
                      value={form.packageId}
                      onChange={(e) => setForm({ ...form, packageId: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs focus:border-primary outline-none"
                    >
                      {packages.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.name} (Rp {pkg.price.toLocaleString('id-ID')})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                      Tanggal Mulai Latihan *
                    </label>
                    <input
                      type="date"
                      required
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs focus:border-primary outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                      Password Akun Member
                    </label>
                    <input
                      type="text"
                      placeholder="member123"
                      value={form.initialPassword}
                      onChange={(e) => setForm({ ...form, initialPassword: e.target.value })}
                      className="w-full px-3 py-2 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1 font-mono">
                      Metode Pembayaran
                    </label>
                    <select
                      value={form.paymentMethod}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as any })}
                      className="w-full px-3 py-2 rounded-[var(--radius-lg)] bg-background border border-border text-foreground text-xs"
                    >
                      <option value="CASH">Tunai (Cash)</option>
                      <option value="TRANSFER">Transfer Bank</option>
                      <option value="QRIS">QRIS</option>
                    </select>
                  </div>
                </div>

                <div className="p-3 rounded-[var(--radius-lg)] bg-background border border-border">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={form.isDebt}
                      onChange={(e) => setForm({ ...form, isDebt: e.target.checked })}
                      className="rounded accent-amber-500"
                    />
                    <span>Tandai Sebagai Tunggakan (Bayar Nanti)</span>
                  </label>
                </div>

                <div className="flex gap-2 justify-end pt-3 border-t border-border">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-[var(--radius-lg)] bg-muted text-muted-foreground font-bold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground font-bold transition disabled:opacity-50"
                  >
                    {submitting ? 'Menyimpan...' : 'Daftarkan Member'}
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
