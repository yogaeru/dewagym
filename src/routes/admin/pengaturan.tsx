import { createFileRoute } from '@tanstack/react-router';
import React, { useState } from 'react'
import { getSiteSettingsAdminFn, updateSiteSettingsAdminFn, toggleLeadStatusFn } from '~/server/admin';
import { StaffNav } from '~/components/StaffNav';
import {
  Globe,
  Package,
  ShoppingBag,
  MessageSquare,
  CheckCircle,
  AlertTriangle,
  History,
  Phone} from 'lucide-react';
import { format } from 'date-fns';

export const Route = createFileRoute('/admin/pengaturan')({
  loader: async () => {
    return await getSiteSettingsAdminFn()
  },
  component: AdminPengaturanComponent,
})

function AdminPengaturanComponent() {
  const { settings: initialSettings, packages, products, leads: initialLeads, auditLogs } = Route.useLoaderData()

  const [settings, setSettings] = useState({
    gymName: initialSettings.gymName || 'Dewa Gym',
    tagline: initialSettings.tagline || '',
    description: initialSettings.description || '',
    address: initialSettings.address || '',
    businessHours: initialSettings.businessHours || '',
    whatsappNumber: initialSettings.whatsappNumber || '',
    mapUrl: initialSettings.mapUrl || '',
    rulesText: initialSettings.rulesText || '',
  })

  const [leads, setLeads] = useState(initialLeads)
  const [activeTab, setActiveTab] = useState<'site' | 'packages' | 'products' | 'leads' | 'audit'>('site')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMsg(null)

    try {
      const res = await updateSiteSettingsAdminFn({ data: settings })
      if (res.success) {
        setMsg({ type: 'success', text: res.message || 'Pengaturan berhasil diperbarui!' })
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message || 'Terjadi kesalahan sistem.' })
    } finally {
      setSaving(false)
    }
  }

  const handleToggleLead = async (leadId: number, currentStatus: string) => {
    const newStatus = currentStatus === 'BARU' ? 'DIHUBUNGI' : 'BARU'
    await toggleLeadStatusFn({ data: { leadId, status: newStatus } })
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
    )
  }

  return (
    <div className="flex-1 flex flex-col w-full">
      <StaffNav activeTab="admin-pengaturan" />

      <div className="py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div>
          <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
            Sistem & Master Data
          </span>
          <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
            Pengaturan Website & Master Data
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Ubah konten situs publik, harga kasir, kontak WhatsApp, CRM calon member, dan riwayat audit tanpa perlu bantuan developer.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-border pb-3 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('site')}
            className={`px-4 py-2 rounded-[var(--radius-lg)] text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'site'
                ? 'bg-primary text-primary-foreground font-mono'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Konten Situs Publik</span>
          </button>

          <button
            onClick={() => setActiveTab('packages')}
            className={`px-4 py-2 rounded-[var(--radius-lg)] text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'packages'
                ? 'bg-primary text-primary-foreground font-mono'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Paket Member ({packages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-[var(--radius-lg)] text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'products'
                ? 'bg-primary text-primary-foreground font-mono'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Produk Kasir ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('leads')}
            className={`px-4 py-2 rounded-[var(--radius-lg)] text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'leads'
                ? 'bg-primary text-primary-foreground font-mono'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Form Minat / Leads ({leads.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 rounded-[var(--radius-lg)] text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'audit'
                ? 'bg-primary text-primary-foreground font-mono'
                : 'bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Audit Log ({auditLogs.length})</span>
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

        {/* Tab 1: Site CMS Settings Form */}
        {activeTab === 'site' && (
          <div className="p-6 sm:p-8 rounded-[var(--radius-lg)] border border-border bg-card shadow-sm">
            <form onSubmit={handleSettingsSubmit} className="space-y-6 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                    Nama Gym
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.gymName}
                    onChange={(e) => setSettings({ ...settings, gymName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border focus:border-primary text-foreground text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                    Nomor WhatsApp Resmi
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.whatsappNumber}
                    onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border focus:border-primary text-foreground text-sm outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                  Tagline Beranda
                </label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border focus:border-primary text-foreground text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                  Deskripsi Profil Gym
                </label>
                <textarea
                  rows={3}
                  value={settings.description}
                  onChange={(e) => setSettings({ ...settings, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border focus:border-primary text-foreground text-xs leading-relaxed outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                    Alamat Lengkap Gym
                  </label>
                  <textarea
                    rows={2}
                    value={settings.address}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    className="w-full px-4 py-2 rounded-[var(--radius-lg)] bg-background border border-border focus:border-primary text-foreground text-xs leading-relaxed outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                    Jam Operasional
                  </label>
                  <textarea
                    rows={2}
                    value={settings.businessHours}
                    onChange={(e) => setSettings({ ...settings, businessHours: e.target.value })}
                    className="w-full px-4 py-2 rounded-[var(--radius-lg)] bg-background border border-border focus:border-primary text-foreground text-xs leading-relaxed outline-none resize-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-muted-foreground font-semibold uppercase tracking-wider mb-1.5 font-mono">
                  Tata Tertib & Peraturan Gym
                </label>
                <textarea
                  rows={6}
                  value={settings.rulesText}
                  onChange={(e) => setSettings({ ...settings, rulesText: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-[var(--radius-lg)] bg-background border border-border focus:border-primary text-foreground text-xs leading-loose outline-none font-sans"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-[var(--radius-lg)] bg-primary hover:bg-primary text-primary-foreground font-bold transition disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Pengaturan CMS'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 2: Packages List */}
        {activeTab === 'packages' && (
          <div className="rounded-[var(--radius-lg)] border border-border bg-card overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-background/80 border-b border-border text-muted-foreground font-mono uppercase text-[11px]">
                <tr>
                  <th className="p-4">Nama Paket</th>
                  <th className="p-4">Durasi Hari</th>
                  <th className="p-4">Harga Kasir</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80 font-mono">
                {packages.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-muted/30">
                    <td className="p-4 font-bold text-foreground">{pkg.name}</td>
                    <td className="p-4 text-muted-foreground">{pkg.durationDays} Hari</td>
                    <td className="p-4 text-primary font-bold">Rp {pkg.price.toLocaleString('id-ID')}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-success/20 text-success text-[10px] font-bold">
                        AKTIF
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Products List */}
        {activeTab === 'products' && (
          <div className="rounded-[var(--radius-lg)] border border-border bg-card overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-background/80 border-b border-border text-muted-foreground font-mono uppercase text-[11px]">
                <tr>
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Nama Layanan / Produk</th>
                  <th className="p-4">Harga Kasir</th>
                  <th className="p-4">Stok</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80 font-mono">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="p-4 text-primary font-bold">{p.category}</td>
                    <td className="p-4 text-foreground">{p.name}</td>
                    <td className="p-4 text-success font-bold">Rp {p.price.toLocaleString('id-ID')}</td>
                    <td className="p-4 text-muted-foreground">{p.stock || 100} unit</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Leads CRM */}
        {activeTab === 'leads' && (
          <div className="rounded-[var(--radius-lg)] border border-border bg-card overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-background/80 border-b border-border text-muted-foreground font-mono uppercase text-[11px]">
                <tr>
                  <th className="p-4">Tanggal Masuk</th>
                  <th className="p-4">Nama Calon Member</th>
                  <th className="p-4">No WhatsApp</th>
                  <th className="p-4">Catatan Minat</th>
                  <th className="p-4">Status Follow-up</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-muted/30">
                    <td className="p-4 font-mono text-muted-foreground text-[11px]">
                      {format(new Date(l.createdAt), 'dd MMM yyyy, HH:mm')}
                    </td>
                    <td className="p-4 font-bold text-foreground">{l.name}</td>
                    <td className="p-4 font-mono text-primary">
                      <a
                        href={`https://wa.me/62${l.phone.replace(/^0/, '')}?text=Halo%20kak%20${encodeURIComponent(l.name)},%20kami%20dari%20Dewa%20Gym%20menindaklanjuti%20pesan%20kakak%20di%20website.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline flex items-center gap-1"
                      >
                        <Phone className="w-3.5 h-3.5 fill-current" />
                        <span>{l.phone}</span>
                      </a>
                    </td>
                    <td className="p-4 text-muted-foreground">{l.note || '-'}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-[var(--radius-lg)] text-[10px] font-bold font-mono ${
                          l.status === 'BARU'
                            ? 'bg-primary/20 text-primary border border-primary/30'
                            : 'bg-success/20 text-success border border-success/30'
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleToggleLead(l.id, l.status)}
                        className="px-3 py-1 rounded-[var(--radius-lg)] bg-muted hover:bg-border text-foreground text-xs font-semibold transition"
                      >
                        Tandai {l.status === 'BARU' ? 'Dihubungi' : 'Baru'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {leads.length === 0 && (
              <div className="text-center py-12 text-muted-foreground text-xs">
                Belum ada data formulir minat calon member.
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Audit Logs */}
        {activeTab === 'audit' && (
          <div className="rounded-[var(--radius-lg)] border border-border bg-card overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-background/80 border-b border-border text-muted-foreground font-mono uppercase text-[11px]">
                <tr>
                  <th className="p-4">Waktu</th>
                  <th className="p-4">Aksi</th>
                  <th className="p-4">Entitas</th>
                  <th className="p-4">Rincian Perubahan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80 font-mono text-xs">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/30">
                    <td className="p-4 text-muted-foreground text-[11px]">
                      {format(new Date(log.createdAt), 'dd MMM yyyy, HH:mm:ss')}
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-muted text-primary font-bold">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground font-bold">{log.entity}</td>
                    <td className="p-4 text-muted-foreground font-sans">{log.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
