import { createFileRoute } from '@tanstack/react-router';
import React, { useState } from 'react'
import { getPublicEquipmentFn } from '~/server/public';
import { MemberNav } from '~/components/MemberNav';
import { BookOpen, Search, ExternalLink } from 'lucide-react';

export const Route = createFileRoute('/member/panduan-alat')({
  loader: async () => {
    return await getPublicEquipmentFn({ data: {} })
  },
  component: MemberEquipmentComponent,
})

function MemberEquipmentComponent() {
  const guides = Route.useLoaderData()
  const [search, setSearch] = useState('')
  const [activeModal, setActiveModal] = useState<any | null>(null)

  const filtered = guides.filter((g) => {
    const q = search.toLowerCase()
    return (
      !search.trim() ||
      g.toolName.toLowerCase().includes(q) ||
      g.category?.toLowerCase().includes(q) ||
      g.targetMuscles?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="flex-1 flex flex-col w-full">
      <MemberNav activeTab="panduan" />

      <div className="py-8 md:py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
              Edukasi Member
            </span>
            <h1 className="text-3xl font-black text-foreground font-mono uppercase mt-0.5">
              Panduan Alat Gym
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Teknik pemakaian, pengaturan posisi, dan target otot saat berlatih.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama alat..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-card border border-border text-xs text-foreground placeholder-slate-500 outline-none focus:border-primary transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((g) => (
            <div
              key={g.id}
              className="border border-border bg-card overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-40 overflow-hidden relative">
                  <img
                    src={g.imageUrl || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80'}
                    alt={g.toolName}
                    className="w-full h-full object-cover"
                  />
                  {g.category && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 bg-background/80 text-primary text-[10px] font-bold">
                      {g.category}
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-base font-bold text-foreground font-mono">{g.toolName}</h3>
                  {g.targetMuscles && (
                    <p className="text-[11px] text-primary mt-0.5 font-medium">🎯 {g.targetMuscles}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-3 leading-relaxed whitespace-pre-line">
                    {g.instructions}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0">
                <button
                  onClick={() => setActiveModal(g)}
                  className="w-full py-2 bg-muted hover:bg-border text-foreground text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <BookOpen className="w-3.5 h-3.5 text-primary" />
                  <span>Lihat Detail Langkah</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal */}
        {activeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
            <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-card border border-border p-6 shadow-sm space-y-4">
              <button
                onClick={() => setActiveModal(null)}
                className="absolute top-4 right-4 p-2 bg-muted text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
              <span className="px-2.5 py-0.5 bg-primary/20 text-primary text-xs font-bold font-mono">
                {activeModal.category}
              </span>
              <h2 className="text-2xl font-black text-foreground font-mono">{activeModal.toolName}</h2>
              {activeModal.targetMuscles && (
                <p className="text-xs text-primary font-semibold">Otot: {activeModal.targetMuscles}</p>
              )}

              {activeModal.videoUrl && (
                <div className="p-3 bg-background border border-border flex items-center justify-between">
                  <span className="text-xs text-muted-foreground font-medium">Video Peragaan Gerakan:</span>
                  <a
                    href={activeModal.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-destructive hover:bg-destructive text-foreground text-xs font-bold flex items-center gap-1"
                  >
                    <span>Tonton di YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <div className="pt-3 border-t border-border">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 font-mono">
                  Instruksi Langkah:
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                  {activeModal.instructions}
                </p>
              </div>

              <div className="pt-4 border-t border-border flex justify-end">
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 bg-muted text-foreground text-xs font-bold"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
