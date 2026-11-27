import { createFileRoute } from '@tanstack/react-router'
import React, { useState } from 'react'
import { getPublicHomeDataFn, submitLeadFn } from '~/server/public'
import { MapPin, Clock, Phone, Send, MessageCircle, ExternalLink, ShieldCheck } from 'lucide-react'

export const Route = createFileRoute('/kontak')({
  loader: async () => {
    return await getPublicHomeDataFn()
  },
  component: KontakComponent,
})

function KontakComponent() {
  const { settings } = Route.useLoaderData()
  const [form, setForm] = useState({ name: '', phone: '', note: '' })
  const [submitting, setSubmitting] = useState(false)
  const [resultMsg, setResultMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setResultMsg(null)
    try {
      const res = await submitLeadFn({ data: form })
      if (res.success) {
        setResultMsg({ type: 'success', text: res.message || 'Pesan terkirim!' })
        setForm({ name: '', phone: '', note: '' })
      } else {
        setResultMsg({ type: 'error', text: res.error || 'Gagal mengirim.' })
      }
    } catch (err: any) {
      setResultMsg({ type: 'error', text: err.message || 'Terjadi kesalahan sistem.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="py-12 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="text-xs font-extrabold text-primary uppercase tracking-widest font-mono">
          Kami Siap Membantu Anda
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-foreground uppercase font-mono mt-2">
          Info & Kontak Dewa Gym
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-3 leading-relaxed">
          Kunjungi gym kami untuk survei lokasi dan konsultasi langsung, atau hubungi customer service kami melalui WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Info Cards */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 bg-card border border-border space-y-3">
            <div className="w-10 h-10 bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-foreground font-mono">Jam Operasional</h3>
            <p className="text-xs text-muted-foreground whitespace-pre-line leading-relaxed">
              {settings.businessHours}
            </p>
          </div>

          <div className="p-6 bg-card border border-border space-y-3">
            <div className="w-10 h-10 bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-foreground font-mono">Alamat Gym</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{settings.address}</p>
            {settings.mapUrl && (
              <a
                href={settings.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline pt-1"
              >
                <span>Buka Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <div className="p-6 bg-card border border-border space-y-3">
            <div className="w-10 h-10 bg-success/10 border border-success/20 text-success flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-foreground font-mono">Chat WhatsApp Cepat</h3>
            <p className="text-xs text-muted-foreground">
              Pertanyaan seputar jam sepi latihan, instruktur, pendaftaran member, atau kerja sama.
            </p>
            <a
              href={`https://wa.me/62${settings.whatsappNumber?.replace(/^0/, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-success hover:bg-success text-primary-foreground font-bold text-xs transition"
            >
              <Phone className="w-4 h-4 fill-current" />
              <span>Hubungi {settings.whatsappNumber}</span>
            </a>
          </div>
        </div>

        {/* Lead Form */}
        <div className="lg:col-span-7">
          <div className="border border-border bg-card p-6 sm:p-10 shadow-xl">
            <h2 className="text-2xl font-black text-foreground font-mono uppercase">
              Tinggalkan Kontak Anda
            </h2>
            <p className="text-xs text-muted-foreground mt-1 mb-6">
              Staf kami akan menghubungi Anda via WhatsApp dengan penawaran promo hari ini dan panduan awal pendaftaran.
            </p>

            {resultMsg && (
              <div
                className={`mb-6 p-4 text-xs flex items-center gap-2 ${
                  resultMsg.type === 'success'
                    ? 'bg-success/10 border border-success/30 text-success'
                    : 'bg-destructive/10 border border-destructive/30 text-destructive'
                }`}
              >
                {resultMsg.type === 'success' && <ShieldCheck className="w-4 h-4 shrink-0" />}
                <span>{resultMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 font-mono">
                  Nama Anda *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Rian Hidayat"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border focus:border-primary text-foreground text-sm outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 font-mono">
                  Nomor WhatsApp (Aktif) *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Contoh: 081234567890"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border focus:border-primary text-foreground text-sm outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 font-mono">
                  Pesan atau Pertanyaan (Opsional)
                </label>
                <textarea
                  rows={4}
                  placeholder="Tanyakan paket yang Anda minati, jam sepi latihan, atau panduan alat untuk pemula..."
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border focus:border-primary text-foreground text-sm outline-none transition resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-primary hover:bg-primary text-primary-foreground font-bold text-sm shadow-md shadow-primary flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Mengirim Data...' : 'Kirim Formulir Minat'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
